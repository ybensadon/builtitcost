import type { Tier } from "@/data/prices"

export type { Tier }

export const PROJECT_TYPES = [
  "kitchen",
  "bathroom",
  "flooring",
  "painting",
  "drywall",
  "deck",
  "roofing",
  "basement",
  "fence",
  "concrete",
  "patio",
  "counters",
  "cabinets",
  "backsplash",
  "vanity",
  "decking",
  "gutters",
  "siding",
  "windows",
  "driveway",
  "retaining",
  "shed",
  "closet",
  "laundry",
  "office",
  "addition",
] as const

export type ProjectType = (typeof PROJECT_TYPES)[number]

export type FloorMaterial = "lvp" | "laminate" | "engineered" | "tile" | "carpet"

export type FixtureSet = "alcove-tub" | "tub-shower" | "walk-in-shower"

export type FloorFinish =
  | "oak"
  | "walnut"
  | "gray-tile"
  | "white-tile"
  | "carpet"
  | "lvp"
  | "concrete"

export type WallFinish =
  | "warm-white"
  | "greige"
  | "sage"
  | "clay"
  | "navy"
  | "soft-black"

export type CabinetFinish = "white" | "gray" | "navy" | "oak" | "none"

export type CounterFinish = "white-quartz" | "butcher" | "dark"

export type RoofFinish = "charcoal" | "black" | "weathered" | "terracotta"

export interface Finishes {
  floor: FloorFinish
  wall: WallFinish
  cabinet: CabinetFinish
  counter: CounterFinish
  roof: RoofFinish
}

export interface SketchRoom {
  id: string
  name: string
  x: number
  y: number
  length: number
  width: number
}

export type WallSide = "n" | "e" | "s" | "w"

export interface SketchOpening {
  id: string
  roomId: string
  wall: WallSide
  kind: "door" | "window"
  /** Feet from the start of the wall (west end on north/south, north end on east/west). */
  offsetFt: number
  widthFt: number
}

export interface SketchModel {
  rooms: SketchRoom[]
  openings: SketchOpening[]
}

export interface LineEdit {
  removed?: boolean
  /** Order quantity in the line's unit, after waste. Packaging still rounds up. */
  orderQuantity?: number
  materialId?: string
  tier?: Tier
  /** Final unit price. Regional multiplier is not applied again. */
  unitPrice?: number
  name?: string
}

export interface CustomLine {
  id: string
  name: string
  category: string
  unit: string
  quantity: number
  unitPrice: number
}

export interface EstimateInput {
  projectType: ProjectType
  tier: Tier
  lengthFt: number
  widthFt: number
  heightFt: number
  useSketch: boolean
  sketch: SketchModel
  regionId: string
  zip: string
  city: string
  state: string
  includeIsland: boolean
  cabinetRunFt: number | null
  fixtureSet: FixtureSet
  floorMaterial: FloorMaterial
  coats: number
  includeCeiling: boolean
  includeTrim: boolean
  includeRailing: boolean
  pitchRise: number
  tearOff: boolean
  includeEgress: boolean
  /** Recipe switch for everyday variants: cedar vs pressure-treated, laminate vs quartz, and so on. */
  variant: string
  edits: Record<string, LineEdit>
  customLines: CustomLine[]
  finishes: Finishes
  checkedSteps: string[]
  /** Public pages omit photos unless this is true. */
  sharePhotos: boolean
  photoIds: string[]
}

export interface RoomMeasure {
  id: string
  name: string
  x: number
  y: number
  length: number
  width: number
  area: number
  perimeter: number
}

export interface Measured {
  source: "dimensions" | "sketch"
  floorArea: number
  /** Unique wall centerline, counting a shared wall once. Used for framing. */
  wallLength: number
  /** Finish faces. A shared wall counts twice. Used for drywall and paint. */
  faceLength: number
  grossWallArea: number
  openingArea: number
  netWallArea: number
  roomCount: number
  rooms: RoomMeasure[]
  primary: RoomMeasure
}

export interface LineAlternative {
  key: string
  materialId: string
  tier: Tier
  name: string
  unit: string
  unitPrice: number
  waste: number
  packageCoverage: number | null
  packageLabel: string | null
}

export interface EstimateLine {
  id: string
  category: string
  name: string
  materialId: string
  tier: Tier
  unit: string
  netQuantity: number
  wasteFactor: number
  orderQuantity: number
  packageLabel: string | null
  packageCoverage: number | null
  packages: number | null
  /** Quantity actually billed, after full-package round-up. */
  billedQuantity: number
  unitPrice: number
  lineTotal: number
  notes: string
  alternatives: LineAlternative[]
  source: "recipe" | "custom"
}

export interface CategoryTotal {
  name: string
  total: number
}

export interface ComputedEstimate {
  measured: Measured
  lines: EstimateLine[]
  materialTotal: number
  laborLow: number
  laborHigh: number
  laborBasis: string
  laborQuantity: number
  /** Set when labor comes from a cited published band rather than the planning LABOR table. */
  laborSource: {
    publisher: string
    title: string
    url: string
    published: string
    quote: string
    label: string
  } | null
  regionId: string
  regionLabel: string
  multiplier: number
  floorArea: number
  categories: CategoryTotal[]
  indexable: boolean
  noindexReason: string
}

export interface FaqItem {
  question: string
  answer: string
}

export interface PublishedEstimate {
  slug: string
  shortId: string
  projectType: ProjectType
  tier: Tier
  title: string
  metaDescription: string
  narrative: string
  city: string
  state: string
  locationSlug: string
  regionId: string
  regionLabel: string
  zip: string
  floorArea: number
  materialTotal: number
  laborLow: number
  laborHigh: number
  laborBasis: string
  multiplier: number
  indexable: boolean
  noindexReason: string
  /** "library" for generated library pages, "visitor" for anything published from the workspace. */
  source: "library" | "visitor"
  visibility: "public" | "private"
  unpublishedAt: string | null
  input: EstimateInput
  lines: EstimateLine[]
  faq: FaqItem[]
  createdAt: string
  updatedAt: string
}
