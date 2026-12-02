import { prisma } from "@/lib/db"
import { classifySubmission, reasonsFromString, reasonsToString, type QualityReason } from "@/lib/quality"
import { computeEstimate } from "@/lib/estimate"
import type { EstimateInput, EstimateLine } from "@/lib/types"

export type ReviewAction = "keep-private" | "make-public" | "unpublish" | "delete"

export interface ReviewRow {
  slug: string
  title: string
  projectType: string
  tier: string
  city: string
  state: string
  materialTotal: number
  source: string
  visibility: string
  indexable: boolean
  reasons: QualityReason[]
  createdAt: Date
  unpublishedAt: Date | null
  reviewedAt: Date | null
  ipHash: string | null
  formEngagedMs: number | null
}

const reviewSelect = {
  slug: true,
  title: true,
  projectType: true,
  tier: true,
  city: true,
  state: true,
  materialTotal: true,
  source: true,
  visibility: true,
  indexable: true,
  noindexReason: true,
  createdAt: true,
  unpublishedAt: true,
  reviewedAt: true,
  ipHash: true,
  formEngagedMs: true,
} as const

function toReviewRow(row: {
  slug: string
  title: string
  projectType: string
  tier: string
  city: string
  state: string
  materialTotal: number
  source: string
  visibility: string
  indexable: boolean
  noindexReason: string
  createdAt: Date
  unpublishedAt: Date | null
  reviewedAt: Date | null
  ipHash: string | null
  formEngagedMs: number | null
}): ReviewRow {
  return { ...row, reasons: reasonsFromString(row.noindexReason) }
}

/** Visitor projects that are private, or public and recent, newest first. */
export async function listReviewQueue(options: { scope?: "attention" | "private" | "recent" | "all"; reason?: string; take?: number } = {}): Promise<ReviewRow[]> {
  const since = new Date(Date.now() - 14 * 24 * 60 * 60 * 1000)
  const scope = options.scope ?? "attention"
  const rows = await prisma.estimate.findMany({
    where: {
      source: "visitor",
      ...(scope === "private" ? { visibility: "private" } : {}),
      ...(scope === "recent" ? { createdAt: { gte: since } } : {}),
      ...(scope === "attention" ? { OR: [{ visibility: "private" }, { createdAt: { gte: since } }] } : {}),
      ...(options.reason ? { noindexReason: { contains: options.reason } } : {}),
    },
    orderBy: { createdAt: "desc" },
    take: options.take ?? 200,
    select: reviewSelect,
  })
  return rows.map(toReviewRow)
}

/** Library pages that would not pass today's checks. They are flagged here, never unpublished automatically. */
export async function listLibraryFlags(): Promise<{ slug: string; title: string; reasons: QualityReason[] }[]> {
  const rows = await prisma.estimate.findMany({
    where: { source: "library" },
    select: { slug: true, title: true, inputJson: true, linesJson: true, materialTotal: true, floorArea: true, multiplier: true, narrative: true },
  })
  const flagged: { slug: string; title: string; reasons: QualityReason[] }[] = []
  for (const row of rows) {
    try {
      const input = JSON.parse(row.inputJson) as EstimateInput
      const lines = JSON.parse(row.linesJson) as EstimateLine[]
      const result = classifySubmission(
        input,
        { floorArea: row.floorArea, materialTotal: row.materialTotal, lines, multiplier: row.multiplier },
        { isLibrary: true, narrative: row.narrative, skipSoftSignals: true },
      )
      if (result.tier !== "public") flagged.push({ slug: row.slug, title: row.title, reasons: result.reasons })
    } catch {
      flagged.push({ slug: row.slug, title: row.title, reasons: ["totals_mismatch"] })
    }
  }
  return flagged
}

export type ReviewOutcome = { ok: true; message: string } | { ok: false; message: string }

/**
 * Applies one admin decision. "make-public" re-runs the classifier on the stored fields (soft signals that only
 * exist at submit time are skipped) and refuses anything that would be rejected today, so a reject is never published by accident.
 * A private-tier reason (thin list, missing city, near-duplicate) is a human call: the admin may publish past it.
 */
export async function applyReview(slug: string, action: ReviewAction, reviewer = "admin", now = new Date()): Promise<ReviewOutcome> {
  const row = await prisma.estimate.findUnique({ where: { slug } })
  if (!row) return { ok: false, message: "That page no longer exists." }
  if (row.source === "library" && (action === "delete" || action === "unpublish")) {
    return { ok: false, message: "Library pages are not removed from here." }
  }

  if (action === "keep-private") {
    await prisma.estimate.update({
      where: { slug },
      data: { visibility: "private", indexable: false, unpublishedAt: null, reviewedAt: now, reviewedBy: reviewer },
    })
    return { ok: true, message: "Kept private. The page opens by link and stays out of lists and search." }
  }

  if (action === "unpublish") {
    await prisma.estimate.update({
      where: { slug },
      data: { visibility: "private", indexable: false, unpublishedAt: now, reviewedAt: now, reviewedBy: reviewer },
    })
    return { ok: true, message: "Unpublished. The address now answers 410 Gone." }
  }

  if (action === "delete") {
    await prisma.$transaction([
      prisma.removedSlug.upsert({ where: { slug }, create: { slug, reason: "deleted by admin" }, update: {} }),
      prisma.estimate.delete({ where: { slug } }),
    ])
    return { ok: true, message: "Deleted. The address now answers 410 Gone." }
  }

  const input = JSON.parse(row.inputJson) as EstimateInput
  const estimate = computeEstimate(input)
  const result = classifySubmission(input, estimate, { skipSoftSignals: true, narrative: row.narrative })
  if (result.tier === "rejected") {
    return { ok: false, message: `Not published: it would be rejected today (${reasonsToString(result.reasons)}).` }
  }
  await prisma.estimate.update({
    where: { slug },
    data: { visibility: "public", indexable: true, unpublishedAt: null, noindexReason: "", reviewedAt: now, reviewedBy: reviewer },
  })
  const overridden = result.reasons.length > 0 ? ` Reviewed past: ${reasonsToString(result.reasons)}.` : ""
  return { ok: true, message: `Made public. It is indexed and can be featured, within the caps.${overridden}` }
}

/** Slugs that answer 410: unpublished by an admin, or deleted. */
export async function goneSlugs(): Promise<string[]> {
  const [unpublished, removed] = await Promise.all([
    prisma.estimate.findMany({ where: { unpublishedAt: { not: null } }, select: { slug: true } }),
    prisma.removedSlug.findMany({ select: { slug: true } }),
  ])
  return [...unpublished.map((row) => row.slug), ...removed.map((row) => row.slug)]
}
