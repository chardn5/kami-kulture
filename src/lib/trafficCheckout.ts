import { prisma } from './prisma';
import { idleMs } from './traffic';

export async function attributeTrafficCheckout(visitId: string, orderId: string, now = new Date()) {
  return prisma.$executeRaw`
    INSERT INTO "TrafficCheckout" ("orderId", "visitId")
    SELECT ${orderId}, v.id FROM "TrafficVisit" v WHERE v.id = ${visitId}::uuid
      AND EXISTS (SELECT 1 FROM "TrafficEvent" e WHERE e."visitId" = v.id
        AND e."occurredAt" >= ${new Date(now.getTime() - idleMs)} AND e."occurredAt" <= ${now})
    ON CONFLICT ("orderId") DO NOTHING`;
}
