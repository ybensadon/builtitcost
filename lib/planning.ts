import { samples } from "@/data/samples"
import { projectList, projectMeta } from "@/data/projects"
import { slugify } from "@/lib/content"
import { createInput } from "@/lib/estimate"
import { regionById, regions } from "@/lib/regions"
import type { EstimateInput, ProjectType, Tier } from "@/lib/types"

export type SizeUnit = "sq ft" | "lin ft" | "count"

export interface SizeProfile {
  unit: SizeUnit
  /** Typical size in `unit`, from the middle entry of the project guide. */
  typical: number
  hint: string
}

export interface PlanningPlace {
  id: string
  city: string
  state: string
  regionId: string
  zip: string
  label: string
}

const TIERS: Tier[] = ["budget", "midrange", "premium"]

/** Middle typical size row from the project guide. Same row the homepage cards use. */
export function typicalSizeRow(type: ProjectType) {
  const typical = projectMeta(type).typical
  return typical[Math.min(1, typical.length - 1)]
}

function basisSize(type: ProjectType) {
  return typicalSizeRow(type)
}

function round2(value: number): number {
  return Math.round(value * 100) / 100
}

export function isProjectType(value: string): value is ProjectType {
  return projectList.some((project) => project.type === value)
}

export function isTier(value: string): value is Tier {
  return TIERS.includes(value as Tier)
}

/** The size field's unit and the guide's typical middle size. */
export function sizeProfile(type: ProjectType): SizeProfile {
  const row = basisSize(type)
  if (type === "fence" || type === "retaining" || type === "closet") {
    return { unit: "lin ft", typical: row.length, hint: row.label }
  }
  if (type === "gutters") {
    return { unit: "lin ft", typical: row.length * 2, hint: row.label }
  }
  if (type === "windows") {
    return { unit: "count", typical: Math.max(1, Math.round(row.length / 4)), hint: row.label }
  }
  if (type === "vanity") {
    return {
      unit: "count",
      typical: 1,
      hint: `${row.label}. 1 is a single vanity. 2 is a double.`,
    }
  }
  return { unit: "sq ft", typical: Math.round(row.length * row.width), hint: row.label }
}

/** Size actually priced. Vanity is 1 or 2. Windows round to a whole count. */
export function appliedSize(type: ProjectType, size: number): number {
  const profile = sizeProfile(type)
  const value = Number.isFinite(size) && size > 0 ? size : profile.typical
  if (type === "windows") return Math.max(1, Math.round(value))
  if (type === "vanity") return value >= 2 ? 2 : 1
  return round2(value)
}

export function dimensionsForSize(
  type: ProjectType,
  size: number,
): { lengthFt: number; widthFt: number; heightFt?: number; variant?: string } {
  const row = basisSize(type)
  const value = appliedSize(type, size)
  if (type === "fence" || type === "retaining") {
    return { lengthFt: value, widthFt: row.width, heightFt: row.width }
  }
  if (type === "closet") {
    return { lengthFt: value, widthFt: row.width }
  }
  if (type === "gutters") {
    return { lengthFt: round2(value / 2), widthFt: row.width }
  }
  if (type === "windows") {
    return { lengthFt: value * 4, widthFt: row.width }
  }
  if (type === "vanity") {
    return {
      lengthFt: row.length,
      widthFt: row.width,
      variant: value >= 2 ? "double" : "single",
    }
  }
  const ratio = row.length / row.width
  const width = Math.sqrt(value / ratio)
  const length = width * ratio
  return { lengthFt: round2(length), widthFt: round2(width) }
}

/** Cities already used on published samples, each tied to that sample's region. */
export function planningPlaces(): PlanningPlace[] {
  const seen = new Set<string>()
  const cities: PlanningPlace[] = []
  for (const sample of samples) {
    const key = `${sample.regionId}|${sample.city}|${sample.state}`
    if (seen.has(key)) continue
    seen.add(key)
    cities.push({
      id: `${sample.regionId}:${slugify(sample.city)}-${slugify(sample.state)}`,
      city: sample.city,
      state: sample.state,
      regionId: sample.regionId,
      zip: sample.zip,
      label: `${sample.city}, ${sample.state}`,
    })
  }
  cities.sort((a, b) => a.label.localeCompare(b.label, "en"))
  return cities
}

export function nationalPlace(): PlanningPlace {
  return { id: "national", city: "", state: "", regionId: "national", zip: "", label: "National average" }
}

export function placeById(id: string): PlanningPlace {
  if (id === "national") return nationalPlace()
  return planningPlaces().find((place) => place.id === id) ?? nationalPlace()
}

export function planningInput(options: {
  type: ProjectType
  size: number
  placeId: string
  tier: Tier
}): EstimateInput {
  const place = placeById(options.placeId)
  const dims = dimensionsForSize(options.type, options.size)
  return createInput(options.type, {
    useSketch: false,
    lengthFt: dims.lengthFt,
    widthFt: dims.widthFt,
    heightFt: dims.heightFt,
    variant: dims.variant,
    tier: options.tier,
    regionId: place.regionId,
    city: place.city,
    state: place.state,
    zip: place.zip,
  })
}

/** Inputs the homepage cards price: typical middle size, mid-range, national average unless overridden. */
export function startInput(options: {
  type: ProjectType
  lengthFt?: number
  widthFt?: number
  placeId?: string
  tier?: Tier
}): EstimateInput {
  const row = typicalSizeRow(options.type)
  const lengthFt = options.lengthFt ?? row.length
  const widthFt = options.widthFt ?? row.width
  const place = placeById(options.placeId ?? "national")
  return createInput(options.type, {
    useSketch: false,
    lengthFt,
    widthFt,
    heightFt: projectMeta(options.type).heightFromWidth ? widthFt : undefined,
    tier: options.tier ?? "midrange",
    regionId: place.regionId,
    city: place.city,
    state: place.state,
    zip: place.zip,
  })
}

/** Deep link into the four-question start flow. Card taps use step 2 with the card defaults. */
export function startHref(options: {
  type: ProjectType
  step?: number
  lengthFt?: number
  widthFt?: number
  placeId?: string
  tier?: Tier
}): string {
  const row = typicalSizeRow(options.type)
  const params = new URLSearchParams({
    step: String(options.step ?? 2),
    type: options.type,
    length: String(options.lengthFt ?? row.length),
    width: String(options.widthFt ?? row.width),
    place: options.placeId ?? "national",
    tier: options.tier ?? "midrange",
  })
  return `/start?${params.toString()}`
}

/** Step 1 unless a valid project type is already in the URL, in which case skip to question 2. An explicit step always wins, so Back still works. */
export function startStepFromSearchParams(step: string | null | undefined, type: string | null | undefined): number {
  const hasType = typeof type === "string" && isProjectType(type)
  if (step == null || step === "") return hasType ? 2 : 1
  const value = Number(step)
  if (!Number.isFinite(value)) return hasType ? 2 : 1
  return Math.min(4, Math.max(1, Math.trunc(value)))
}

export function workspaceHref(input: EstimateInput): string {
  const params = new URLSearchParams({
    type: input.projectType,
    length: String(input.lengthFt),
    width: String(input.widthFt),
    height: String(input.heightFt),
    tier: input.tier,
    region: input.regionId,
    sketch: input.useSketch ? "1" : "0",
  })
  if (input.city) params.set("city", input.city)
  if (input.state) params.set("state", input.state)
  if (input.zip) params.set("zip", input.zip)
  if (input.variant) params.set("variant", input.variant)
  return `/workspace?${params.toString()}`
}

function param(value: string | string[] | undefined): string {
  return typeof value === "string" ? value : ""
}

function paramNumber(value: string | string[] | undefined): number | undefined {
  const text = param(value).trim()
  if (!text) return undefined
  const number = Number(text)
  return Number.isFinite(number) ? number : undefined
}

/** Build a workspace input from query params. Null unless type, length, and width are present. */
export function inputFromSearchParams(
  params: Record<string, string | string[] | undefined>,
): EstimateInput | null {
  const type = param(params.type)
  if (!isProjectType(type)) return null
  const lengthFt = paramNumber(params.length)
  const widthFt = paramNumber(params.width)
  if (lengthFt == null || widthFt == null) return null
  const tierValue = param(params.tier)
  const regionValue = param(params.region)
  const region = regions.find((item) => item.id === regionValue)
  const variantValue = param(params.variant)
  const variants = projectMeta(type).variants ?? []
  const variant = variants.some((item) => item.id === variantValue) ? variantValue : undefined
  return createInput(type, {
    useSketch: param(params.sketch) === "1",
    lengthFt,
    widthFt,
    heightFt: paramNumber(params.height),
    tier: isTier(tierValue) ? tierValue : undefined,
    regionId: region?.id,
    city: param(params.city).slice(0, 60),
    state: param(params.state).slice(0, 30),
    zip: param(params.zip).replace(/[^\d-]/g, "").slice(0, 10),
    variant,
  })
}

export function placeMultiplier(placeId: string): number {
  return regionById(placeById(placeId).regionId).multiplier
}
