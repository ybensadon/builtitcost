import type { Prisma, ProjectPhoto } from "@prisma/client"
import { prisma } from "@/lib/db"
import { photoStatusOf, type PhotoStatus } from "@/lib/photos/access"
import { removePhotoAsAdmin } from "@/lib/photos/remove"
import { classifySubmission, reasonsFromString, reasonsToString, type QualityReason } from "@/lib/quality"
import { computeEstimate } from "@/lib/estimate"
import type { EstimateInput, EstimateLine } from "@/lib/types"

export type ReviewAction = "keep-private" | "make-public" | "unpublish" | "delete"
export type PhotoReviewAction = "approve" | "delete"
/** Who made the decision. Stored in the audit trail and on the row. */
export type ReviewActor = "api" | "ui"

const AUDIT_NAME: Record<ReviewAction, string> = {
  "keep-private": "keep_private",
  "make-public": "publish",
  unpublish: "unpublish",
  delete: "delete",
}

export interface ReviewPhoto {
  id: string
  status: PhotoStatus
  /** The visitor ticked "share my photos" on this project. Even when approved, a photo only shows if this is true. */
  shareRequested: boolean
  contentType: string
  byteSize: number
  width: number
  height: number
  createdAt: Date
}

export interface ReviewLineItem {
  name: string
  unit: string
  quantity: number
  unitPrice: number
  total: number
}

export interface ReviewRow {
  id: string
  slug: string
  title: string
  projectType: string
  tier: string
  city: string
  state: string
  zip: string
  floorArea: number
  materialTotal: number
  laborLow: number
  laborHigh: number
  source: string
  visibility: string
  indexable: boolean
  reasons: QualityReason[]
  narrative: string
  lineCount: number
  lineItems: ReviewLineItem[]
  photos: ReviewPhoto[]
  createdAt: Date
  unpublishedAt: Date | null
  reviewedAt: Date | null
  reviewedBy: string | null
  ipHash: string | null
  formEngagedMs: number | null
}

const reviewSelect = {
  id: true,
  slug: true,
  title: true,
  projectType: true,
  tier: true,
  city: true,
  state: true,
  zip: true,
  floorArea: true,
  materialTotal: true,
  laborLow: true,
  laborHigh: true,
  source: true,
  visibility: true,
  indexable: true,
  noindexReason: true,
  narrative: true,
  linesJson: true,
  inputJson: true,
  createdAt: true,
  unpublishedAt: true,
  reviewedAt: true,
  reviewedBy: true,
  ipHash: true,
  formEngagedMs: true,
} as const

type ReviewDbRow = Prisma.EstimateGetPayload<{ select: typeof reviewSelect }>

function parseJson<T>(value: string, fallback: T): T {
  try {
    return JSON.parse(value) as T
  } catch {
    return fallback
  }
}

function photoIdsOf(inputJson: string): string[] {
  const input = parseJson<Partial<EstimateInput>>(inputJson, {})
  return Array.isArray(input.photoIds) ? input.photoIds.filter((id): id is string => typeof id === "string") : []
}

function toReviewRow(row: ReviewDbRow, photoRows: Map<string, ProjectPhoto>): ReviewRow {
  const lines = parseJson<EstimateLine[]>(row.linesJson, [])
  const input = parseJson<Partial<EstimateInput>>(row.inputJson, {})
  const photos: ReviewPhoto[] = []
  for (const id of photoIdsOf(row.inputJson)) {
    const photo = photoRows.get(id)
    if (!photo) continue
    photos.push({
      id: photo.id,
      status: photoStatusOf(photo.status),
      shareRequested: Boolean(input.sharePhotos),
      contentType: photo.contentType,
      byteSize: photo.byteSize,
      width: photo.width,
      height: photo.height,
      createdAt: photo.createdAt,
    })
  }
  return {
    id: row.id,
    slug: row.slug,
    title: row.title,
    projectType: row.projectType,
    tier: row.tier,
    city: row.city,
    state: row.state,
    zip: row.zip,
    floorArea: row.floorArea,
    materialTotal: row.materialTotal,
    laborLow: row.laborLow,
    laborHigh: row.laborHigh,
    source: row.source,
    visibility: row.visibility,
    indexable: row.indexable,
    reasons: reasonsFromString(row.noindexReason),
    narrative: row.narrative,
    lineCount: lines.length,
    lineItems: lines.slice(0, 15).map((line) => ({
      name: String(line.name ?? ""),
      unit: String(line.unit ?? ""),
      quantity: Number(line.billedQuantity ?? line.orderQuantity ?? 0),
      unitPrice: Number(line.unitPrice ?? 0),
      total: Number(line.lineTotal ?? 0),
    })),
    photos,
    createdAt: row.createdAt,
    unpublishedAt: row.unpublishedAt,
    reviewedAt: row.reviewedAt,
    reviewedBy: row.reviewedBy,
    ipHash: row.ipHash,
    formEngagedMs: row.formEngagedMs,
  }
}

/**
 * Visitor projects that are private, recent (14 days), or carry a photo that is not approved yet, newest first.
 * Each row includes its photos so a reviewer can decide on the project and its pictures together.
 */
export async function listReviewQueue(options: { scope?: "attention" | "private" | "recent" | "all"; reason?: string; take?: number } = {}): Promise<ReviewRow[]> {
  const since = new Date(Date.now() - 14 * 24 * 60 * 60 * 1000)
  const scope = options.scope ?? "attention"
  const take = options.take ?? 200
  const reasonFilter = options.reason ? { noindexReason: { contains: options.reason } } : {}
  const base = await prisma.estimate.findMany({
    where: {
      source: "visitor",
      ...(scope === "private" ? { visibility: "private" } : {}),
      ...(scope === "recent" ? { createdAt: { gte: since } } : {}),
      ...(scope === "attention" ? { OR: [{ visibility: "private" }, { createdAt: { gte: since } }] } : {}),
      ...reasonFilter,
    },
    orderBy: { createdAt: "desc" },
    take,
    select: reviewSelect,
  })

  let rows = base
  if (scope === "attention") {
    // Older public projects whose photos were never approved. Photo ids live in the stored input.
    const withPhotos = await prisma.estimate.findMany({
      where: { source: "visitor", id: { notIn: base.map((row) => row.id) }, inputJson: { contains: '"photoIds":["' }, ...reasonFilter },
      orderBy: { createdAt: "desc" },
      take: 500,
      select: reviewSelect,
    })
    const ids = [...new Set(withPhotos.flatMap((row) => photoIdsOf(row.inputJson)))]
    const unapproved = ids.length
      ? new Set((await prisma.projectPhoto.findMany({ where: { id: { in: ids }, status: { not: "approved" } }, select: { id: true } })).map((p) => p.id))
      : new Set<string>()
    const extra = withPhotos.filter((row) => photoIdsOf(row.inputJson).some((id) => unapproved.has(id)))
    rows = [...base, ...extra].sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime()).slice(0, take)
  }

  const allIds = [...new Set(rows.flatMap((row) => photoIdsOf(row.inputJson)))]
  const photoRows = new Map<string, ProjectPhoto>()
  if (allIds.length) {
    for (const photo of await prisma.projectPhoto.findMany({ where: { id: { in: allIds } } })) photoRows.set(photo.id, photo)
  }
  return rows.map((row) => toReviewRow(row, photoRows))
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

export type ReviewOutcome =
  | { ok: true; message: string }
  | { ok: false; message: string; code: "not_found" | "refused" | "failed" }

function audit(targetType: "project" | "photo", targetId: string, decision: string, actor: ReviewActor, outcome: "applied" | "refused", note: string, now: Date) {
  return prisma.reviewDecision.create({
    data: { targetType, targetId, decision, actor, outcome, note: note.slice(0, 500), createdAt: now },
  })
}

async function refused(slug: string, action: ReviewAction, actor: ReviewActor, message: string, now: Date): Promise<ReviewOutcome> {
  await audit("project", slug, AUDIT_NAME[action], actor, "refused", message, now)
  return { ok: false, message, code: "refused" }
}

/**
 * Applies one decision to a visitor project, for the review page ("ui") and the admin API ("api"). Both run this.
 * Every call is written to the audit trail (applied or refused).
 * "make-public" re-runs the classifier on the stored fields (soft signals that only exist at submit time are
 * skipped) and refuses anything that would be rejected today, so a reject is never published by accident.
 * A private-tier reason (thin list, missing city, near-duplicate) is a human call: the reviewer may publish past it.
 * "delete" answers 410 from then on, and also removes the project's photo files unless another page still uses them.
 */
export async function applyReview(slug: string, action: ReviewAction, actor: ReviewActor, now = new Date()): Promise<ReviewOutcome> {
  const row = await prisma.estimate.findUnique({ where: { slug } })
  if (!row) return { ok: false, message: "That page no longer exists.", code: "not_found" }
  if (row.source !== "visitor") {
    return refused(slug, action, actor, "Library pages are not changed from the review tools.", now)
  }
  const note = ""

  if (action === "keep-private") {
    await prisma.$transaction([
      prisma.estimate.update({
        where: { slug },
        data: { visibility: "private", indexable: false, unpublishedAt: null, reviewedAt: now, reviewedBy: actor },
      }),
      audit("project", slug, AUDIT_NAME[action], actor, "applied", note, now),
    ])
    return { ok: true, message: "Kept private. The page opens by link and stays out of lists and search." }
  }

  if (action === "unpublish") {
    await prisma.$transaction([
      prisma.estimate.update({
        where: { slug },
        data: { visibility: "private", indexable: false, unpublishedAt: now, reviewedAt: now, reviewedBy: actor },
      }),
      audit("project", slug, AUDIT_NAME[action], actor, "applied", note, now),
    ])
    return { ok: true, message: "Unpublished. The address now answers 410 Gone." }
  }

  if (action === "delete") {
    const photoIds = photoIdsOf(row.inputJson)
    await prisma.$transaction([
      prisma.removedSlug.upsert({ where: { slug }, create: { slug, reason: `deleted by ${actor}` }, update: {} }),
      prisma.estimate.delete({ where: { slug } }),
      audit("project", slug, AUDIT_NAME[action], actor, "applied", note, now),
    ])
    const failures: string[] = []
    for (const id of photoIds) {
      const shared = await prisma.estimate.count({ where: { inputJson: { contains: id } } })
      if (shared > 0) continue
      const photo = await prisma.projectPhoto.findUnique({ where: { id }, select: { id: true } })
      if (!photo) continue
      const removed = await removePhotoAsAdmin(id)
      await audit("photo", id, "delete", actor, removed.status === 200 ? "applied" : "refused", removed.status === 200 ? `removed with project ${slug}` : String(removed.body.error ?? "storage error"), now)
      if (removed.status !== 200) failures.push(id)
    }
    const photoNote = failures.length > 0 ? ` ${failures.length} photo file(s) could not be removed and are still listed; delete them again.` : ""
    return { ok: true, message: `Deleted. The address now answers 410 Gone.${photoNote}` }
  }

  const input = JSON.parse(row.inputJson) as EstimateInput
  const estimate = computeEstimate(input)
  const result = classifySubmission(input, estimate, { skipSoftSignals: true, narrative: row.narrative })
  if (result.tier === "rejected") {
    return refused(slug, action, actor, `Not published: it would be rejected today (${reasonsToString(result.reasons)}).`, now)
  }
  await prisma.$transaction([
    prisma.estimate.update({
      where: { slug },
      data: { visibility: "public", indexable: true, unpublishedAt: null, noindexReason: "", reviewedAt: now, reviewedBy: actor },
    }),
    audit("project", slug, AUDIT_NAME[action], actor, "applied", result.reasons.length > 0 ? `past: ${reasonsToString(result.reasons)}` : "", now),
  ])
  const overridden = result.reasons.length > 0 ? ` Reviewed past: ${reasonsToString(result.reasons)}.` : ""
  return { ok: true, message: `Made public. It is indexed and can be featured, within the caps.${overridden}` }
}

/**
 * One decision on one photo. "approve" lets it show on public pages (only where the visitor chose to share it).
 * A photo the moderation hook flagged cannot be approved, only deleted. "delete" removes the file from storage
 * first, then the row; if storage fails the row stays so the delete can be retried.
 */
export async function applyPhotoReview(id: string, action: PhotoReviewAction, actor: ReviewActor, now = new Date()): Promise<ReviewOutcome> {
  if (!/^[a-z0-9]+$/i.test(id)) return { ok: false, message: "That photo no longer exists.", code: "not_found" }
  const photo = await prisma.projectPhoto.findUnique({ where: { id } })
  if (!photo) return { ok: false, message: "That photo no longer exists.", code: "not_found" }

  if (action === "approve") {
    if (photo.status === "flagged") {
      const message = "Not approved: moderation flagged this photo. Delete it instead."
      await audit("photo", id, "approve", actor, "refused", message, now)
      return { ok: false, message, code: "refused" }
    }
    await prisma.$transaction([
      prisma.projectPhoto.update({ where: { id }, data: { status: "approved", reviewedAt: now, reviewedBy: actor } }),
      audit("photo", id, "approve", actor, "applied", "", now),
    ])
    return { ok: true, message: "Approved. It shows on the public page when the visitor chose to share photos." }
  }

  const removed = await removePhotoAsAdmin(id)
  if (removed.status !== 200) {
    const message = String(removed.body.error ?? "The photo could not be deleted.")
    await audit("photo", id, "delete", actor, "refused", message, now)
    return { ok: false, message, code: removed.status === 404 ? "not_found" : "failed" }
  }
  await audit("photo", id, "delete", actor, "applied", `storage ${String(removed.body.storage)}`, now)
  return { ok: true, message: `Deleted. The file is ${removed.body.storage === "removed" ? "removed from storage" : "already gone from storage"}.` }
}

/** Slugs that answer 410: unpublished by an admin, or deleted. */
export async function goneSlugs(): Promise<string[]> {
  const [unpublished, removed] = await Promise.all([
    prisma.estimate.findMany({ where: { unpublishedAt: { not: null } }, select: { slug: true } }),
    prisma.removedSlug.findMany({ select: { slug: true } }),
  ])
  return [...unpublished.map((row) => row.slug), ...removed.map((row) => row.slug)]
}
