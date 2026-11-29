import { cacheLife, cacheTag } from "next/cache"
import type { Estimate } from "@prisma/client"
import { prisma } from "@/lib/db"
import type { EstimateInput, EstimateLine, FaqItem, ProjectType, PublishedEstimate, Tier } from "@/lib/types"

function normalizeStoredInput(input: EstimateInput): EstimateInput {
  return {
    ...input,
    sharePhotos: Boolean(input.sharePhotos),
    photoIds: Array.isArray(input.photoIds) ? input.photoIds : [],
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
  floorArea: number
  materialTotal: number
  laborLow: number
  laborHigh: number
  indexable: boolean
  createdAt: string
}

function toSummary(row: {
  slug: string
  title: string
  projectType: string
  tier: string
  city: string
  state: string
  locationSlug: string
  floorArea: number
  materialTotal: number
  laborLow: number
  laborHigh: number
  indexable: boolean
  createdAt: Date
}): EstimateSummary {
  return {
    slug: row.slug,
    title: row.title,
    projectType: row.projectType as ProjectType,
    tier: row.tier as Tier,
    city: row.city,
    state: row.state,
    locationSlug: row.locationSlug,
    floorArea: row.floorArea,
    materialTotal: row.materialTotal,
    laborLow: row.laborLow,
    laborHigh: row.laborHigh,
    indexable: row.indexable,
    createdAt: row.createdAt.toISOString(),
  }
}

export async function getEstimate(slug: string): Promise<PublishedEstimate | null> {
  "use cache"
  cacheTag("estimates", `estimate:${slug}`)
  cacheLife("hours")
  const row = await prisma.estimate.findUnique({ where: { slug } })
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
  const rows = await prisma.estimate.findMany({
    where: {
      ...(filter.projectType ? { projectType: filter.projectType } : {}),
      ...(filter.locationSlug ? { locationSlug: filter.locationSlug } : {}),
      ...(filter.indexableOnly ? { indexable: true } : {}),
    },
    orderBy: { createdAt: "desc" },
    take: filter.take ?? 60,
    select: {
      slug: true,
      title: true,
      projectType: true,
      tier: true,
      city: true,
      state: true,
      locationSlug: true,
      floorArea: true,
      materialTotal: true,
      laborLow: true,
      laborHigh: true,
      indexable: true,
      createdAt: true,
    },
  })
  return rows.map(toSummary)
}

export async function listRelated(current: PublishedEstimate): Promise<EstimateSummary[]> {
  "use cache"
  cacheTag("estimates")
  cacheLife("hours")
  const rows = await prisma.estimate.findMany({
    where: {
      indexable: true,
      slug: { not: current.slug },
      OR: [
        { projectType: current.projectType },
        ...(current.locationSlug ? [{ locationSlug: current.locationSlug }] : []),
      ],
    },
    orderBy: { createdAt: "desc" },
    take: 8,
    select: {
      slug: true,
      title: true,
      projectType: true,
      tier: true,
      city: true,
      state: true,
      locationSlug: true,
      floorArea: true,
      materialTotal: true,
      laborLow: true,
      laborHigh: true,
      indexable: true,
      createdAt: true,
    },
  })
  const summaries = rows.map(toSummary)
  summaries.sort((a, b) => {
    const score = (item: EstimateSummary) =>
      (item.projectType === current.projectType ? 2 : 0) + (item.locationSlug && item.locationSlug === current.locationSlug ? 1 : 0)
    return score(b) - score(a)
  })
  return summaries.slice(0, 3)
}

export async function listLocations(): Promise<{ slug: string; city: string; state: string; count: number }[]> {
  "use cache"
  cacheTag("estimates")
  cacheLife("hours")
  const rows = await prisma.estimate.findMany({
    where: { indexable: true, locationSlug: { not: "" } },
    select: { locationSlug: true, city: true, state: true },
  })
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
  const rows = await prisma.estimate.findMany({
    where: { indexable: true },
    select: { slug: true, updatedAt: true },
    orderBy: { updatedAt: "desc" },
  })
  return rows.map((row) => ({ slug: row.slug, updatedAt: row.updatedAt.toISOString() }))
}
