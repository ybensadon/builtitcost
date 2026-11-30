import { cacheLife, cacheTag } from "next/cache"
import type { Estimate } from "@prisma/client"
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
  createdAt: string
}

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

export async function getEstimate(slug: string): Promise<PublishedEstimate | null> {
  "use cache"
  cacheTag("estimates", `estimate:${slug}`)
  cacheLife("hours")
  const row = await readDb(() => prisma.estimate.findUnique({ where: { slug } }))
  return row ? toPublished(row) : null
}

export async function listEstimates(filter: {
  projectType?: ProjectType
  locationSlug?: string
  indexableOnly?: boolean
  take?: number
} = {}): Promise<EstimateSummary[]> {
  "use cache"
  cacheTag("estimates")
  cacheLife("hours")
  const rows = await readDb(() =>
    prisma.estimate.findMany({
      where: {
        ...(filter.projectType ? { projectType: filter.projectType } : {}),
        ...(filter.locationSlug ? { locationSlug: filter.locationSlug } : {}),
        ...(filter.indexableOnly ? { indexable: true } : {}),
      },
      orderBy: { createdAt: "desc" },
      take: filter.take ?? 200,
      select: summarySelect,
    }),
  )
  return rows.map(toSummary)
}

export async function listRelated(current: PublishedEstimate): Promise<EstimateSummary[]> {
  "use cache"
  cacheTag("estimates")
  cacheLife("hours")
  const rows = await readDb(() =>
    prisma.estimate.findMany({
      where: { indexable: true },
      select: summarySelect,
    }),
  )
  const summaries = rows.map(toSummary)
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
    createdAt: current.createdAt,
  }
}

export async function listLocations(): Promise<{ slug: string; city: string; state: string; count: number }[]> {
  "use cache"
  cacheTag("estimates")
  cacheLife("hours")
  const rows = await readDb(() =>
    prisma.estimate.findMany({
      where: { indexable: true, locationSlug: { not: "" } },
      select: { locationSlug: true, city: true, state: true },
    }),
  )
  const map = new Map<string, { slug: string; city: string; state: string; count: number }>()
  for (const row of rows) {
    const existing = map.get(row.locationSlug)
    if (existing) existing.count += 1
    else map.set(row.locationSlug, { slug: row.locationSlug, city: row.city, state: row.state, count: 1 })
  }
  return [...map.values()].sort((a, b) => a.state.localeCompare(b.state) || a.city.localeCompare(b.city))
}

export async function listSitemapEstimates(): Promise<{ slug: string; updatedAt: string }[]> {
  "use cache"
  cacheTag("estimates")
  cacheLife("hours")
  const rows = await readDb(() =>
    prisma.estimate.findMany({
      where: { indexable: true },
      select: { slug: true, updatedAt: true },
      orderBy: { updatedAt: "desc" },
    }),
  )
  return rows.map((row) => ({ slug: row.slug, updatedAt: row.updatedAt.toISOString() }))
}
