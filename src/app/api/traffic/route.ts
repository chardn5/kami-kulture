import { createHash } from 'node:crypto';
import { NextRequest, NextResponse } from 'next/server';
import { ADMIN_SESSION_COOKIE, verifyAdminSessionToken } from '@/lib/adminSession';
import { prisma } from '@/lib/prisma';
import { rateLimit } from '@/lib/rateLimit';
import { trafficEvent } from '@/lib/traffic';

export const runtime = 'nodejs';

export async function POST(req: NextRequest) {
  if (process.env.TRAFFIC_ENABLED !== 'true') return new NextResponse(null, { status: 204 });
  const origin = req.headers.get('origin');
  const site = req.headers.get('sec-fetch-site');
  // Requests use the storefront origin, never an external tracking collector.
  if (!origin || (site && site !== 'same-origin')) return new NextResponse(null, { status: 403 });
  try {
    if (new URL(origin).host !== (req.headers.get('host') ?? req.nextUrl.host))
      return new NextResponse(null, { status: 403 });
  } catch { return new NextResponse(null, { status: 403 }); }
  if (verifyAdminSessionToken(req.cookies.get(ADMIN_SESSION_COOKIE)?.value) || req.cookies.get('admin_ok')?.value === '1' ||
      req.headers.get('sec-gpc') === '1' || req.headers.get('dnt') === '1' || /bot\b|crawler|spider/i.test(req.headers.get('user-agent') ?? ''))
    return new NextResponse(null, { status: 204 });
  if (!req.headers.get('content-type')?.startsWith('application/json')) return new NextResponse(null, { status: 415 });
  if (Number(req.headers.get('content-length')) > 1024) return new NextResponse(null, { status: 413 });
  const ip = req.headers.get('x-forwarded-for')?.split(',')[0] ?? 'unknown';
  const bucket = createHash('sha256').update(ip).digest().readUInt16BE() % 4096;
  if (!rateLimit(`traffic:${bucket}`, 80, 60_000).ok) return new NextResponse(null, { status: 429 });

  let raw: unknown;
  try {
    const body = await req.text();
    if (body.length > 1024) return new NextResponse(null, { status: 413 });
    raw = JSON.parse(body);
  } catch { return new NextResponse(null, { status: 400 }); }
  const parsed = trafficEvent.safeParse(raw);
  if (!parsed.success) return new NextResponse(null, { status: 400 });
  const { id, visitId, source, kind, path } = parsed.data;
  try {
    await prisma.$transaction([
      prisma.trafficVisit.createMany({ data: [{ id: visitId, source }], skipDuplicates: true }),
      prisma.trafficEvent.createMany({ data: [{ id, visitId, kind, path }], skipDuplicates: true }),
    ]);
    return new NextResponse(null, { status: 204 });
  } catch {
    return new NextResponse(null, { status: 503 });
  }
}
