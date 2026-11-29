-- CreateSchema
CREATE SCHEMA IF NOT EXISTS "public";

-- CreateTable
CREATE TABLE "Estimate" (
    "id" TEXT NOT NULL,
    "shortId" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "projectType" TEXT NOT NULL,
    "tier" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "metaDescription" TEXT NOT NULL,
    "narrative" TEXT NOT NULL,
    "city" TEXT NOT NULL DEFAULT '',
    "state" TEXT NOT NULL DEFAULT '',
    "locationSlug" TEXT NOT NULL DEFAULT '',
    "regionId" TEXT NOT NULL,
    "regionLabel" TEXT NOT NULL,
    "zip" TEXT NOT NULL DEFAULT '',
    "floorArea" DOUBLE PRECISION NOT NULL,
    "materialTotal" DOUBLE PRECISION NOT NULL,
    "laborLow" DOUBLE PRECISION NOT NULL,
    "laborHigh" DOUBLE PRECISION NOT NULL,
    "laborBasis" TEXT NOT NULL,
    "multiplier" DOUBLE PRECISION NOT NULL,
    "indexable" BOOLEAN NOT NULL DEFAULT true,
    "noindexReason" TEXT NOT NULL DEFAULT '',
    "inputJson" TEXT NOT NULL,
    "linesJson" TEXT NOT NULL,
    "faqJson" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Estimate_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ProjectPhoto" (
    "id" TEXT NOT NULL,
    "storageKey" TEXT NOT NULL,
    "contentType" TEXT NOT NULL,
    "byteSize" INTEGER NOT NULL,
    "width" INTEGER NOT NULL,
    "height" INTEGER NOT NULL,
    "kind" TEXT NOT NULL DEFAULT 'photo',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "ProjectPhoto_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "QuoteRequest" (
    "id" TEXT NOT NULL,
    "estimateSlug" TEXT NOT NULL,
    "projectType" TEXT NOT NULL,
    "zip" TEXT NOT NULL DEFAULT '',
    "city" TEXT NOT NULL DEFAULT '',
    "state" TEXT NOT NULL DEFAULT '',
    "name" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "phone" TEXT NOT NULL DEFAULT '',
    "message" TEXT NOT NULL DEFAULT '',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "QuoteRequest_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "Estimate_shortId_key" ON "Estimate"("shortId");

-- CreateIndex
CREATE UNIQUE INDEX "Estimate_slug_key" ON "Estimate"("slug");

-- CreateIndex
CREATE INDEX "Estimate_projectType_indexable_idx" ON "Estimate"("projectType", "indexable");

-- CreateIndex
CREATE INDEX "Estimate_locationSlug_indexable_idx" ON "Estimate"("locationSlug", "indexable");

-- CreateIndex
CREATE INDEX "Estimate_createdAt_idx" ON "Estimate"("createdAt");

-- CreateIndex
CREATE UNIQUE INDEX "ProjectPhoto_storageKey_key" ON "ProjectPhoto"("storageKey");

-- CreateIndex
CREATE INDEX "QuoteRequest_estimateSlug_idx" ON "QuoteRequest"("estimateSlug");

-- CreateIndex
CREATE INDEX "QuoteRequest_createdAt_idx" ON "QuoteRequest"("createdAt");
