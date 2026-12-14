-- AI visualizer (feature-flagged, off by default). Additive only: three new tables, nothing existing changes.
CREATE TABLE "VizSession" (
    "id" TEXT NOT NULL,
    "tokenHash" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "expiresAt" TIMESTAMP(3) NOT NULL,
    "rendersUsed" INTEGER NOT NULL DEFAULT 0,
    "uploads" INTEGER NOT NULL DEFAULT 0,
    "inputs" JSONB,

    CONSTRAINT "VizSession_pkey" PRIMARY KEY ("id")
);
CREATE UNIQUE INDEX "VizSession_tokenHash_key" ON "VizSession"("tokenHash");
CREATE INDEX "VizSession_expiresAt_idx" ON "VizSession"("expiresAt");

CREATE TABLE "VizImage" (
    "id" TEXT NOT NULL,
    "sessionId" TEXT NOT NULL,
    "kind" TEXT NOT NULL,
    "job" TEXT NOT NULL,
    "storageKey" TEXT NOT NULL,
    "photoId" TEXT,
    "materialId" TEXT NOT NULL DEFAULT '',
    "colorId" TEXT NOT NULL DEFAULT '',
    "label" TEXT NOT NULL DEFAULT '',
    "seed" INTEGER NOT NULL DEFAULT 0,
    "status" TEXT NOT NULL DEFAULT 'done',
    "width" INTEGER NOT NULL DEFAULT 0,
    "height" INTEGER NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "VizImage_pkey" PRIMARY KEY ("id")
);
CREATE UNIQUE INDEX "VizImage_storageKey_key" ON "VizImage"("storageKey");
CREATE INDEX "VizImage_sessionId_idx" ON "VizImage"("sessionId");
ALTER TABLE "VizImage" ADD CONSTRAINT "VizImage_sessionId_fkey" FOREIGN KEY ("sessionId") REFERENCES "VizSession"("id") ON DELETE CASCADE ON UPDATE CASCADE;

CREATE TABLE "VizDailyUsage" (
    "day" TEXT NOT NULL,
    "renders" INTEGER NOT NULL DEFAULT 0,
    "failed" INTEGER NOT NULL DEFAULT 0,
    "spentUsd" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "VizDailyUsage_pkey" PRIMARY KEY ("day")
);
