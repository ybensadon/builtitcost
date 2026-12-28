import { samples } from "@/data/samples"
import { projectList, projectMeta } from "@/data/projects"
import { slugify } from "@/lib/content"
import { createInput } from "@/lib/estimate"
import { regionById, regions } from "@/lib/regions"
import type { EstimateInput, FixtureSet, FloorMaterial, ProjectType, Tier } from "@/lib/types"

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

/** Tallest wall or ceiling height a shared link may carry. */
const MAX_HEIGHT_FT = 30

const TIERS: Tier[] = ["budget", "midrange", "premium"]

/** Workspace `floor` query values. These are the existing FloorMaterial option ids. */
const FLOOR_MATERIALS: FloorMaterial[] = ["lvp", "laminate", "engineered", "tile", "carpet"]
const FIXTURE_SETS: FixtureSet[] = ["alcove-tub", "tub-shower", "walk-in-shower"]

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

export function isFloorMaterial(value: string): value is FloorMaterial {
  return FLOOR_MATERIALS.includes(value as FloorMaterial)
}

export function isFixtureSet(value: string): value is FixtureSet {
  return FIXTURE_SETS.includes(value as FixtureSet)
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

/** One size control in the start flow. Values on screen are `stored / scale`; the estimate keeps `stored` feet. */
export interface SizeField {
  /** Which stored dimension the control edits. */
  dim: "length" | "width"
  label: string
  unit: "ft" | "windows"
  /** stored = shown * scale. Gutters show both eaves (scale 0.5), windows show a count (scale 4 ft of wall each). */
  scale: number
  min: number
  max: number
  step: number
  hint?: string
}

export interface SizeModel {
  /** Step-2 heading, with the right grammar for the project. */
  heading: string
  subheading: string
  fields: SizeField[]
  /** Single or double sinks instead of a size (vanity). */
  sinks?: boolean
}

type AreaBounds = [lengthMin: number, lengthMax: number, widthMin: number, widthMax: number]

const AREA_BOUNDS: Partial<Record<ProjectType, AreaBounds>> = {
  kitchen: [4, 40, 4, 40],
  bathroom: [3, 30, 3, 30],
  flooring: [2, 100, 2, 100],
  painting: [4, 60, 4, 60],
  drywall: [4, 60, 4, 60],
  deck: [4, 60, 4, 40],
  roofing: [10, 100, 10, 80],
  basement: [8, 80, 8, 60],
  concrete: [2, 60, 2, 60],
  patio: [4, 60, 4, 60],
  counters: [4, 40, 4, 40],
  cabinets: [4, 40, 4, 40],
  backsplash: [4, 40, 4, 40],
  decking: [4, 60, 4, 40],
  siding: [10, 100, 10, 60],
  driveway: [8, 150, 8, 40],
  shed: [4, 30, 4, 30],
  laundry: [4, 20, 4, 20],
  office: [6, 30, 6, 30],
  addition: [6, 50, 6, 50],
}

const STEP_HEADINGS: Record<ProjectType, string> = {
  kitchen: "How big is the kitchen?",
  bathroom: "How big is the bathroom?",
  flooring: "How big is the floor?",
  painting: "How big is the room?",
  drywall: "How big is the room?",
  deck: "How big is the deck?",
  roofing: "How big is the house footprint?",
  basement: "How big is the basement?",
  fence: "How long is the fence?",
  concrete: "How big is the slab?",
  patio: "How big is the patio?",
  counters: "How big is the kitchen?",
  cabinets: "How big is the kitchen?",
  backsplash: "How big is the kitchen?",
  vanity: "Single or double vanity?",
  decking: "How big is the deck?",
  gutters: "How much gutter do you need?",
  siding: "How big is the house footprint?",
  windows: "How many windows?",
  driveway: "How big is the driveway?",
  retaining: "How long is the wall?",
  shed: "How big is the shed?",
  closet: "How big is the closet?",
  laundry: "How big is the laundry room?",
  office: "How big is the office?",
  addition: "How big is the addition?",
}

const ROOM_NOTE = "Length and width of the room, not just the cabinet run."

function areaStep(max: number): number {
  return max > 40 ? 2 : 1
}

/** The size controls the start flow shows for a project, in the same units the hero quick-start uses. */
export function sizeModel(type: ProjectType): SizeModel {
  const heading = STEP_HEADINGS[type]
  const subheading = "Rough is fine. You can fine-tune it on the next page."
  if (type === "fence") {
    return {
      heading,
      subheading,
      fields: [
        { dim: "length", label: "Fence length", unit: "ft", scale: 1, min: 10, max: 1000, step: 10 },
        { dim: "width", label: "Fence height", unit: "ft", scale: 1, min: 3, max: 8, step: 1 },
      ],
    }
  }
  if (type === "retaining") {
    return {
      heading,
      subheading: "Walls over about 4 ft often need an engineer and a permit. This is a garden-wall list.",
      fields: [
        { dim: "length", label: "Wall length", unit: "ft", scale: 1, min: 4, max: 200, step: 5 },
        { dim: "width", label: "Wall height", unit: "ft", scale: 1, min: 1, max: 6, step: 1 },
      ],
    }
  }
  if (type === "closet") {
    return {
      heading,
      subheading: "A closet 6 ft deep or more is treated as a walk-in.",
      fields: [
        { dim: "length", label: "Shelf run", unit: "ft", scale: 1, min: 2, max: 30, step: 1 },
        { dim: "width", label: "Closet depth", unit: "ft", scale: 1, min: 2, max: 12, step: 1 },
      ],
    }
  }
  if (type === "gutters") {
    return {
      heading,
      subheading: "Total length of gutter, both eaves counted. A typical house is about 100 ft.",
      fields: [{ dim: "length", label: "Gutter, both eaves", unit: "ft", scale: 0.5, min: 20, max: 400, step: 10 }],
    }
  }
  if (type === "windows") {
    return {
      heading,
      subheading: "Count each window opening. Patio doors count too.",
      fields: [{ dim: "length", label: "Windows", unit: "windows", scale: 4, min: 1, max: 30, step: 1 }],
    }
  }
  if (type === "vanity") {
    return { heading, subheading: "Just the vanity swap. The shower and the rest of the bathroom stay as they are.", fields: [], sinks: true }
  }
  const [lengthMin, lengthMax, widthMin, widthMax] = AREA_BOUNDS[type] ?? [2, 100, 2, 100]
  const note = type === "counters" || type === "cabinets" || type === "backsplash" ? ROOM_NOTE : subheading
  return {
    heading,
    subheading: note,
    fields: [
      { dim: "length", label: "Length", unit: "ft", scale: 1, min: lengthMin, max: lengthMax, step: areaStep(lengthMax) },
      { dim: "width", label: "Width", unit: "ft", scale: 1, min: widthMin, max: widthMax, step: areaStep(widthMax) },
    ],
  }
}

/** Allowed stored length and width in feet for a project. The start flow and shared links both use these. */
export function sizeBounds(type: ProjectType): { length: [number, number]; width: [number, number] } {
  const fields = sizeModel(type).fields
  const length = fields.find((field) => field.dim === "length")
  const width = fields.find((field) => field.dim === "width")
  return {
    length: length ? [length.min * length.scale, length.max * length.scale] : [3, 30],
    width: width ? [width.min * width.scale, width.max * width.scale] : type === "windows" ? [4, 20] : type === "gutters" ? [10, 80] : [3, 30],
  }
}

/** Clamp one stored dimension into the project's range. Not a number falls back to the typical size. */
export function clampDimension(type: ProjectType, dim: "length" | "width", value: number): number {
  const row = typicalSizeRow(type)
  const [min, max] = sizeBounds(type)[dim]
  const fallback = dim === "length" ? row.length : row.width
  const base = Number.isFinite(value) && value > 0 ? value : fallback
  return round2(Math.min(max, Math.max(min, base)))
}

/** What the control shows for a stored dimension. */
export function displayValue(field: SizeField, stored: number): number {
  const shown = stored / field.scale
  return field.unit === "windows" ? Math.max(1, Math.round(shown)) : Math.round(shown * 10) / 10
}

/** The stored dimension for a value typed or stepped on the control, clamped to the control's range. */
export function storedValue(field: SizeField, shown: number): number {
  const clamped = Math.min(field.max, Math.max(field.min, Number.isFinite(shown) ? shown : field.min))
  const whole = field.unit === "windows" ? Math.round(clamped) : Math.round(clamped * 10) / 10
  return round2(whole * field.scale)
}

export function regionLabel(regionId: string): string {
  return regions.find((region) => region.id === regionId)?.label ?? regionId
}

/** Cities already used on published samples, each tied to that sample's region. */
export function planningPlaces(): PlanningPlace[] {
  const seen = new Set<string>()
  const cities: PlanningPlace[] = []
  for (const sample of samples) {
    // One entry per city: the same city can appear on samples from two regions (CLEANUP item 5).
    const key = `${sample.city}|${sample.state}`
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
  variant?: string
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
    variant: options.variant,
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
  variant?: string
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
  if (options.variant) params.set("variant", options.variant)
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

/** Build a workspace input from query params. Null unless type, length, and width are present and above zero. Sizes outside the project's range are clamped. */
export function inputFromSearchParams(
  params: Record<string, string | string[] | undefined>,
): EstimateInput | null {
  const type = param(params.type)
  if (!isProjectType(type)) return null
  const lengthFt = paramNumber(params.length)
  const widthFt = paramNumber(params.width)
  if (lengthFt == null || widthFt == null || lengthFt <= 0 || widthFt <= 0) return null
  const heightValue = paramNumber(params.height)
  const tierValue = param(params.tier)
  const regionValue = param(params.region)
  const region = regions.find((item) => item.id === regionValue)
  const variantValue = param(params.variant)
  const variants = projectMeta(type).variants ?? []
  const variant = variants.some((item) => item.id === variantValue) ? variantValue : undefined
  return createInput(type, {
    useSketch: param(params.sketch) === "1",
    lengthFt: clampDimension(type, "length", lengthFt),
    widthFt: clampDimension(type, "width", widthFt),
    heightFt: heightValue != null && heightValue >= 0 ? Math.min(MAX_HEIGHT_FT, heightValue) : undefined,
    tier: isTier(tierValue) ? tierValue : undefined,
    regionId: region?.id,
    city: param(params.city).slice(0, 60),
    state: param(params.state).slice(0, 30),
    zip: param(params.zip).replace(/[^\d-]/g, "").slice(0, 10),
    variant,
    floorMaterial: basementFloorFromParams(type, params),
    fixtureSet: bathroomFixtureFromParams(type, params),
  })
}

/** Valid basement `floor` query value, or undefined so createInput keeps the current default. */
function basementFloorFromParams(
  type: ProjectType,
  params: Record<string, string | string[] | undefined>,
): FloorMaterial | undefined {
  if (type !== "basement") return undefined
  const value = param(params.floor)
  return isFloorMaterial(value) ? value : undefined
}

/** Valid bathroom `fixture` query value, or undefined so createInput keeps the current default. */
function bathroomFixtureFromParams(
  type: ProjectType,
  params: Record<string, string | string[] | undefined>,
): FixtureSet | undefined {
  if (type !== "bathroom") return undefined
  const value = param(params.fixture)
  return isFixtureSet(value) ? value : undefined
}

/**
 * Workspace start input from the URL. Size prefill wins. A basement link with a
 * valid `floor` and no size still opens that floor; otherwise the loader keeps
 * today's type-only default, including engineered wood for mid-range basements.
 */
export function workspacePrefillFromSearchParams(
  params: Record<string, string | string[] | undefined>,
): EstimateInput | null {
  const sized = inputFromSearchParams(params)
  if (sized) return sized
  const type = param(params.type)
  if (type !== "basement") return null
  const floorMaterial = basementFloorFromParams(type, params)
  if (!floorMaterial) return null
  return createInput("basement", { floorMaterial })
}

export function placeMultiplier(placeId: string): number {
  return regionById(placeById(placeId).regionId).multiplier
}
