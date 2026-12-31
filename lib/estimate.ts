import { laborOverride, laborSourceLabel } from "@/data/labor-sources"
import { defaultVariant, projectMeta } from "@/data/projects"
import {
  PAINT_COVERAGE_SQFT,
  PRIMER_COVERAGE_SQFT,
  getMaterial,
  type Tier,
} from "@/data/prices"
import {
  deckSection,
  measureBox,
  measureSketchModel,
  pitchFactor,
  roofSection,
  starterSketch,
} from "@/lib/geometry"
import { diyRecipe, drywallPatchRecipe, isDiyType } from "@/lib/diy-recipes"
import { money } from "@/lib/format"
import {
  backsplashSquareFeet,
  cabinetRunFt,
  counterSquareFeet,
  fenceHeightFt,
  gutterLinearFeet,
  primaryPerimeter,
  variantOf,
  windowUnits,
} from "@/lib/job-metrics"
import { regionById } from "@/lib/regions"
import type {
  CategoryTotal,
  ComputedEstimate,
  CustomLine,
  EstimateInput,
  EstimateLine,
  Finishes,
  FloorMaterial,
  LineAlternative,
  LineEdit,
  Measured,
  ProjectType,
} from "@/lib/types"

export const TIERS: Tier[] = ["budget", "midrange", "premium"]

const FLOOR_IDS: Record<FloorMaterial, string> = {
  lvp: "floor-lvp",
  laminate: "floor-laminate",
  engineered: "floor-engineered",
  tile: "floor-tile",
  carpet: "floor-carpet",
}

const FLOOR_SWAPS = Object.values(FLOOR_IDS)

const FLAT_TYPES = new Set<ProjectType>([
  "deck",
  "roofing",
  "fence",
  "concrete",
  "patio",
  "decking",
  "gutters",
  "driveway",
  "retaining",
  "siding",
])

interface RawSpec {
  id: string
  category: string
  materialId: string
  swaps?: string[]
  net: number
  waste?: number
  note: string
  tier?: Tier
}

const LABOR: Record<ProjectType, Record<Tier, { low: number; high: number; basis: string }>> = {
  kitchen: {
    budget: { low: 75, high: 115, basis: "sq ft of floor" },
    midrange: { low: 125, high: 185, basis: "sq ft of floor" },
    premium: { low: 210, high: 330, basis: "sq ft of floor" },
  },
  bathroom: {
    budget: { low: 85, high: 140, basis: "sq ft of floor" },
    midrange: { low: 160, high: 260, basis: "sq ft of floor" },
    premium: { low: 280, high: 460, basis: "sq ft of floor" },
  },
  flooring: {
    budget: { low: 2.5, high: 4, basis: "sq ft of floor" },
    midrange: { low: 4, high: 7, basis: "sq ft of floor" },
    premium: { low: 7, high: 12, basis: "sq ft of floor" },
  },
  painting: {
    budget: { low: 1.6, high: 2.6, basis: "sq ft of painted surface" },
    midrange: { low: 2.6, high: 4.2, basis: "sq ft of painted surface" },
    premium: { low: 4, high: 6.5, basis: "sq ft of painted surface" },
  },
  drywall: {
    budget: { low: 1.8, high: 3, basis: "sq ft of board" },
    midrange: { low: 2.6, high: 4.2, basis: "sq ft of board" },
    premium: { low: 3.6, high: 5.5, basis: "sq ft of board" },
  },
  deck: {
    budget: { low: 16, high: 26, basis: "sq ft of deck" },
    midrange: { low: 26, high: 42, basis: "sq ft of deck" },
    premium: { low: 38, high: 58, basis: "sq ft of deck" },
  },
  roofing: {
    budget: { low: 180, high: 280, basis: "roofing square (100 sq ft of roof surface)" },
    midrange: { low: 280, high: 420, basis: "roofing square (100 sq ft of roof surface)" },
    premium: { low: 400, high: 620, basis: "roofing square (100 sq ft of roof surface)" },
  },
  basement: {
    budget: { low: 22, high: 36, basis: "sq ft of floor" },
    midrange: { low: 36, high: 58, basis: "sq ft of floor" },
    premium: { low: 52, high: 82, basis: "sq ft of floor" },
  },
  fence: {
    budget: { low: 12, high: 20, basis: "lin ft of fence" },
    midrange: { low: 15, high: 22, basis: "lin ft of fence" },
    premium: { low: 28, high: 48, basis: "lin ft of fence" },
  },
  concrete: {
    budget: { low: 4, high: 7, basis: "sq ft of slab" },
    midrange: { low: 6, high: 11, basis: "sq ft of slab" },
    premium: { low: 9, high: 15, basis: "sq ft of slab" },
  },
  patio: {
    budget: { low: 6, high: 10, basis: "sq ft of patio" },
    midrange: { low: 9, high: 16, basis: "sq ft of patio" },
    premium: { low: 14, high: 24, basis: "sq ft of patio" },
  },
  counters: {
    budget: { low: 8, high: 16, basis: "sq ft of counter" },
    midrange: { low: 18, high: 32, basis: "sq ft of counter" },
    premium: { low: 30, high: 50, basis: "sq ft of counter" },
  },
  cabinets: {
    budget: { low: 25, high: 45, basis: "door or drawer front" },
    midrange: { low: 40, high: 70, basis: "door or drawer front" },
    premium: { low: 65, high: 110, basis: "door or drawer front" },
  },
  backsplash: {
    budget: { low: 8, high: 14, basis: "sq ft of tile" },
    midrange: { low: 14, high: 24, basis: "sq ft of tile" },
    premium: { low: 22, high: 38, basis: "sq ft of tile" },
  },
  vanity: {
    budget: { low: 250, high: 450, basis: "vanity" },
    midrange: { low: 400, high: 700, basis: "vanity" },
    premium: { low: 650, high: 1100, basis: "vanity" },
  },
  decking: {
    budget: { low: 3, high: 6, basis: "sq ft of deck" },
    midrange: { low: 6, high: 11, basis: "sq ft of deck" },
    premium: { low: 10, high: 16, basis: "sq ft of deck" },
  },
  gutters: {
    budget: { low: 4, high: 7, basis: "lin ft of gutter" },
    midrange: { low: 6, high: 10, basis: "lin ft of gutter" },
    premium: { low: 9, high: 15, basis: "lin ft of gutter" },
  },
  siding: {
    budget: { low: 2.5, high: 4.5, basis: "sq ft of siding" },
    midrange: { low: 4, high: 7, basis: "sq ft of siding" },
    premium: { low: 6, high: 11, basis: "sq ft of siding" },
  },
  windows: {
    budget: { low: 150, high: 280, basis: "window or door unit" },
    midrange: { low: 250, high: 450, basis: "window or door unit" },
    premium: { low: 400, high: 700, basis: "window or door unit" },
  },
  driveway: {
    budget: { low: 3, high: 6, basis: "sq ft of driveway" },
    midrange: { low: 5, high: 9, basis: "sq ft of driveway" },
    premium: { low: 8, high: 14, basis: "sq ft of driveway" },
  },
  retaining: {
    budget: { low: 12, high: 20, basis: "sq ft of wall face" },
    midrange: { low: 18, high: 30, basis: "sq ft of wall face" },
    premium: { low: 28, high: 45, basis: "sq ft of wall face" },
  },
  shed: {
    budget: { low: 12, high: 22, basis: "sq ft of floor" },
    midrange: { low: 20, high: 36, basis: "sq ft of floor" },
    premium: { low: 32, high: 55, basis: "sq ft of floor" },
  },
  closet: {
    budget: { low: 18, high: 35, basis: "lin ft of closet" },
    midrange: { low: 35, high: 60, basis: "lin ft of closet" },
    premium: { low: 55, high: 95, basis: "lin ft of closet" },
  },
  laundry: {
    budget: { low: 12, high: 22, basis: "sq ft of floor" },
    midrange: { low: 22, high: 40, basis: "sq ft of floor" },
    premium: { low: 35, high: 60, basis: "sq ft of floor" },
  },
  office: {
    budget: { low: 6, high: 12, basis: "sq ft of floor" },
    midrange: { low: 10, high: 18, basis: "sq ft of floor" },
    premium: { low: 16, high: 28, basis: "sq ft of floor" },
  },
  addition: {
    budget: { low: 70, high: 120, basis: "sq ft of floor" },
    midrange: { low: 110, high: 180, basis: "sq ft of floor" },
    premium: { low: 160, high: 260, basis: "sq ft of floor" },
  },
}

export function defaultFloorMaterial(type: ProjectType, tier: Tier): FloorMaterial {
  if (type === "bathroom") return "tile"
  if (type === "kitchen") return tier === "budget" ? "lvp" : tier === "premium" ? "tile" : "engineered"
  if (tier === "budget") return "lvp"
  return "engineered"
}

export function defaultFinishes(
  type: ProjectType,
  tier: Tier,
  floorMaterial: FloorMaterial,
): Finishes {
  const floor =
    type === "concrete" || type === "driveway"
      ? "concrete"
      : type === "patio"
        ? "gray-tile"
        : floorMaterial === "tile"
          ? "gray-tile"
          : floorMaterial === "carpet"
            ? "carpet"
            : floorMaterial === "lvp" || floorMaterial === "laminate"
              ? "lvp"
              : tier === "premium"
                ? "walnut"
                : "oak"
  return {
    floor,
    wall: type === "basement" ? "greige" : tier === "premium" && type === "kitchen" ? "clay" : "warm-white",
    cabinet: type === "bathroom" || type === "kitchen" ? (tier === "premium" ? "navy" : "white") : "none",
    counter: tier === "premium" ? "dark" : tier === "budget" ? "butcher" : "white-quartz",
    roof: type === "siding" && tier === "premium" ? "weathered" : "charcoal",
  }
}

export function createInput(
  projectType: ProjectType,
  overrides: Partial<EstimateInput> = {},
): EstimateInput {
  const presets: Record<ProjectType, { lengthFt: number; widthFt: number; heightFt: number }> = {
    kitchen: { lengthFt: 12, widthFt: 14, heightFt: 8 },
    bathroom: { lengthFt: 8, widthFt: 5, heightFt: 8 },
    flooring: { lengthFt: 16, widthFt: 18, heightFt: 8 },
    painting: { lengthFt: 12, widthFt: 15, heightFt: 8 },
    drywall: { lengthFt: 12, widthFt: 14, heightFt: 8 },
    deck: { lengthFt: 16, widthFt: 12, heightFt: 3 },
    roofing: { lengthFt: 40, widthFt: 28, heightFt: 8 },
    basement: { lengthFt: 24, widthFt: 18, heightFt: 8 },
    fence: { lengthFt: 80, widthFt: 6, heightFt: 6 },
    concrete: { lengthFt: 10, widthFt: 10, heightFt: 0.33 },
    patio: { lengthFt: 12, widthFt: 16, heightFt: 0 },
    counters: { lengthFt: 12, widthFt: 14, heightFt: 8 },
    cabinets: { lengthFt: 12, widthFt: 14, heightFt: 8 },
    backsplash: { lengthFt: 12, widthFt: 14, heightFt: 8 },
    vanity: { lengthFt: 8, widthFt: 5, heightFt: 8 },
    decking: { lengthFt: 16, widthFt: 12, heightFt: 3 },
    gutters: { lengthFt: 40, widthFt: 28, heightFt: 10 },
    siding: { lengthFt: 40, widthFt: 28, heightFt: 9 },
    windows: { lengthFt: 16, widthFt: 8, heightFt: 8 },
    driveway: { lengthFt: 40, widthFt: 12, heightFt: 0.33 },
    retaining: { lengthFt: 32, widthFt: 3, heightFt: 3 },
    shed: { lengthFt: 8, widthFt: 12, heightFt: 8 },
    closet: { lengthFt: 8, widthFt: 4, heightFt: 8 },
    laundry: { lengthFt: 8, widthFt: 9, heightFt: 8 },
    office: { lengthFt: 11, widthFt: 12, heightFt: 8 },
    addition: { lengthFt: 12, widthFt: 16, heightFt: 8 },
  }
  const preset = presets[projectType]
  const lengthFt = overrides.lengthFt ?? preset.lengthFt
  const widthFt = overrides.widthFt ?? preset.widthFt
  const heightFt = overrides.heightFt ?? preset.heightFt
  const tier = overrides.tier ?? "midrange"
  const floorMaterial = overrides.floorMaterial ?? defaultFloorMaterial(projectType, tier)
  const variant = overrides.variant ?? defaultVariant(projectType)
  const defined = Object.fromEntries(
    Object.entries(overrides).filter(([, value]) => value !== undefined),
  ) as Partial<EstimateInput>
  const base: EstimateInput = {
    projectType,
    tier,
    lengthFt,
    widthFt,
    heightFt,
    useSketch: true,
    sketch: starterSketch(projectType, lengthFt, widthFt, projectMeta(projectType).name),
    regionId: "national",
    zip: "",
    city: "",
    state: "",
    includeIsland: projectType === "kitchen" && lengthFt * widthFt >= 140,
    cabinetRunFt: null,
    fixtureSet: "tub-shower",
    floorMaterial,
    coats: 2,
    includeCeiling: !FLAT_TYPES.has(projectType),
    includeTrim: true,
    includeRailing: true,
    pitchRise: 6,
    tearOff: true,
    includeEgress: false,
    variant,
    edits: {},
    customLines: [],
    finishes: defaultFinishes(projectType, tier, floorMaterial),
    checkedSteps: [],
    sharePhotos: false,
    photoIds: [],
  }
  return {
    ...base,
    ...defined,
    projectType,
    lengthFt,
    widthFt,
    heightFt,
    tier,
    floorMaterial: overrides.floorMaterial ?? floorMaterial,
    variant: overrides.variant ?? variant,
    sketch: overrides.sketch ?? base.sketch,
    edits: overrides.edits ?? {},
    customLines: overrides.customLines ?? [],
    finishes: overrides.finishes ?? base.finishes,
    checkedSteps: overrides.checkedSteps ?? [],
    sharePhotos: overrides.sharePhotos ?? false,
    photoIds: overrides.photoIds ?? [],
  }
}

export function measureInput(input: EstimateInput): Measured {
  if (input.useSketch && input.sketch.rooms.length > 0) {
    return measureSketchModel(input.sketch, input.heightFt, input.projectType)
  }
  return measureBox(input.lengthFt, input.widthFt, input.heightFt, input.projectType)
}

export function computeEstimate(input: EstimateInput): ComputedEstimate {
  const measured = measureInput(input)
  const region = regionById(input.regionId)
  const specs = buildSpecs(input, measured).filter((item) => positive(item.net) > 0)
  const lines = specs
    .map((item) => materialize(item, input, region.multiplier))
    .filter((line): line is EstimateLine => line !== null)
  for (const custom of input.customLines) {
    const line = materializeCustom(custom)
    if (line) lines.push(line)
  }
  const materialTotal = money(lines.reduce((sum, line) => sum + line.lineTotal, 0))
  const labor = laborFor(input, measured, region.multiplier)
  return {
    measured,
    lines,
    materialTotal,
    laborLow: labor.low,
    laborHigh: labor.high,
    laborBasis: labor.basis,
    laborQuantity: labor.quantity,
    laborSource: labor.source,
    regionId: region.id,
    regionLabel: region.label,
    multiplier: region.multiplier,
    floorArea: round2(measured.floorArea),
    categories: categoryTotals(lines),
    ...indexability(measured.floorArea, lines, materialTotal),
  }
}

export function indexability(
  floorArea: number,
  lines: EstimateLine[],
  materialTotal: number,
): { indexable: boolean; noindexReason: string } {
  const priced = lines.filter((line) => line.lineTotal > 0)
  if (floorArea < 20) {
    return { indexable: false, noindexReason: "Floor area is under 20 square feet." }
  }
  if (priced.length < 3) {
    return { indexable: false, noindexReason: "Fewer than three priced material lines." }
  }
  if (materialTotal < 250) {
    return { indexable: false, noindexReason: "Material total is under $250." }
  }
  return { indexable: true, noindexReason: "" }
}

function laborFor(input: EstimateInput, measured: Measured, multiplier: number) {
  const cited = laborOverride(input.projectType)
  const rates = cited ?? LABOR[input.projectType][input.tier]
  const quantity = laborQuantity(input, measured)
  return {
    low: money(rates.low * quantity * multiplier),
    high: money(rates.high * quantity * multiplier),
    basis: cited ? `${cited.basis}. ${laborSourceLabel(cited)}` : rates.basis,
    quantity: round2(quantity),
    source: cited
      ? {
          publisher: cited.publisher,
          title: cited.title,
          url: cited.url,
          published: cited.published,
          quote: cited.quote,
          label: laborSourceLabel(cited),
        }
      : null,
  }
}

function categoryTotals(lines: EstimateLine[]): CategoryTotal[] {
  const map = new Map<string, number>()
  for (const line of lines) map.set(line.category, (map.get(line.category) ?? 0) + line.lineTotal)
  return [...map.entries()].map(([name, total]) => ({ name, total: money(total) }))
}

function materialize(specItem: RawSpec, input: EstimateInput, multiplier: number): EstimateLine | null {
  const edit: LineEdit = input.edits[specItem.id] ?? {}
  if (edit.removed) return null
  const materialId = edit.materialId || specItem.materialId
  const tier = edit.tier || specItem.tier || input.tier
  const material = getMaterial(materialId)
  const waste = specItem.waste ?? material.waste
  const net = positive(specItem.net)
  const order = edit.orderQuantity != null ? positive(edit.orderQuantity) : net * (1 + waste)
  const unitPrice =
    edit.unitPrice != null ? money(edit.unitPrice) : money(material.prices[tier] * multiplier)
  const purchased = purchase(order, material.packageCoverage)
  return {
    id: specItem.id,
    category: specItem.category,
    name: edit.name?.trim() || material.names[tier],
    materialId,
    tier,
    unit: material.unit,
    netQuantity: round2(net),
    wasteFactor: waste,
    orderQuantity: round2(order),
    packageLabel: material.packageLabel ?? null,
    packageCoverage: material.packageCoverage ?? null,
    packages: purchased.packages,
    billedQuantity: round2(purchased.billed),
    unitPrice,
    lineTotal: money(purchased.billed * unitPrice),
    notes: edit.orderQuantity != null ? `${specItem.note} Order quantity was edited.` : specItem.note,
    alternatives: lineAlternatives(specItem, materialId, multiplier),
    source: "recipe",
  }
}

function materializeCustom(custom: CustomLine): EstimateLine | null {
  const quantity = positive(custom.quantity)
  const unitPrice = money(custom.unitPrice)
  if (!custom.name.trim() || quantity <= 0) return null
  return {
    id: custom.id,
    category: custom.category.trim() || "Custom",
    name: custom.name.trim(),
    materialId: "custom",
    tier: "midrange",
    unit: custom.unit.trim() || "each",
    netQuantity: round2(quantity),
    wasteFactor: 0,
    orderQuantity: round2(quantity),
    packageLabel: null,
    packageCoverage: null,
    packages: null,
    billedQuantity: round2(quantity),
    unitPrice,
    lineTotal: money(quantity * unitPrice),
    notes: "Added by hand. Waste is not applied.",
    alternatives: [],
    source: "custom",
  }
}

function lineAlternatives(specItem: RawSpec, activeId: string, multiplier: number): LineAlternative[] {
  const ids = [...new Set([specItem.materialId, activeId, ...(specItem.swaps ?? [])])]
  const list: LineAlternative[] = []
  for (const materialId of ids) {
    const material = getMaterial(materialId)
    for (const tier of TIERS) {
      list.push({
        key: `${materialId}@${tier}`,
        materialId,
        tier,
        name: material.names[tier],
        unit: material.unit,
        unitPrice: money(material.prices[tier] * multiplier),
        waste: material.waste,
        packageCoverage: material.packageCoverage ?? null,
        packageLabel: material.packageLabel ?? null,
      })
    }
  }
  return list
}

function purchase(order: number, coverage: number | undefined): { packages: number | null; billed: number } {
  if (order <= 0) return { packages: coverage ? 0 : null, billed: 0 }
  if (!coverage || coverage <= 0) return { packages: null, billed: order }
  const packages = Math.ceil(order / coverage - 1e-9)
  return { packages, billed: packages * coverage }
}

function rectangles(input: EstimateInput, measured: Measured) {
  if (input.useSketch && measured.source === "sketch" && measured.rooms.length > 0) {
    return measured.rooms.map((room) => ({ length: room.length, width: room.width }))
  }
  return [{ length: Math.max(0, input.lengthFt), width: Math.max(0, input.widthFt) }]
}

function laborQuantity(input: EstimateInput, measured: Measured): number {
  const perimeter = measured.primary?.perimeter || primaryPerimeter(input.lengthFt, input.widthFt)
  switch (input.projectType) {
    case "painting":
      return measured.netWallArea + (input.includeCeiling ? measured.floorArea : 0)
    case "drywall":
      if (variantOf(input) === "patch") {
        const wall = Math.max(input.lengthFt, measured.primary.length) * Math.max(input.heightFt, 8)
        return wall + (input.includeCeiling ? measured.floorArea : 0)
      }
      return measured.netWallArea + (input.includeCeiling ? measured.floorArea : 0)
    case "roofing":
      return (
        rectangles(input, measured).reduce(
          (sum, rect) => sum + roofSection(rect.length, rect.width, input.pitchRise).area,
          0,
        ) / 100
      )
    case "fence":
      return input.lengthFt
    case "gutters":
      return gutterLinearFeet(input)
    case "retaining":
      return input.lengthFt * fenceHeightFt(input)
    case "counters":
      return counterSquareFeet(input, perimeter)
    case "backsplash":
      return backsplashSquareFeet(input, perimeter)
    case "cabinets": {
      const run = cabinetRunFt(input, perimeter)
      const wall = roundHalf(run * 0.72)
      return Math.max(2, Math.round(run * 0.65 + wall * 0.7)) + Math.max(1, Math.round(run * 0.4))
    }
    case "vanity":
      return variantOf(input) === "double" ? 2 : 1
    case "windows":
      return windowUnits(input)
    case "closet":
      return input.lengthFt
    case "siding": {
      const height = input.heightFt >= 7 ? input.heightFt : 8
      const openings = 21 + 15 * Math.max(1, Math.round(perimeter / 18))
      return Math.max(0, perimeter * height - openings)
    }
    default:
      return measured.floorArea
  }
}

function buildSpecs(input: EstimateInput, measured: Measured): RawSpec[] {
  if (isDiyType(input.projectType)) return diyRecipe(input, measured)
  switch (input.projectType) {
    case "kitchen":
      return kitchenSpecs(input, measured)
    case "bathroom":
      return bathroomSpecs(input, measured)
    case "flooring":
      return flooringProject(input, measured)
    case "painting":
      return paintSpecs(input, measured, true)
    case "drywall":
      return drywallSpecs(input, measured)
    case "deck":
      return deckSpecs(input, measured)
    case "roofing":
      return roofSpecs(input, measured)
    case "basement":
      return basementSpecs(input, measured)
    default:
      return diyRecipe(input, measured)
  }
}

/** Base cabinet run for the kitchen materials list: a typed run, or 42% of the primary-room perimeter, 6 to 36 ft. */
export function kitchenCabinetRunFt(input: EstimateInput, measured: Measured): number {
  return input.cabinetRunFt && input.cabinetRunFt > 0
    ? input.cabinetRunFt
    : Math.min(36, Math.max(6, roundHalf(measured.primary.perimeter * 0.42)))
}

function kitchenSpecs(input: EstimateInput, measured: Measured): RawSpec[] {
  const primary = measured.primary
  const run = kitchenCabinetRunFt(input, measured)
  const wallCab = roundHalf(run * 0.72)
  const counter = run * 2.1 + (input.includeIsland ? 18 : 0)
  const splash = run * 1.5
  return [
    spec(
      "cabinet-base",
      "Cabinets",
      "cabinet-base",
      run,
      `${num(run)} lin ft of base cabinets, about 42% of the ${num(primary.perimeter)} lin ft primary-room perimeter.`,
    ),
    spec("cabinet-wall", "Cabinets", "cabinet-wall", wallCab, "Wall cabinets on about 72% of the base run."),
    spec(
      "cabinet-hardware",
      "Cabinets",
      "cabinet-hardware",
      Math.round((run + wallCab) * 1.1),
      "About 1.1 pulls per linear foot of base and wall cabinet.",
    ),
    spec(
      "countertop",
      "Counters",
      "countertop",
      counter,
      `About 25 inches of depth along the base run${input.includeIsland ? ", plus 18 sq ft for an island" : ""}.`,
    ),
    spec("backsplash", "Backsplash", "backsplash-tile", splash, "18-inch-tall backsplash along the base run, before waste."),
    spec("backsplash-thinset", "Backsplash", "thinset", splash / 50, "One 50 lb bag covers about 50 sq ft of backsplash."),
    spec("backsplash-grout", "Backsplash", "grout", splash / 100, "One bag covers about 100 sq ft of backsplash."),
    ...flooringSpecs("kitchen-floor", measured.floorArea, input.floorMaterial, "Floor"),
    spec("sink", "Fixtures", "sink-kitchen", 1, "One kitchen sink."),
    spec("faucet", "Fixtures", "faucet-kitchen", 1, "One kitchen faucet."),
    spec("supply", "Fixtures", "supply-kit", 1, "Supplies and a trap for the sink."),
    ...paintSpecs(input, measured, false),
  ]
}

function bathroomSpecs(input: EstimateInput, measured: Measured): RawSpec[] {
  const wet =
    input.fixtureSet === "alcove-tub"
      ? 58
      : input.fixtureSet === "tub-shower"
        ? 78
        : Math.max(72, measured.floorArea * 0.5)
  const showerFloor = input.fixtureSet === "walk-in-shower" ? Math.max(15, measured.floorArea * 0.35) : 12
  const fixtureLabel =
    input.fixtureSet === "alcove-tub"
      ? "an alcove tub surround"
      : input.fixtureSet === "tub-shower"
        ? "a tub and shower surround"
        : "a walk-in shower"
  const dryPaint = Math.max(0, measured.netWallArea - wet)
  return [
    spec(
      "bath-floor",
      "Tile",
      FLOOR_IDS[input.floorMaterial],
      measured.floorArea,
      "Finished bathroom floor, before waste.",
      FLOOR_SWAPS.filter((id) => id !== FLOOR_IDS[input.floorMaterial]),
    ),
    spec(
      "bath-wall-tile",
      "Tile",
      "wall-tile",
      wet,
      `${num(wet)} sq ft of wet-wall tile for ${fixtureLabel}. Edit the quantity if your tile stops at a different height.`,
    ),
    spec("cement-board", "Backer", "cement-board", wet, "Cement board behind the wet wall. A 3×5 sheet covers 15 sq ft."),
    spec("membrane", "Backer", "membrane", wet + showerFloor, "Waterproofing on the wet walls plus the shower floor."),
    spec("thinset", "Tile", "thinset", (wet + measured.floorArea) / 40, "One 50 lb bag covers about 40 sq ft of tile."),
    spec("grout", "Tile", "grout", (wet + measured.floorArea) / 80, "One bag covers about 80 sq ft of tile."),
    spec("silicone", "Tile", "silicone", 2, "Changes of plane and the fixture joints."),
    spec("vanity", "Fixtures", "vanity", 1, "One vanity. The tier changes the typical width more than the count."),
    spec("vanity-top", "Fixtures", "vanity-top", 1, "One vanity top."),
    spec("bath-faucet", "Fixtures", "faucet-bath", 1, "One lavatory faucet."),
    spec("toilet", "Fixtures", "toilet", 1, "One toilet."),
    spec("shower", "Fixtures", "shower-trim", 1, "Valve, trim, and shower head."),
    spec("glass", "Fixtures", "shower-glass", 1, "Curtain or glass. Enclosure price moves more with size than this single unit does."),
    spec("mirror", "Fixtures", "mirror", 1, "One mirror."),
    spec("fan", "Fixtures", "exhaust-fan", 1, "One exhaust fan."),
    spec("accessories", "Fixtures", "bath-accessories", 1, "Towel bar and tissue holder."),
    spec(
      "bath-paint",
      "Paint",
      "interior-paint",
      gallons(dryPaint, input.coats, PAINT_COVERAGE_SQFT[input.tier]),
      `Paint for dry wall outside the tile, ${input.coats} coats.`,
    ),
    spec(
      "bath-base",
      "Trim",
      "baseboard",
      measured.rooms.reduce((sum, room) => sum + room.perimeter, 0),
      "Baseboard around the room. Stop it where tile runs to the floor.",
    ),
  ]
}

function flooringProject(input: EstimateInput, measured: Measured): RawSpec[] {
  const perimeter = measured.rooms.reduce((sum, room) => sum + room.perimeter, 0)
  return [
    ...flooringSpecs("floor", measured.floorArea, input.floorMaterial, "Field"),
    spec("transitions", "Trim", "transition", 2, "Two transitions. Add a line if the new floor meets several others."),
    spec(
      "fasteners",
      "Field",
      "floor-fasteners",
      Math.max(1, Math.ceil(measured.floorArea / 200)),
      "Nails, staples, or adhesive, about one box per 200 sq ft.",
    ),
    spec("baseboard", "Trim", "baseboard", perimeter, "Baseboard around the rooms being floored."),
    spec("shoe", "Trim", "shoe-mold", perimeter, "Shoe molding where the floor meets the base."),
  ]
}

function flooringSpecs(prefix: string, area: number, material: FloorMaterial, category: string): RawSpec[] {
  const materialId = FLOOR_IDS[material]
  const swaps = FLOOR_SWAPS.filter((id) => id !== materialId)
  const lines: RawSpec[] = [
    spec(prefix, category, materialId, area, `${num(area)} sq ft net, before this material's waste factor.`, swaps),
  ]
  if (material === "tile") {
    lines.push(spec(`${prefix}-thinset`, category, "thinset", area / 45, "Mortar under the floor tile, about 45 sq ft per bag."))
    lines.push(spec(`${prefix}-grout`, category, "grout", area / 90, "Grout for the floor tile, about 90 sq ft per bag."))
  } else if (material === "carpet") {
    lines.push(spec(`${prefix}-pad`, category, "carpet-pad", area, "Carpet cushion under the field."))
  } else {
    lines.push(spec(`${prefix}-underlayment`, category, "underlayment", area, "Underlayment under a floating floor."))
  }
  return lines
}

function paintSpecs(input: EstimateInput, measured: Measured, includeSupplies: boolean): RawSpec[] {
  const coverage = PAINT_COVERAGE_SQFT[input.tier]
  const coats = Math.min(4, Math.max(1, Math.round(input.coats || 2)))
  const perimeter = measured.rooms.reduce((sum, room) => sum + room.perimeter, 0)
  const lines: RawSpec[] = [
    spec(
      "paint-walls",
      "Paint",
      "interior-paint",
      gallons(measured.netWallArea, coats, coverage),
      `${num(measured.netWallArea)} sq ft of wall after openings, ${coats} coats, ${coverage} sq ft per gallon. Kitchens are painted before the cabinets go in.`,
    ),
  ]
  if (input.includeCeiling) {
    lines.push(
      spec(
        "paint-ceiling",
        "Paint",
        "ceiling-paint",
        gallons(measured.floorArea, coats, coverage),
        `${num(measured.floorArea)} sq ft of ceiling, ${coats} coats.`,
      ),
    )
  }
  lines.push(
    spec(
      "primer",
      "Paint",
      "primer",
      gallons(measured.netWallArea + (input.includeCeiling ? measured.floorArea : 0), 1, PRIMER_COVERAGE_SQFT),
      `One coat of primer at ${PRIMER_COVERAGE_SQFT} sq ft per gallon.`,
    ),
  )
  if (input.includeTrim) {
    lines.push(
      spec(
        "paint-trim",
        "Paint",
        "trim-paint",
        gallons(perimeter * 0.45, coats, coverage),
        "Trim face estimated at 0.45 sq ft per linear foot of room perimeter.",
      ),
    )
  }
  if (includeSupplies) {
    lines.push(
      spec("tape", "Supplies", "painters-tape", Math.max(1, perimeter / 40), "About one roll per 40 linear feet of room."),
      spec("caulk", "Supplies", "caulk", Math.max(1, perimeter / 25), "About one tube per 25 linear feet."),
      spec(
        "cloth",
        "Supplies",
        "drop-cloth",
        Math.max(1, Math.ceil(measured.floorArea / 150)),
        "One cloth per 150 sq ft of floor.",
      ),
      spec("rollers", "Supplies", "roller-kit", 1, "Brushes, rollers, and a tray."),
    )
  }
  return lines
}

function drywallSpecs(input: EstimateInput, measured: Measured): RawSpec[] {
  if (variantOf(input) === "patch") return drywallPatchRecipe(input, measured)
  const board = measured.netWallArea + (input.includeCeiling ? measured.floorArea : 0)
  const corners = measured.roomCount * 4 * Math.max(input.heightFt, 0)
  return [
    spec(
      "sheets",
      "Board",
      "drywall-sheet",
      board / 32,
      `${num(board)} sq ft of board. A 4×8 sheet covers 32 sq ft. Waste is 10%, then the count rounds up to whole sheets.`,
    ),
    spec("screws", "Finish", "drywall-screws", board / 250, "About 1 lb of screws per 250 sq ft of board."),
    spec("compound", "Finish", "joint-compound", board / 450, "A 4.5 gallon bucket covers about 450 sq ft."),
    spec("tape", "Finish", "drywall-tape", board / 500, "About one roll per 500 sq ft of board."),
    spec(
      "corners",
      "Finish",
      "corner-bead",
      corners / 8,
      `${measured.roomCount} room${measured.roomCount === 1 ? "" : "s"} with 4 corners each. Sticks are 8 ft.`,
    ),
    spec("pva", "Finish", "primer", gallons(board, 1, PRIMER_COVERAGE_SQFT), "PVA primer on the new board."),
  ]
}

function deckSpecs(input: EstimateInput, measured: Measured): RawSpec[] {
  const sections = rectangles(input, measured).map((rect) =>
    deckSection(rect.length, rect.width, Math.max(0, input.heightFt), input.includeRailing),
  )
  const sum = sections.reduce(
    (total, section) => ({
      area: total.area + section.area,
      joistLinFt: total.joistLinFt + section.joistLinFt,
      joistPieces: total.joistPieces + section.joistPieces,
      rimLinFt: total.rimLinFt + section.rimLinFt,
      beamLinFt: total.beamLinFt + section.beamLinFt,
      posts: total.posts + section.posts,
      postLinFt: total.postLinFt + section.postLinFt,
      bags: total.bags + section.bags,
      cuYd: total.cuYd + section.cuYd,
      railingLf: total.railingLf + section.railingLf,
      balusters: total.balusters + section.balusters,
      hangers: total.hangers + section.hangers,
      fastenerBoxes: total.fastenerBoxes + section.fastenerBoxes,
      joistStock: section.joistStock,
    }),
    {
      area: 0,
      joistLinFt: 0,
      joistPieces: 0,
      rimLinFt: 0,
      beamLinFt: 0,
      posts: 0,
      postLinFt: 0,
      bags: 0,
      cuYd: 0,
      railingLf: 0,
      balusters: 0,
      hangers: 0,
      fastenerBoxes: 0,
      joistStock: 0,
    },
  )
  const stockNote =
    sections.length === 1
      ? `${sum.joistPieces} joists at ${sum.joistStock} ft, 16 inches on center.`
      : "Joists are counted on each sketched rectangle at 16 inches on center."
  const lines: RawSpec[] = [
    spec(
      "decking",
      "Decking",
      "decking",
      sum.area,
      "Walking surface. A 12-ft 5/4×6 board covers 5.5 sq ft, and the price includes 10% waste.",
    ),
    spec("joists", "Framing", "framing-2x8", sum.joistLinFt, stockNote),
    spec("rim", "Framing", "framing-2x8", sum.rimLinFt, "Rim joists on both long sides, rounded up to stock lengths."),
    spec(
      "beam",
      "Framing",
      "framing-2x10",
      sum.beamLinFt,
      sections.some((section) => section.beamRows > 1)
        ? "Double 2×10 beam. Decks wider than 8 ft get two rows."
        : "One double 2×10 beam under the joists.",
    ),
    spec(
      "posts",
      "Framing",
      "post-4x4",
      sum.postLinFt,
      `${sum.posts} posts. Stock length includes about 3.5 ft in the ground. This is not an engineered layout.`,
    ),
    spec(
      "concrete",
      "Footings",
      "concrete-bag",
      sum.bags,
      `About ${round2(sum.cuYd)} cubic yards in 12-inch sonotubes. An 80 lb bag yields about 0.6 cubic feet.`,
    ),
    spec("hangers", "Hardware", "joist-hanger", sum.hangers, "Two hangers per joist."),
    spec("screws", "Hardware", "structural-screws", sum.fastenerBoxes, "One box per 50 sq ft for screws or hidden fasteners."),
  ]
  if (input.includeRailing) {
    lines.push(spec("railing", "Railing", "railing", sum.railingLf, "Three sides. The house side is left open."))
    lines.push(spec("balusters", "Railing", "baluster", sum.balusters, "Spaced about 5 inches on center along the railing."))
  }
  return lines
}

function roofSpecs(input: EstimateInput, measured: Measured): RawSpec[] {
  const rise = Math.min(18, Math.max(1, input.pitchRise || 6))
  const sections = rectangles(input, measured).map((rect) => roofSection(rect.length, rect.width, rise))
  const area = sections.reduce((sum, section) => sum + section.area, 0)
  const eave = sections.reduce((sum, section) => sum + section.eaveLf, 0)
  const drip = sections.reduce((sum, section) => sum + section.dripLf, 0)
  const ridge = sections.reduce((sum, section) => sum + section.ridgeLf, 0)
  const ice = sections.reduce((sum, section) => sum + section.iceArea, 0)
  const waste = sections[0]?.waste ?? 0.12
  const factor = pitchFactor(rise)
  const squares = (area * (1 + waste)) / 100
  const shared =
    measured.roomCount > 1
      ? " Each sketched rectangle is taken off as its own gable, so shared edges are not deducted."
      : ""
  return [
    spec(
      "shingles",
      "Shingles",
      "shingle-field",
      area,
      `Roof surface is the footprint times ${round2(factor)} for a ${rise}/12 pitch. Waste at this pitch is ${Math.round(waste * 100)}%. Three bundles cover one square (100 sq ft).${shared}`,
      undefined,
      waste,
    ),
    spec("underlayment", "Underlayment", "underlayment-roll", area, "One roll covers about 1,000 sq ft."),
    spec("ice", "Underlayment", "ice-water", ice, "Three feet up the slope along both eaves. A roll covers about 200 sq ft."),
    spec("drip", "Metals", "drip-edge", drip, "Eaves plus rakes, sold in 10 ft sticks."),
    spec("ridge", "Ridge", "ridge-cap", ridge, "Ridge runs the long way. A bundle covers about 25 linear feet."),
    spec("starter", "Shingles", "starter-strip", eave, "Starter along both eaves. A bundle covers about 100 linear feet."),
    spec("nails", "Fasteners", "roofing-nails", Math.max(1, Math.ceil(squares / 15 - 1e-9)), "About one box per 15 squares of ordered roof."),
    spec(
      "boots",
      "Flashing",
      "pipe-boot",
      Math.max(2, measured.roomCount),
      "Two pipe boots is a typical house. Add more for extra penetrations.",
    ),
    spec("vent", "Ridge", "ridge-vent", ridge, "Ridge vent along the ridge, in 4 ft pieces."),
  ]
}

function basementSpecs(input: EstimateInput, measured: Measured): RawSpec[] {
  const studs = Math.ceil(measured.wallLength / (16 / 12) - 1e-9) + measured.roomCount * 4
  const studStock = [8, 10, 12].find((stock) => stock >= input.heightFt - 0.05) ?? 12
  const plateLf = measured.wallLength * 3 * 1.08
  const insulationCoverage = input.tier === "premium" ? 40 : input.tier === "midrange" ? 60 : 80
  const receptacles = Math.max(1, Math.ceil(measured.wallLength / 12))
  const switches = measured.roomCount + 1
  const lights = Math.max(1, Math.ceil(measured.floorArea / 80))
  const circuits = Math.max(2, Math.ceil(measured.floorArea / 350))
  const rolls = Math.max(1, Math.ceil((circuits * 70) / 250 - 1e-9))
  return [
    spec(
      "studs",
      "Framing",
      "framing-2x4",
      studs * studStock,
      `${studs} studs at 16 inches on center, using ${studStock} ft stock, plus extras at corners.`,
    ),
    spec("plates", "Framing", "framing-2x4", plateLf, "Double bottom plate and a single top plate, plus 8% for cuts."),
    spec(
      "insulation",
      "Insulation",
      "insulation",
      measured.netWallArea / insulationCoverage,
      `Wall batts. This tier assumes ${insulationCoverage} sq ft of coverage per bag.`,
    ),
    ...drywallSpecs(input, measured),
    ...flooringSpecs("basement-floor", measured.floorArea, input.floorMaterial, "Floor"),
    ...paintSpecs({ ...input, includeTrim: false }, measured, false),
    spec("receptacles", "Electrical", "receptacle", receptacles, "About one receptacle per 12 ft of wall. This is not a code layout."),
    spec("switches", "Electrical", "switch", switches, "One switch per room, plus one extra."),
    spec("lights", "Electrical", "light-fixture", lights, "About one fixture per 80 sq ft."),
    spec("cable", "Electrical", "romex", rolls, `${circuits} rough circuits at about 70 ft of cable each, bought in 250 ft rolls.`),
    spec("boxes", "Electrical", "device-box", receptacles + switches + lights, "One box per device."),
    spec("door", "Doors", "interior-door", 1, "One prehung door into the finished area."),
    spec(
      "baseboard",
      "Trim",
      "baseboard",
      measured.rooms.reduce((sum, room) => sum + room.perimeter, 0),
      "Baseboard on the finished walls.",
    ),
    ...(input.includeEgress
      ? [
          spec(
            "egress",
            "Windows",
            "egress-window",
            1,
            "The window unit only. The well, header, and permit are not in this material list.",
          ),
        ]
      : []),
  ]
}

function gallons(area: number, coats: number, coverage: number): number {
  if (area <= 0 || coats <= 0 || coverage <= 0) return 0
  return (area * coats) / coverage
}

function positive(n: number): number {
  return Number.isFinite(n) && n > 0 ? n : 0
}

function round2(n: number): number {
  return Math.round(n * 100) / 100
}

function roundHalf(n: number): number {
  return Math.round(n * 2) / 2
}

function num(n: number): string {
  const rounded = Math.round(n * 10) / 10
  return Number.isInteger(rounded) ? String(rounded) : rounded.toFixed(1)
}

function spec(
  id: string,
  category: string,
  materialId: string,
  net: number,
  note: string,
  swaps?: string[],
  waste?: number,
): RawSpec {
  return { id, category, materialId, net, note, swaps, waste }
}

export function parseChoice(key: string): { materialId: string; tier: Tier } | null {
  const [materialId, tier] = key.split("@")
  if (!materialId || (tier !== "budget" && tier !== "midrange" && tier !== "premium")) return null
  return { materialId, tier }
}
