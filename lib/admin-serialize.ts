import type { ReviewRow } from "@/lib/admin-store"
import { reasonLabel } from "@/lib/quality"
import { siteUrl } from "@/lib/site"

function statusOf(row: ReviewRow): "public" | "private" | "unpublished" {
  if (row.unpublishedAt) return "unpublished"
  return row.visibility === "public" ? "public" : "private"
}

function excerpt(text: string, max = 400): string {
  const flat = text.replace(/\s+/g, " ").trim()
  return flat.length <= max ? flat : `${flat.slice(0, max).trimEnd()}…`
}

export function serializeProject(row: ReviewRow) {
  const base = siteUrl()
  return {
    id: row.id,
    slug: row.slug,
    url: `${base}/estimates/${row.slug}`,
    title: row.title,
    status: statusOf(row),
    projectType: row.projectType,
    tier: row.tier,
    location: { city: row.city, state: row.state, zip: row.zip },
    createdAt: row.createdAt.toISOString(),
    reviewedAt: row.reviewedAt ? row.reviewedAt.toISOString() : null,
    reviewedBy: row.reviewedBy,
    reasons: row.reasons.map((code) => ({ code, label: reasonLabel(code) })),
    floorArea: row.floorArea,
    lineCount: row.lineCount,
    lineItems: row.lineItems,
    total: row.materialTotal,
    laborLow: row.laborLow,
    laborHigh: row.laborHigh,
    narrativeExcerpt: excerpt(row.narrative),
    photos: row.photos.map((photo) => ({
      id: photo.id,
      status: photo.status,
      shareRequested: photo.shareRequested,
      url: `${base}/api/photos/${photo.id}`,
      contentType: photo.contentType,
      byteSize: photo.byteSize,
      width: photo.width,
      height: photo.height,
      createdAt: photo.createdAt.toISOString(),
    })),
  }
}
