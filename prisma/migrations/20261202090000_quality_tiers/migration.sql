-- Additive only: every new column is nullable or has a default, so existing rows stay valid.
ALTER TABLE "Estimate" ADD COLUMN "source" TEXT NOT NULL DEFAULT 'visitor';
ALTER TABLE "Estimate" ADD COLUMN "visibility" TEXT NOT NULL DEFAULT 'private';
ALTER TABLE "Estimate" ADD COLUMN "ipHash" TEXT;
ALTER TABLE "Estimate" ADD COLUMN "sessionHash" TEXT;
ALTER TABLE "Estimate" ADD COLUMN "formEngagedMs" INTEGER;
ALTER TABLE "Estimate" ADD COLUMN "reviewedAt" TIMESTAMP(3);
ALTER TABLE "Estimate" ADD COLUMN "reviewedBy" TEXT;
ALTER TABLE "Estimate" ADD COLUMN "unpublishedAt" TIMESTAMP(3);

-- Existing pages keep behaving as they do today: indexable rows stay public, the rest stay private.
-- Nothing is unpublished here. The review script and admin queue decide that.
UPDATE "Estimate" SET "visibility" = CASE WHEN "indexable" THEN 'public' ELSE 'private' END;

CREATE INDEX "Estimate_visibility_projectType_idx" ON "Estimate"("visibility", "projectType");
CREATE INDEX "Estimate_source_visibility_idx" ON "Estimate"("source", "visibility");

CREATE TABLE "RateEvent" (
    "id" TEXT NOT NULL,
    "kind" TEXT NOT NULL,
    "ipHash" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "RateEvent_pkey" PRIMARY KEY ("id")
);
CREATE INDEX "RateEvent_kind_ipHash_createdAt_idx" ON "RateEvent"("kind", "ipHash", "createdAt");
CREATE INDEX "RateEvent_createdAt_idx" ON "RateEvent"("createdAt");

CREATE TABLE "AbuseLog" (
    "id" TEXT NOT NULL,
    "ipHash" TEXT NOT NULL,
    "sessionHash" TEXT,
    "reason" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "AbuseLog_pkey" PRIMARY KEY ("id")
);
CREATE INDEX "AbuseLog_ipHash_createdAt_idx" ON "AbuseLog"("ipHash", "createdAt");
CREATE INDEX "AbuseLog_createdAt_idx" ON "AbuseLog"("createdAt");

CREATE TABLE "RemovedSlug" (
    "slug" TEXT NOT NULL,
    "reason" TEXT NOT NULL DEFAULT '',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "RemovedSlug_pkey" PRIMARY KEY ("slug")
);
