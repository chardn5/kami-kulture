import { z } from 'zod';

export const trafficSources = ['google', 'instagram', 'tiktok', 'facebook', 'other', 'direct'] as const;
export type TrafficSource = typeof trafficSources[number];
export const visitIdSchema = z.uuidv4();
export const idleMs = 30 * 60_000;
export const retentionMs = 90 * 86_400_000;
const productPath = /^\/products\/[a-z0-9]+(?:-[a-z0-9]+)*$/;
const shopPaths = new Set(['/', '/products', '/checkout']);

export function trackedPath(path: string) {
  return path.length <= 120 && (shopPaths.has(path) || productPath.test(path));
}

export const trafficEvent = z.object({
  id: visitIdSchema,
  visitId: visitIdSchema,
  kind: z.enum(['view', 'add']),
  path: z.string().refine(trackedPath),
  source: z.enum(trafficSources),
}).strict().refine(event => event.kind === 'view' || productPath.test(event.path));

function sourceForHost(host: string): TrafficSource {
  if (/^(?:www\.)?google\.(?:com|[a-z]{2}|com\.[a-z]{2}|co\.[a-z]{2})$/.test(host)) return 'google';
  for (const name of ['instagram', 'tiktok', 'facebook'] as const) {
    if (host === `${name}.com` || host.endsWith(`.${name}.com`)) return name;
  }
  return 'other';
}

export function trafficSource(search: string, referrer: string, origin: string): TrafficSource {
  const tag = new URLSearchParams(search).get('utm_source')?.trim().toLowerCase();
  if (tag === 'google' || tag === 'instagram' || tag === 'tiktok' || tag === 'facebook') return tag;
  try {
    const url = new URL(referrer);
    if (url.origin === origin || ['kamikulture.com', 'www.kamikulture.com'].includes(url.hostname)) return 'direct';
    return sourceForHost(url.hostname);
  } catch {
    return tag ? 'other' : 'direct';
  }
}

export function reportPeriod(days: 7 | 30, now = new Date()) {
  // Philippine time is UTC+8 year-round; build calendar days, not rolling hours.
  const offset = 8 * 3_600_000;
  const dayMs = 86_400_000;
  const today = Math.floor((now.getTime() + offset) / dayMs) * dayMs - offset;
  const start = new Date(today - (days - 1) * dayMs);
  const keys = Array.from({ length: days }, (_, i) => new Date(start.getTime() + offset + i * dayMs).toISOString().slice(0, 10));
  return { start, end: new Date(today + dayMs), keys };
}
