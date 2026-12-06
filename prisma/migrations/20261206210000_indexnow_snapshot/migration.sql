-- Stores the last sitemap URL set and lastmod values used for IndexNow, so a
-- restart or a second instance does not submit the same URLs again. A missing
-- row is treated as a first run and only the seed list is pinged.
CREATE TABLE "IndexNowSnapshot" (
    "id" TEXT NOT NULL,
    "urlsJson" TEXT NOT NULL,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "IndexNowSnapshot_pkey" PRIMARY KEY ("id")
);
