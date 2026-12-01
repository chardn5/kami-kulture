import { prisma } from './prisma';
import { reportPeriod } from './traffic';

type Daily = { day: string; visits: number };
type Source = { source: string; visits: number; checkouts: number; paidVisits: number; orders: number };
type Product = { path: string; views: number; adds: number };

export async function readTrafficReport(days: 7 | 30) {
  const { start, end, keys } = reportPeriod(days);
  const [daily, sources, products, activity] = await Promise.all([
    prisma.$queryRaw<Daily[]>`
      SELECT to_char("startedAt" + interval '8 hours', 'YYYY-MM-DD') AS day, count(*)::int AS visits
      FROM "TrafficVisit" WHERE "startedAt" >= ${start} AND "startedAt" < ${end} GROUP BY 1 ORDER BY 1`,
    prisma.$queryRaw<Source[]>`
      WITH per_visit AS (
        SELECT v.id, v.source, count(c."orderId")::int AS checkouts,
          count(o.id) FILTER (WHERE o."paidAt" IS NOT NULL AND o."paidAt" < ${end} AND o."captureId" IS NOT NULL
            AND o.status NOT IN ('REFUNDED', 'CANCELED', 'CANCELLED'))::int AS orders
        FROM "TrafficVisit" v LEFT JOIN "TrafficCheckout" c ON c."visitId" = v.id
        LEFT JOIN "Order" o ON o.id = c."orderId" AND o."createdAt" < ${end}
        WHERE v."startedAt" >= ${start} AND v."startedAt" < ${end} GROUP BY v.id
      )
      SELECT source, count(*)::int AS visits, count(*) FILTER (WHERE checkouts > 0)::int AS checkouts,
        count(*) FILTER (WHERE orders > 0)::int AS "paidVisits", sum(orders)::int AS orders
      FROM per_visit GROUP BY source ORDER BY visits DESC, source`,
    prisma.$queryRaw<Product[]>`
      SELECT e.path, count(*) FILTER (WHERE e.kind = 'view')::int AS views,
        count(*) FILTER (WHERE e.kind = 'add')::int AS adds
      FROM "TrafficEvent" e JOIN "TrafficVisit" v ON v.id = e."visitId"
      WHERE v."startedAt" >= ${start} AND v."startedAt" < ${end} AND e."occurredAt" < ${end}
        AND e.path LIKE '/products/%'
      GROUP BY e.path ORDER BY views DESC, adds DESC, e.path LIMIT 20`,
    prisma.$queryRaw<{ views: number; cartVisits: number }[]>`
      SELECT count(*) FILTER (WHERE e.kind = 'view')::int AS views,
        count(DISTINCT v.id) FILTER (WHERE e.kind = 'add')::int AS "cartVisits"
      FROM "TrafficEvent" e JOIN "TrafficVisit" v ON v.id = e."visitId"
      WHERE v."startedAt" >= ${start} AND v."startedAt" < ${end} AND e."occurredAt" < ${end}`,
  ]);
  const visitsByDay = new Map(daily.map(row => [row.day, row.visits]));
  return {
    daily: keys.map(day => ({ day, visits: visitsByDay.get(day) ?? 0 })), sources, products,
    visits: sources.reduce((n, row) => n + row.visits, 0),
    checkouts: sources.reduce((n, row) => n + row.checkouts, 0),
    paidVisits: sources.reduce((n, row) => n + row.paidVisits, 0),
    orders: sources.reduce((n, row) => n + row.orders, 0),
    views: activity[0]?.views ?? 0,
    cartVisits: activity[0]?.cartVisits ?? 0,
  };
}
