import { cacheLife, cacheTag } from "next/cache"
import type { Estimate } from "@prisma/client"
import { sitemapEstimateSlugs } from "@/data/noindex-estimate-slugs"
import { prisma } from "@/lib/db"
import { RELATED_COUNT, relatedSlugs } from "@/lib/related"
import type { EstimateInput, EstimateLine, FaqItem, FloorMaterial, ProjectType, PublishedEstimate, SketchModel, Tier } from "@/lib/types"

function normalizeStoredInput(input: EstimateInput): EstimateInput {
  return {
    ...input,
    sharePhotos: Boolean(input.sharePhotos),
    photoIds: Array.isArray(input.photoIds) ? input.photoIds : [],
    variant: typeof input.variant === "string" ? input.variant : "",
  }
}

function toPublished(row: Estimate): PublishedEstimate {
  return {
    slug: row.slug,
    shortId: row.shortId,
    projectType: row.projectType as ProjectType,
    tier: row.tier as Tier,
    title: row.title,
    metaDescription: row.metaDescription,
    narrative: row.narrative,
    city: row.city,
    state: row.state,
    locationSlug: row.locationSlug,
    regionId: row.regionId,
    regionLabel: row.regionLabel,
    zip: row.zip,
    floorArea: row.floorArea,
    materialTotal: row.materialTotal,
    laborLow: row.laborLow,
    laborHigh: row.laborHigh,
    laborBasis: row.laborBasis,
    multiplier: row.multiplier,
    indexable: row.indexable,
    noindexReason: row.noindexReason,
    source: row.source === "library" ? "library" : "visitor",
    visibility: row.visibility === "public" ? "public" : "private",
    unpublishedAt: row.unpublishedAt ? row.unpublishedAt.toISOString() : null,
    input: normalizeStoredInput(JSON.parse(row.inputJson) as EstimateInput),
    lines: JSON.parse(row.linesJson) as EstimateLine[],
    faq: JSON.parse(row.faqJson) as FaqItem[],
    createdAt: row.createdAt.toISOString(),
    updatedAt: row.updatedAt.toISOString(),
  }
}

export interface EstimateSummary {
  slug: string
  title: string
  projectType: ProjectType
  tier: Tier
  city: string
  state: string
  locationSlug: string
  regionId: string
  floorArea: number
  lengthFt: number
  widthFt: number
  heightFt: number
  variant: string
  floorMaterial: FloorMaterial
  sketch: SketchModel
  materialTotal: number
  laborLow: number
  laborHigh: number
  indexable: boolean
  source: string
  createdAt: string
}

/** Rows that may appear on the site and in the sitemap. Private, unpublished, and removed rows never do. */
export const PUBLIC_WHERE = { visibility: "public", indexable: true, unpublishedAt: null } as const

const summarySelect = {
  slug: true,
  title: true,
  projectType: true,
  tier: true,
  city: true,
  state: true,
  locationSlug: true,
  regionId: true,
  floorArea: true,
  materialTotal: true,
  laborLow: true,
  laborHigh: true,
  indexable: true,
  source: true,
  createdAt: true,
  inputJson: true,
} as const

function toSummary(row: {
  slug: string
  title: string
  projectType: string
  tier: string
  city: string
  state: string
  locationSlug: string
  regionId: string
  floorArea: number
  materialTotal: number
  laborLow: number
  laborHigh: number
  indexable: boolean
  source: string
  createdAt: Date
  inputJson: string
}): EstimateSummary {
  const input = normalizeStoredInput(JSON.parse(row.inputJson) as EstimateInput)
  return {
    slug: row.slug,
    title: row.title,
    projectType: row.projectType as ProjectType,
    tier: row.tier as Tier,
    city: row.city,
    state: row.state,
    locationSlug: row.locationSlug,
    regionId: row.regionId,
    floorArea: row.floorArea,
    lengthFt: input.lengthFt,
    widthFt: input.widthFt,
    heightFt: input.heightFt,
    variant: input.variant,
    floorMaterial: input.floorMaterial,
    sketch: input.sketch,
    materialTotal: row.materialTotal,
    laborLow: row.laborLow,
    laborHigh: row.laborHigh,
    indexable: row.indexable,
    source: row.source,
    createdAt: row.createdAt.toISOString(),
  }
}

async function readDb<T>(run: () => Promise<T>): Promise<T> {
  try {
    return await run()
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error)
    if (!/P1001|Can't reach database|closed the connection|ECONNREFUSED|ETIMEDOUT/i.test(message)) throw error
    await new Promise((resolve) => setTimeout(resolve, 2000))
    return await run()
  }
}

/**
 * Cached so pages that call this during prerender stay compatible with
 * cacheComponents. cacheLife("brief") expires entries after five minutes
 * so a sitemap crawl cannot hold a unique entry for every slug for a day
 * the way cacheLife("hours") did.
 */
export async function getEstimate(slug: string): Promise<PublishedEstimate | null> {
  "use cache"
  cacheTag("estimates", `estimate:${slug}`)
  cacheLife("brief")
  const row = await readDb(() => prisma.estimate.findUnique({ where: { slug } }))
  if (!row) return null
  const published = toPublished(row)
  // Public pages show only approved photos. Anything pending or flagged stays out until a reviewer approves it.
  const ids = published.input.photoIds
  if (ids.length > 0) {
    const approved = await readDb(() => prisma.projectPhoto.findMany({ where: { id: { in: ids }, status: "approved" }, select: { id: true } }))
    const ok = new Set(approved.map((photo) => photo.id))
    published.input = { ...published.input, photoIds: ids.filter((id) => ok.has(id)) }
  }
  return published
}

/** Visitor projects shown per project type in the first slots of /estimates and home modules. */
export const HUB_VISITOR_PER_TYPE = 3
export const HUB_FIRST_SLOTS = 24
/** Visitor projects on one location page. */
export const LOCATION_VISITOR_PER_TYPE = 2
export const LOCATION_VISITOR_TOTAL = 8

export type FeatureCaps = "hub" | "location" | "none"

/**
 * Library projects are never capped. Visitor projects over the cap are not dropped on the hub:
 * they move behind the first slots, still public and indexed, and stay reachable from the type filter.
 * On a location page they are left out.
 */
export function applyFeatureCaps<T extends { projectType: string; source: string }>(rows: T[], caps: FeatureCaps): T[] {
  if (caps === "none") return rows
  const perType = new Map<string, number>()
  if (caps === "location") {
    let visitors = 0
    return rows.filter((row) => {
      if (row.source !== "visitor") return true
      const used = perType.get(row.projectType) ?? 0
      if (used >= LOCATION_VISITOR_PER_TYPE || visitors >= LOCATION_VISITOR_TOTAL) return false
      perType.set(row.projectType, used + 1)
      visitors += 1
      return true
    })
  }
  const first: T[] = []
  const later: T[] = []
  for (const row of rows) {
    if (first.length >= HUB_FIRST_SLOTS) {
      later.push(row)
      continue
    }
    if (row.source === "visitor") {
      const used = perType.get(row.projectType) ?? 0
      if (used >= HUB_VISITOR_PER_TYPE) {
        later.push(row)
        continue
      }
      perType.set(row.projectType, used + 1)
    }
    first.push(row)
  }
  return [...first, ...later]
}

/** Hub and filter lists. cacheLife("minutes") bounds how long a result stays in the in-process data cache; revalidateTag("estimates") still clears it on publish. */
export async function listEstimates(filter: {
  projectType?: ProjectType
  locationSlug?: string
  /** Only public rows. Every public-facing list passes true. */
  indexableOnly?: boolean
  caps?: FeatureCaps
  take?: number
} = {}): Promise<EstimateSummary[]> {
  "use cache"
  cacheTag("estimates")
  cacheLife("minutes")
  const rows = await readDb(() =>
    prisma.estimate.findMany({
      where: {
        ...(filter.projectType ? { projectType: filter.projectType } : {}),
        ...(filter.locationSlug ? { locationSlug: filter.locationSlug } : {}),
        ...(filter.indexableOnly ? PUBLIC_WHERE : {}),
      },
      orderBy: { createdAt: "desc" },
      take: Math.max(filter.take ?? 200, 1) * (filter.caps && filter.caps !== "none" ? 3 : 1),
      select: summarySelect,
    }),
  )
  const capped = applyFeatureCaps(rows, filter.caps ?? "none")
  return capped.slice(0, filter.take ?? 200).map(toSummary)
}

/**
 * One cached public list, shared by related-project picks. Computing the
 * per-slug related set is done uncached on top of this so the cache cannot
 * grow with each unique URL.
 */
async function listPublicSummaries(): Promise<EstimateSummary[]> {
  "use cache"
  cacheTag("estimates")
  cacheLife("minutes")
  const rows = await readDb(() =>
    prisma.estimate.findMany({
      where: PUBLIC_WHERE,
      select: summarySelect,
    }),
  )
  return rows.map(toSummary)
}

export async function listRelated(current: PublishedEstimate): Promise<EstimateSummary[]> {
  const summaries = await listPublicSummaries()
  const pool = summaries.some((item) => item.slug === current.slug) ? summaries : [...summaries, summaryFromPublished(current)]
  const lists = relatedSlugs(pool, RELATED_COUNT)
  const bySlug = new Map(pool.map((item) => [item.slug, item]))
  return (lists.get(current.slug) ?? [])
    .filter((slug) => slug !== current.slug)
    .map((slug) => bySlug.get(slug))
    .filter((item): item is EstimateSummary => Boolean(item))
}

function summaryFromPublished(current: PublishedEstimate): EstimateSummary {
  return {
    slug: current.slug,
    title: current.title,
    projectType: current.projectType,
    tier: current.tier,
    city: current.city,
    state: current.state,
    locationSlug: current.locationSlug,
    regionId: current.regionId,
    floorArea: current.floorArea,
    lengthFt: current.input.lengthFt,
    widthFt: current.input.widthFt,
    heightFt: current.input.heightFt,
    variant: current.input.variant || "",
    floorMaterial: current.input.floorMaterial,
    sketch: current.input.sketch,
    materialTotal: current.materialTotal,
    laborLow: current.laborLow,
    laborHigh: current.laborHigh,
    indexable: current.indexable,
    source: current.source,
    createdAt: current.createdAt,
  }
}

export interface LocationSummary {
  slug: string
  city: string
  state: string
  /** Public estimates only. */
  count: number
  /** Earliest public estimate createdAt for this city page. */
  publishedAt: string
  updatedAt: string
}

/** A location page is indexed and in the sitemap only once it holds this many public estimates. */
export const MIN_INDEXED_LOCATION_ESTIMATES = 3

export async function listLocations(): Promise<LocationSummary[]> {
  "use cache"
  cacheTag("estimates")
  cacheLife("minutes")
  const rows = await readDb(() =>
    prisma.estimate.findMany({
      where: { ...PUBLIC_WHERE, locationSlug: { not: "" } },
      select: { locationSlug: true, city: true, state: true, createdAt: true, updatedAt: true },
    }),
  )
  const map = new Map<string, LocationSummary>()
  for (const row of rows) {
    const existing = map.get(row.locationSlug)
    const created = row.createdAt.toISOString()
    const updated = row.updatedAt.toISOString()
    if (existing) {
      existing.count += 1
      if (created < existing.publishedAt) existing.publishedAt = created
      if (updated > existing.updatedAt) existing.updatedAt = updated
    } else map.set(row.locationSlug, { slug: row.locationSlug, city: row.city, state: row.state, count: 1, publishedAt: created, updatedAt: updated })
  }
  return [...map.values()].sort((a, b) => a.state.localeCompare(b.state) || a.city.localeCompare(b.city))
}

async function queryPublishedEstimates(): Promise<{ slug: string; updatedAt: Date }[]> {
  return readDb(() =>
    prisma.estimate.findMany({
      where: PUBLIC_WHERE,
      select: { slug: true, updatedAt: true },
      orderBy: { updatedAt: "desc" },
    }),
  )
}

/** Every public estimate, including the committed noindex list. Used to prerender pages that stay reachable. */
export async function listPublishedEstimates(): Promise<{ slug: string; updatedAt: string }[]> {
  "use cache"
  cacheTag("estimates")
  cacheLife("minutes")
  const rows = await queryPublishedEstimates()
  return rows.map((row) => ({ slug: row.slug, updatedAt: row.updatedAt.toISOString() }))
}

/** Sitemap rows. The committed noindex list is omitted; hubs and cards still list those pages. */
export async function listSitemapEstimates(): Promise<{ slug: string; updatedAt: string }[]> {
  "use cache"
  cacheTag("estimates")
  cacheLife("minutes")
  const rows = await queryPublishedEstimates()
  return sitemapEstimateSlugs(rows.map((row) => ({ slug: row.slug, updatedAt: row.updatedAt.toISOString() })))
}
