-- Additive only: new nullable or defaulted columns, one new table, new indexes. Nothing is dropped or rewritten.
-- Existing photos start as "pending": hidden from public pages until a reviewer (or the moderation hook) approves them.
ALTER TABLE "ProjectPhoto" ADD COLUMN "status" TEXT NOT NULL DEFAULT 'pending';
ALTER TABLE "ProjectPhoto" ADD COLUMN "reviewedAt" TIMESTAMP(3);
ALTER TABLE "ProjectPhoto" ADD COLUMN "reviewedBy" TEXT;
CREATE INDEX "ProjectPhoto_status_idx" ON "ProjectPhoto"("status");

CREATE TABLE "ReviewDecision" (
    "id" TEXT NOT NULL,
    "targetType" TEXT NOT NULL,
    "targetId" TEXT NOT NULL,
    "decision" TEXT NOT NULL,
    "actor" TEXT NOT NULL,
    "outcome" TEXT NOT NULL,
    "note" TEXT NOT NULL DEFAULT '',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "ReviewDecision_pkey" PRIMARY KEY ("id")
);
CREATE INDEX "ReviewDecision_targetType_targetId_idx" ON "ReviewDecision"("targetType", "targetId");
CREATE INDEX "ReviewDecision_createdAt_idx" ON "ReviewDecision"("createdAt");
