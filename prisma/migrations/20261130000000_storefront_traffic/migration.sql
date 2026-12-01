CREATE TABLE "TrafficVisit" (
  "id" UUID PRIMARY KEY,
  "source" TEXT NOT NULL,
  "startedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE TABLE "TrafficEvent" (
  "id" UUID PRIMARY KEY,
  "visitId" UUID NOT NULL REFERENCES "TrafficVisit"("id") ON DELETE CASCADE ON UPDATE CASCADE,
  "kind" TEXT NOT NULL,
  "path" TEXT NOT NULL,
  "occurredAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE TABLE "TrafficCheckout" (
  "orderId" TEXT PRIMARY KEY,
  "visitId" UUID NOT NULL REFERENCES "TrafficVisit"("id") ON DELETE CASCADE ON UPDATE CASCADE
);
CREATE INDEX "TrafficVisit_startedAt_idx" ON "TrafficVisit"("startedAt");
CREATE INDEX "TrafficEvent_visitId_idx" ON "TrafficEvent"("visitId");
CREATE INDEX "TrafficCheckout_visitId_idx" ON "TrafficCheckout"("visitId");
