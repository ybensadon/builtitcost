import { deckSection, pitchFactor, roofSection } from "@/lib/geometry"
import { ASPHALT_LB_PER_CUFT, asphaltTons, cubicYards, sidingOpeningAllowance, sidingTakeoff } from "@/lib/job-metrics"
import { kitchenRemodelTool } from "@/lib/kitchen-remodel-cost"

/**
 * Bag yields from QUIKRETE Concrete Mix No. 1101, data sheet revised October 2022.
 * https://www.quikrete.com/pdfs/data_sheet-concrete%20mix%201101.pdf
 */
export const BAG_YIELD_CUFT = {
  40: 0.3,
  60: 0.45,
  80: 0.6,
} as const

/** USG Sheetrock All Purpose joint compound, submittal J1969 rev. 6-22: about 10 gal / 1,000 sq ft. */
export const JOINT_COMPOUND_GAL_PER_SQFT = 10 / 1000
export const JOINT_COMPOUND_PAIL_GAL = 4.5

/** Sherwin-Williams SuperPaint Interior PDS (August 2026): 350–400 sq ft per gallon. */
export const PAINT_COVERAGE_LOW = 350
export const PAINT_COVERAGE_HIGH = 400

/** Custom VersaBond TDS-119, 50 lb bag, square-notch trowels. */
export const THINSET_COVERAGE: Record<string, { min: number; max: number; label: string }> = {
  "quarter": { min: 85, max: 95, label: '1/4 in × 1/4 in square-notch' },
  "three-eighth": { min: 60, max: 67, label: '1/4 in × 3/8 in square-notch' },
}

/**
 * Custom Polyblend Sanded Grout TDS-129, square feet per 25 lb bag.
 * Keyed by tile preset and joint width.
 */
export const GROUT_SQFT_PER_25LB: Record<string, Record<string, number>> = {
  "12x12": { "1/8": 348, "1/4": 177, "3/8": 121, "1/2": 92 },
  "12x24": { "1/8": 461, "1/4": 234, "3/8": 158, "1/2": 121 },
  "6x6": { "1/8": 266, "1/4": 139, "3/8": 96, "1/2": 75 },
}

/** Techniseal RG+ (data sheet updated December 21, 2022): sq ft per 50 lb bag. */
export const POLYMERIC_NARROW = { low: 60, high: 120 }
export const POLYMERIC_WIDE = { low: 25, high: 40 }

/**
 * HomeGuide's gravel driveway guide (December 18, 2025) says one ton covers
 * about 60–80 sq ft at 4 inches. A cubic yard is 27 cu ft, and 4 inches of
 * that covers 81 sq ft, so the same statement is 1.01–1.35 tons per cubic yard.
 */
export const GRAVEL_TONS_PER_YARD = { low: 81 / 80, high: 81 / 60 }

const EPS = 1e-9

export function roundUp(n: number): number {
  if (!Number.isFinite(n) || n <= 0) return 0
  return Math.ceil(n - EPS)
}

export function round2(n: number): number {
  return Math.round(n * 100) / 100
}

export function formatQty(n: number, digits = 2): string {
  if (!Number.isFinite(n)) return "0"
  const value = Math.min(Math.abs(n), 1_000_000_000) * Math.sign(n || 0)
  const max = Math.max(0, Math.min(20, digits))
  const min = Math.abs(value) > 0 && Math.abs(value) < 20 ? Math.min(2, max) : 0
  return value.toLocaleString("en-US", { maximumFractionDigits: max, minimumFractionDigits: min, useGrouping: true })
}

export interface CalcRow {
  label: string
  value: string
  detail?: string
}

export interface CalcTable {
  caption: string
  headers: string[]
  rows: string[][]
}

export interface CalcResult {
  rows: CalcRow[]
  steps: string[]
  prompt?: string
  /** One line shown under the result heading, such as a planning-estimate disclaimer. */
  note?: string
  /** Tables shown after the result rows, such as a low / likely / high breakdown or a materials list. */
  tables?: CalcTable[]
}

/** Dimensions of zero or a blank field should not silently compute a zero result. */
const ALLOW_ZERO = new Set(["waste", "openings", "doors", "windows", "bagCuFt", "base", "sand", "overhang", "headroom", "cabinetRunFt"])

/** Text fields kept as typed: a ZIP keeps its leading zero and may be left blank. */
const RAW_TEXT = new Set(["zip"])

/** Hard cap so a typed 999999999 cannot produce scientific notation or 30-digit totals. */
export const TOOL_INPUT_MAX = 100_000

const EMPTY_PROMPT = "Enter a size in each field to see a result."
const NEGATIVE_PROMPT = "Amounts can't be negative. Enter a positive number to see a result."

export function normalizeToolInputs(inputs: ToolInputs): { inputs: ToolInputs; prompt?: string } {
  const next: ToolInputs = { ...inputs }
  for (const [key, value] of Object.entries(inputs)) {
    if (RAW_TEXT.has(key)) continue
    if (typeof value === "string" && value.trim() === "") {
      if (ALLOW_ZERO.has(key)) {
        next[key] = 0
        continue
      }
      return { inputs: next, prompt: EMPTY_PROMPT }
    }
    if (typeof value !== "number" && typeof value !== "string") continue
    const parsed = typeof value === "number" ? value : Number(value)
    if (!Number.isFinite(parsed)) continue
    if (parsed < 0) return { inputs: next, prompt: NEGATIVE_PROMPT }
    if (parsed === 0 && !ALLOW_ZERO.has(key)) return { inputs: next, prompt: EMPTY_PROMPT }
    next[key] = Math.min(parsed, TOOL_INPUT_MAX)
  }
  return { inputs: next }
}

export type ToolInputs = Record<string, number | string>

function num(inputs: ToolInputs, key: string, fallback = 0): number {
  const value = inputs[key]
  const parsed = typeof value === "number" ? value : Number(value)
  if (!Number.isFinite(parsed)) return fallback
  return Math.max(0, parsed)
}

function str(inputs: ToolInputs, key: string, fallback: string): string {
  const value = inputs[key]
  return typeof value === "string" && value ? value : fallback
}

export function cubicFeetFromInches(areaSqFt: number, depthIn: number): number {
  if (areaSqFt <= 0 || depthIn <= 0) return 0
  return areaSqFt * (depthIn / 12)
}

export function bagsForCubicFeet(cubicFeet: number, yieldCuFt: number): number {
  if (cubicFeet <= 0 || yieldCuFt <= 0) return 0
  return roundUp(cubicFeet / yieldCuFt)
}

export function concreteOrder(cubicFeet: number, waste: number): {
  netCuFt: number
  orderCuFt: number
  netYards: number
  orderYards: number
  bags40: number
  bags60: number
  bags80: number
} {
  const netCuFt = Math.max(0, cubicFeet)
  const orderCuFt = netCuFt * (1 + Math.max(0, waste))
  return {
    netCuFt,
    orderCuFt,
    netYards: netCuFt / 27,
    orderYards: orderCuFt / 27,
    bags40: bagsForCubicFeet(orderCuFt, BAG_YIELD_CUFT[40]),
    bags60: bagsForCubicFeet(orderCuFt, BAG_YIELD_CUFT[60]),
    bags80: bagsForCubicFeet(orderCuFt, BAG_YIELD_CUFT[80]),
  }
}

function concreteRows(order: ReturnType<typeof concreteOrder>, waste: number): CalcRow[] {
  return [
    { label: "Net volume", value: `${formatQty(order.netYards)} yd³`, detail: `${formatQty(order.netCuFt)} cubic feet before waste` },
    { label: `Order volume (${Math.round(waste * 100)}% waste)`, value: `${formatQty(order.orderYards)} yd³`, detail: `${formatQty(order.orderCuFt)} cubic feet` },
    { label: "80 lb bags", value: `${order.bags80}`, detail: `Yield ${BAG_YIELD_CUFT[80]} ft³ each, rounded up` },
    { label: "60 lb bags", value: `${order.bags60}`, detail: `Yield ${BAG_YIELD_CUFT[60]} ft³ each, rounded up` },
    { label: "40 lb bags", value: `${order.bags40}`, detail: `Yield ${BAG_YIELD_CUFT[40]} ft³ each, rounded up` },
  ]
}

function cylinderCuFt(diameterIn: number, depthIn: number, count: number): number {
  if (diameterIn <= 0 || depthIn <= 0 || count <= 0) return 0
  const radiusFt = diameterIn / 2 / 12
  const depthFt = depthIn / 12
  return Math.PI * radiusFt * radiusFt * depthFt * count
}

export function runTool(kind: string, inputs: ToolInputs): CalcResult {
  const normalized = normalizeToolInputs(inputs)
  if (normalized.prompt) return { rows: [], steps: [], prompt: normalized.prompt }
  inputs = normalized.inputs
  switch (kind) {
    case "concrete-slab":
      return slab(inputs)
    case "concrete-footing":
      return footing(inputs)
    case "concrete-column":
      return column(inputs)
    case "post-holes":
      return postHoles(inputs)
    case "gravel":
      return gravel(inputs)
    case "mulch":
      return mulch(inputs)
    case "soil":
      return soil(inputs)
    case "volume":
      return volume(inputs)
    case "pavers":
      return pavers(inputs)
    case "fence":
      return fence(inputs)
    case "deck":
      return deck(inputs)
    case "tile":
      return tile(inputs)
    case "drywall":
      return drywall(inputs)
    case "paint":
      return paint(inputs)
    case "countertop":
      return countertop(inputs)
    case "lumber":
      return lumber(inputs)
    case "roofing":
      return roofing(inputs)
    case "stairs":
      return stairs(inputs)
    case "asphalt":
      return asphalt(inputs)
    case "siding":
      return siding(inputs)
    case "kitchen-remodel":
      return kitchenRemodelTool(inputs)
    default:
      return { rows: [], steps: ["Unknown calculator."] }
  }
}

function slab(inputs: ToolInputs): CalcResult {
  const length = num(inputs, "length")
  const width = num(inputs, "width")
  const thick = num(inputs, "thickness")
  const waste = num(inputs, "waste") / 100
  const area = length * width
  const order = concreteOrder(cubicFeetFromInches(area, thick), waste)
  return {
    rows: [
      { label: "Slab area", value: `${formatQty(area, 1)} sq ft` },
      ...concreteRows(order, waste),
    ],
    steps: [
      `Area = ${formatQty(length, 1)} ft × ${formatQty(width, 1)} ft = ${formatQty(area, 1)} sq ft.`,
      `Cubic feet = ${formatQty(area, 1)} × (${formatQty(thick, 2)} in ÷ 12) = ${formatQty(order.netCuFt)} ft³.`,
      `Cubic yards = ${formatQty(order.netCuFt)} ÷ 27 = ${formatQty(order.netYards)} yd³.`,
      `With ${Math.round(waste * 100)}% waste, order ${formatQty(order.orderCuFt)} ft³. 80 lb bags = ceil(${formatQty(order.orderCuFt)} ÷ ${BAG_YIELD_CUFT[80]}) = ${order.bags80}.`,
    ],
  }
}

function footing(inputs: ToolInputs): CalcResult {
  const length = num(inputs, "length")
  const width = num(inputs, "width")
  const depth = num(inputs, "depth")
  const waste = num(inputs, "waste") / 100
  const cuFt = length * (width / 12) * (depth / 12)
  const order = concreteOrder(cuFt, waste)
  return {
    rows: concreteRows(order, waste),
    steps: [
      `Section = ${formatQty(width, 1)} in × ${formatQty(depth, 1)} in, along ${formatQty(length, 1)} ft.`,
      `Cubic feet = ${formatQty(length, 1)} × (${formatQty(width, 1)} ÷ 12) × (${formatQty(depth, 1)} ÷ 12) = ${formatQty(order.netCuFt)} ft³.`,
      `Yards = ${formatQty(order.netYards)}. Bags are the order volume, after waste, divided by each bag yield and rounded up.`,
    ],
  }
}

function column(inputs: ToolInputs): CalcResult {
  const count = num(inputs, "count")
  const height = num(inputs, "height")
  const waste = num(inputs, "waste") / 100
  const shape = str(inputs, "shape", "round")
  let cuFt = 0
  let shapeStep = ""
  if (shape === "square") {
    const side = num(inputs, "side")
    cuFt = (side / 12) ** 2 * height * count
    shapeStep = `Square pier: (${formatQty(side, 1)} ÷ 12)² × ${formatQty(height, 1)} ft × ${count} = ${formatQty(cuFt)} ft³.`
  } else {
    const diameter = num(inputs, "diameter")
    cuFt = cylinderCuFt(diameter, height * 12, count)
    shapeStep = `Round pier: π × (${formatQty(diameter, 1)} ÷ 2 ÷ 12)² × ${formatQty(height, 1)} ft × ${count} = ${formatQty(cuFt)} ft³.`
  }
  const order = concreteOrder(cuFt, waste)
  return {
    rows: concreteRows(order, waste),
    steps: [shapeStep, `Yards = ${formatQty(order.netYards)} before waste. Bag counts use the waste-adjusted volume and always round up.`],
  }
}

function postHoles(inputs: ToolInputs): CalcResult {
  const count = num(inputs, "count")
  const diameter = num(inputs, "diameter")
  const depth = num(inputs, "depth")
  const waste = num(inputs, "waste") / 100
  const one = cylinderCuFt(diameter, depth, 1)
  const order = concreteOrder(one * count, waste)
  const per80 = bagsForCubicFeet(one * (1 + waste), BAG_YIELD_CUFT[80])
  return {
    rows: [
      { label: "One hole", value: `${formatQty(one)} ft³`, detail: `${formatQty(diameter, 1)} in diameter × ${formatQty(depth, 1)} in deep` },
      { label: "80 lb bags per hole", value: `${per80}`, detail: "After waste, rounded up" },
      ...concreteRows(order, waste),
    ],
    steps: [
      `One hole = π × (${formatQty(diameter, 1)} ÷ 24)² × (${formatQty(depth, 1)} ÷ 12) = ${formatQty(one)} ft³.`,
      `${count} holes = ${formatQty(one * count)} ft³ before waste.`,
      `QUIKRETE's fence-post method is a hole about 3 times the post diameter and about one-third of the post length. Edit the diameter and depth to match that rule or your local frost depth.`,
    ],
  }
}

function gravel(inputs: ToolInputs): CalcResult {
  const length = num(inputs, "length")
  const width = num(inputs, "width")
  const depth = num(inputs, "depth")
  const waste = num(inputs, "waste") / 100
  const area = length * width
  const yards = cubicYards(area, depth)
  const order = yards * (1 + waste)
  return {
    rows: [
      { label: "Area", value: `${formatQty(area, 1)} sq ft` },
      { label: "Net volume", value: `${formatQty(yards)} yd³` },
      { label: `Order volume (${Math.round(waste * 100)}% extra)`, value: `${formatQty(order)} yd³`, detail: "Extra covers compaction and spillage. HomeGuide suggests 10–15% on a driveway." },
      { label: "Tons, light end", value: `${formatQty(order * GRAVEL_TONS_PER_YARD.low)} tons`, detail: "1.01 tons per yard, from 80 sq ft per ton at 4 in" },
      { label: "Tons, heavy end", value: `${formatQty(order * GRAVEL_TONS_PER_YARD.high)} tons`, detail: "1.35 tons per yard, from 60 sq ft per ton at 4 in" },
    ],
    steps: [
      `Yards = ${formatQty(area, 1)} × (${formatQty(depth, 2)} ÷ 12) ÷ 27 = ${formatQty(yards)}.`,
      `HomeGuide (December 18, 2025) says one ton covers about 60–80 sq ft at 4 inches. That is ${(GRAVEL_TONS_PER_YARD.low).toFixed(2)}–${GRAVEL_TONS_PER_YARD.high.toFixed(2)} tons per cubic yard. Ask the quarry for its scale weight before you order.`,
    ],
  }
}

/** UF/IFAS: one cubic yard covers 324 sq ft at 1 inch, so yards = sq ft × inches ÷ 324. Shared by the mulch and soil tools. */
export function mulchYards(areaSqFt: number, depthIn: number): number {
  if (areaSqFt <= 0 || depthIn <= 0) return 0
  return (areaSqFt * depthIn) / 324
}

function mulch(inputs: ToolInputs): CalcResult {
  const length = num(inputs, "length")
  const width = num(inputs, "width")
  const depth = num(inputs, "depth")
  const bagCuFt = num(inputs, "bagCuFt")
  const area = length * width
  const yards = mulchYards(area, depth)
  const bags = bagCuFt > 0 ? roundUp((yards * 27) / bagCuFt) : 0
  return {
    rows: [
      { label: "Area", value: `${formatQty(area, 1)} sq ft` },
      { label: "Bulk mulch or topsoil", value: `${formatQty(yards)} yd³` },
      ...(bagCuFt > 0
        ? [{ label: "Bags", value: `${bags}`, detail: `${formatQty(bagCuFt, 1)} ft³ per bag, rounded up` }]
        : []),
    ],
    steps: [
      `UF/IFAS: one cubic yard covers 324 sq ft at 1 inch, or 108 sq ft at 3 inches. Yards = (sq ft × inches) ÷ 324.`,
      `${formatQty(area, 1)} × ${formatQty(depth, 2)} ÷ 324 = ${formatQty(yards)} yd³.`,
      depth > 3
        ? "UF/IFAS recommends holding organic mulch to about 3 inches around established plants. Deeper mulch can shed water away from roots."
        : "At 3 inches, one yard covers about a 10 ft × 10 ft bed.",
    ],
  }
}

function volume(inputs: ToolInputs): CalcResult {
  const amount = num(inputs, "amount")
  const unit = str(inputs, "unit", "cuft")
  const cubicFeet =
    unit === "cuyd" ? amount * 27 : unit === "cum" ? amount * 35.314666721 : unit === "liter" ? amount * 0.035314666721 : amount
  const yards = cubicFeet / 27
  const meters = cubicFeet / 35.314666721
  return {
    rows: [
      { label: "Cubic yards", value: formatQty(yards, 3) },
      { label: "Cubic feet", value: formatQty(cubicFeet, 2) },
      { label: "Cubic meters", value: formatQty(meters, 3) },
      { label: "Liters", value: formatQty(meters * 1000, 1) },
    ],
    steps: [
      "1 cubic yard = 27 cubic feet.",
      "1 cubic meter = 35.3147 cubic feet. Liters are cubic meters × 1,000.",
    ],
  }
}

function pavers(inputs: ToolInputs): CalcResult {
  const length = num(inputs, "length")
  const width = num(inputs, "width")
  const paverL = num(inputs, "paverL")
  const paverW = num(inputs, "paverW")
  const waste = num(inputs, "waste") / 100
  const base = num(inputs, "base")
  const sand = num(inputs, "sand")
  const joint = str(inputs, "joint", "narrow")
  const area = length * width
  const face = (paverL * paverW) / 144
  const pieces = face > 0 ? roundUp((area * (1 + waste)) / face) : 0
  const gravelYd = cubicYards(area, base) * (1 + waste)
  const sandYd = cubicYards(area, sand) * (1 + waste)
  const band = joint === "wide" ? POLYMERIC_WIDE : POLYMERIC_NARROW
  return {
    rows: [
      { label: "Patio area", value: `${formatQty(area, 1)} sq ft` },
      { label: "Pavers", value: `${pieces}`, detail: `${formatQty(area * (1 + waste), 1)} sq ft with waste, ${formatQty(face, 3)} sq ft per paver` },
      { label: "Gravel base", value: `${formatQty(gravelYd)} yd³`, detail: `${formatQty(base, 1)} in, plus waste` },
      { label: "Bedding sand", value: `${formatQty(sandYd)} yd³`, detail: `${formatQty(sand, 1)} in, plus waste` },
      { label: "Polymeric sand, low count", value: `${roundUp(area / band.high)} bags`, detail: `50 lb bag at ${band.high} sq ft (generous coverage)` },
      { label: "Polymeric sand, high count", value: `${roundUp(area / band.low)} bags`, detail: `50 lb bag at ${band.low} sq ft (tight coverage)` },
    ],
    steps: [
      `Pavers = ceil(area × (1 + waste) ÷ paver face). Face = ${formatQty(paverL, 1)} × ${formatQty(paverW, 1)} ÷ 144.`,
      `Base and bedding use the same yard formula as a slab: sq ft × inches ÷ 12 ÷ 27, then the waste factor.`,
      joint === "wide"
        ? "Techniseal RG+ lists 25–40 sq ft per 50 lb bag for wide joints."
        : "Techniseal RG+ lists 60–120 sq ft per 50 lb bag for narrow joints. Buy the high bag count if the joints are deep.",
    ],
  }
}

function fence(inputs: ToolInputs): CalcResult {
  const run = num(inputs, "length")
  const spacing = Math.max(1, num(inputs, "spacing", 8))
  const style = str(inputs, "style", "privacy")
  const privacy = style === "privacy"
  const bays = Math.max(1, Math.ceil(run / spacing - EPS))
  const posts = run <= 0 ? 0 : bays + 1
  const railsPerBay = privacy ? 3 : 2
  const rails = railsPerBay * bays
  const face = 5.5
  const gap = privacy ? 0 : 2
  const pickets = run <= 0 ? 0 : Math.ceil((run * 12) / (face + gap) - EPS)
  const bagsEach = privacy ? 2 : 1
  const diameter = num(inputs, "diameter", 8)
  const depth = num(inputs, "depth", 24)
  const hole = cylinderCuFt(diameter, depth, 1)
  const holeBags = bagsForCubicFeet(hole, BAG_YIELD_CUFT[80])
  return {
    rows: [
      { label: "Bays", value: `${bays}`, detail: `${formatQty(spacing, 1)} ft spacing` },
      { label: "Posts", value: `${posts}`, detail: "One more than the bay count" },
      { label: "Rails", value: `${rails}`, detail: `${railsPerBay} per bay, each rail one bay long` },
      { label: "Pickets", value: `${pickets}`, detail: privacy ? "5.5 in boards, no gap" : "5.5 in boards with a 2 in gap" },
      { label: "Concrete, estimate allowance", value: `${posts * bagsEach} bags`, detail: privacy ? "2 × 80 lb bags per post, matching the fence materials list" : "1 × 80 lb bag per post, matching the picket materials list" },
      { label: "Concrete from the hole", value: `${posts * holeBags} bags`, detail: `${formatQty(hole)} ft³ per hole → ${holeBags} bags of 80 lb, rounded up` },
    ],
    steps: [
      `Bays = ceil(${formatQty(run, 1)} ÷ ${formatQty(spacing, 1)}) = ${bays}. Posts = bays + 1 = ${posts}.`,
      privacy
        ? `Pickets = ceil(${formatQty(run, 1)} × 12 ÷ 5.5) = ${pickets}.`
        : `Pickets = ceil(${formatQty(run, 1)} × 12 ÷ 7.5) = ${pickets}. A 5.5 in board plus a 2 in gap is 7.5 in.`,
      `The published fence materials list uses ${bagsEach} bag${bagsEach === 1 ? "" : "s"} per post. The hole line uses the diameter and depth you entered, at 0.60 ft³ per 80 lb bag.`,
    ],
  }
}

function deck(inputs: ToolInputs): CalcResult {
  const length = num(inputs, "length")
  const width = num(inputs, "width")
  const height = num(inputs, "height")
  const waste = num(inputs, "waste") / 100
  const boardFace = num(inputs, "boardFace", 5.5)
  const boardLength = Math.max(1, num(inputs, "boardLength", 12))
  const railing = str(inputs, "railing", "yes") === "yes"
  const section = deckSection(length, width, height, railing)
  const cover = (boardFace / 12) * boardLength
  const boards = cover > 0 ? roundUp((section.area * (1 + waste)) / cover) : 0
  return {
    rows: [
      { label: "Deck area", value: `${formatQty(section.area, 1)} sq ft` },
      { label: "Joists", value: `${section.joistPieces}`, detail: `${section.joistStock} ft stock, 16 in on center` },
      { label: "Joist lumber", value: `${section.joistLinFt} lin ft` },
      { label: "Beam lumber", value: `${section.beamLinFt} lin ft`, detail: `${section.beamRows} beam row${section.beamRows === 1 ? "" : "s"}, doubled` },
      { label: "Rim", value: `${section.rimLinFt} lin ft` },
      { label: "Posts", value: `${section.posts}`, detail: `${section.postStock} ft stock` },
      { label: "Footing concrete", value: `${section.bags} bags`, detail: `${formatQty(section.cuFt)} ft³ in 12 in tubes, 80 lb bags` },
      { label: "Deck boards", value: `${boards}`, detail: `${formatQty(boardFace, 1)} in face × ${formatQty(boardLength, 1)} ft, plus waste` },
      ...(railing
        ? [
            { label: "Railing", value: `${formatQty(section.railingLf, 1)} lin ft` },
            { label: "Balusters", value: `${section.balusters}`, detail: "About one every 5 inches" },
          ]
        : []),
    ],
    steps: [
      `Joists follow the deck materials list: ceil(length ÷ 16 in) + 1, stocked to the next common length, across the width.`,
      `Boards = ceil(area × (1 + waste) ÷ board coverage). A ${formatQty(boardFace, 1)} in face on a ${formatQty(boardLength, 1)} ft board covers ${formatQty(cover)} sq ft.`,
      `Footing bags = ceil(post count × π × 0.5² × pier depth ÷ 0.60). The same function prices a full deck estimate.`,
    ],
  }
}

function tile(inputs: ToolInputs): CalcResult {
  const area = num(inputs, "area")
  const waste = num(inputs, "waste") / 100
  const box = Math.max(0.1, num(inputs, "box", 15))
  const trowel = str(inputs, "trowel", "three-eighth")
  const tile = str(inputs, "tile", "12x12")
  const joint = str(inputs, "joint", "1/4")
  const orderSqFt = area * (1 + waste)
  const boxes = roundUp(orderSqFt / box)
  const mortar = THINSET_COVERAGE[trowel] ?? THINSET_COVERAGE["three-eighth"]
  const groutChart = GROUT_SQFT_PER_25LB[tile] ?? GROUT_SQFT_PER_25LB["12x12"]
  const groutCover = groutChart[joint] ?? groutChart["1/4"]
  return {
    rows: [
      { label: "Order area", value: `${formatQty(orderSqFt, 1)} sq ft`, detail: `${Math.round(waste * 100)}% waste on ${formatQty(area, 1)} sq ft` },
      { label: "Boxes", value: `${boxes}`, detail: `${formatQty(box, 1)} sq ft per box, rounded up` },
      { label: "Thinset, low coverage", value: `${roundUp(area / mortar.min)} bags`, detail: `${mortar.label}, ${mortar.min} sq ft per 50 lb bag` },
      { label: "Thinset, high coverage", value: `${roundUp(area / mortar.max)} bags`, detail: `${mortar.max} sq ft per 50 lb bag` },
      { label: "Sanded grout", value: `${roundUp(area / groutCover)} bags`, detail: `${groutCover} sq ft per 25 lb bag for this tile and joint` },
    ],
    steps: [
      `Boxes = ceil(area × (1 + waste) ÷ box coverage). The floor-tile line in the price file uses 15 sq ft per box; change it to the carton in your hand.`,
      `VersaBond's chart is a range. Buy the higher bag count (the lower square-foot coverage).`,
      `Polyblend's 25 lb chart for this tile and joint is ${groutCover} sq ft. The chart assumes the thickness printed on that row.`,
    ],
  }
}

function drywall(inputs: ToolInputs): CalcResult {
  const length = num(inputs, "length")
  const width = num(inputs, "width")
  const height = num(inputs, "height")
  const ceiling = str(inputs, "ceiling", "yes") === "yes"
  const waste = num(inputs, "waste") / 100
  const openings = num(inputs, "openings")
  const sheet = num(inputs, "sheet", 32)
  const wall = 2 * (length + width) * height
  const board = Math.max(0, wall + (ceiling ? length * width : 0) - openings)
  const sheets = sheet > 0 ? roundUp((board * (1 + waste)) / sheet) : 0
  const gallons = board * (1 + waste) * JOINT_COMPOUND_GAL_PER_SQFT
  const pails = roundUp(gallons / JOINT_COMPOUND_PAIL_GAL)
  const tapeLow = sheets * 10
  const tapeHigh = sheets * 16
  return {
    rows: [
      { label: "Net board", value: `${formatQty(board, 1)} sq ft`, detail: ceiling ? "Walls plus ceiling, minus openings" : "Walls only, minus openings" },
      { label: "Sheets", value: `${sheets}`, detail: `${formatQty(sheet, 0)} sq ft per sheet after waste, rounded up` },
      { label: "Joint compound", value: `${formatQty(gallons)} gal`, detail: "10 gal per 1,000 sq ft of board, after waste" },
      { label: "4.5 gal pails", value: `${pails}`, detail: "USG lists a 4.5 gal pail; rounded up" },
      { label: "Paper tape", value: `${tapeLow}–${tapeHigh} ft`, detail: "HomeGuide: 10–16 ft per 4×8 sheet" },
    ],
    steps: [
      `Wall area = 2 × (${formatQty(length, 1)} + ${formatQty(width, 1)}) × ${formatQty(height, 1)} = ${formatQty(wall, 1)} sq ft.`,
      `Sheets = ceil(net board × (1 + waste) ÷ ${formatQty(sheet, 0)}). A 4×8 sheet is 32 sq ft; a 4×12 is 48.`,
      `Compound gallons = board × 10 ÷ 1,000. HomeGuide's "one gallon per 100 sq ft, or three 4×8 sheets" is the same rate.`,
    ],
  }
}

function paint(inputs: ToolInputs): CalcResult {
  const length = num(inputs, "length")
  const width = num(inputs, "width")
  const height = num(inputs, "height")
  const coats = Math.max(1, num(inputs, "coats", 2))
  const coverage = Math.max(1, num(inputs, "coverage", PAINT_COVERAGE_LOW))
  const doors = num(inputs, "doors")
  const windows = num(inputs, "windows")
  const ceiling = str(inputs, "ceiling", "yes") === "yes"
  const primer = str(inputs, "primer", "yes") === "yes"
  const wall = 2 * (length + width) * height
  const opening = doors * 21 + windows * 16
  const netWall = Math.max(0, wall - opening)
  const gallons = roundUp((netWall * coats) / coverage)
  const ceilingGal = ceiling ? roundUp((length * width * coats) / coverage) : 0
  const primerGal = primer ? roundUp(netWall / 250) : 0
  return {
    rows: [
      { label: "Gross wall", value: `${formatQty(wall, 1)} sq ft` },
      { label: "Openings removed", value: `${formatQty(opening, 0)} sq ft`, detail: "21 sq ft per door and 16 sq ft per window" },
      { label: "Wall paint", value: `${gallons} gal`, detail: `${coats} coat${coats === 1 ? "" : "s"} at ${formatQty(coverage, 0)} sq ft per gallon` },
      ...(ceiling ? [{ label: "Ceiling paint", value: `${ceilingGal} gal`, detail: `${formatQty(length * width, 1)} sq ft` }] : []),
      ...(primer ? [{ label: "Primer", value: `${primerGal} gal`, detail: "Planned at 250 sq ft per gallon, inside Sherwin-Williams' 200–300 range" }] : []),
    ],
    steps: [
      `Perimeter × height = ${formatQty(2 * (length + width), 1)} × ${formatQty(height, 1)} = ${formatQty(wall, 1)} sq ft.`,
      `HomeGuide's measuring steps subtract 21 sq ft per door and 16 per window. Net wall = ${formatQty(netWall, 1)} sq ft.`,
      `Gallons = ceil(net × coats ÷ coverage). SuperPaint's sheet says 350–400 sq ft per gallon; this form starts at 350 so the count does not run short.`,
    ],
  }
}

function countertop(inputs: ToolInputs): CalcResult {
  const run = num(inputs, "run")
  const depth = num(inputs, "depth", 25)
  const island = str(inputs, "island", "no") === "yes" ? 18 : 0
  const waste = num(inputs, "waste") / 100
  const net = run * (depth / 12) + island
  const order = net * (1 + waste)
  return {
    rows: [
      { label: "Net counter", value: `${formatQty(net)} sq ft`, detail: island ? "Includes 18 sq ft for an island" : "No island" },
      { label: "Order area", value: `${formatQty(order)} sq ft`, detail: `${Math.round(waste * 100)}% waste for cuts and a sink cutout` },
    ],
    steps: [
      `Square feet = run × (depth ÷ 12) + island. ${formatQty(run, 1)} × (${formatQty(depth, 1)} ÷ 12) = ${formatQty(run * (depth / 12))}.`,
      `The full countertop materials list uses about 25 inches of depth and adds 18 sq ft when an island is included. Fabrication waste is separate from install labor.`,
    ],
  }
}

/**
 * Nominal sizes go into board measure (NLGA Standard Grading Rules, paras. 23–25).
 * Dressed sizes are the actual kiln-dried, planed sizes from the AWC softwood
 * lumber EPD, Table 1. The 6×6 dressed size (5½ in) is from the NLGA size table.
 */
export const LUMBER_SIZES: Record<string, { thick: number; wide: number; dressedThick: number; dressedWide: number }> = {
  "1x4": { thick: 1, wide: 4, dressedThick: 0.75, dressedWide: 3.5 },
  "1x6": { thick: 1, wide: 6, dressedThick: 0.75, dressedWide: 5.5 },
  "2x4": { thick: 2, wide: 4, dressedThick: 1.5, dressedWide: 3.5 },
  "2x6": { thick: 2, wide: 6, dressedThick: 1.5, dressedWide: 5.5 },
  "2x8": { thick: 2, wide: 8, dressedThick: 1.5, dressedWide: 7.25 },
  "2x10": { thick: 2, wide: 10, dressedThick: 1.5, dressedWide: 9.25 },
  "2x12": { thick: 2, wide: 12, dressedThick: 1.5, dressedWide: 11.25 },
  "4x4": { thick: 4, wide: 4, dressedThick: 3.5, dressedWide: 3.5 },
  "6x6": { thick: 6, wide: 6, dressedThick: 5.5, dressedWide: 5.5 },
}

/** Board feet = nominal thickness (in) × nominal width (in) × length (ft) ÷ 12, per piece. */
export function boardFeet(thickIn: number, wideIn: number, lengthFt: number, pieces = 1): number {
  if (thickIn <= 0 || wideIn <= 0 || lengthFt <= 0 || pieces <= 0) return 0
  return ((thickIn * wideIn * lengthFt) / 12) * pieces
}

function lumber(inputs: ToolInputs): CalcResult {
  const size = str(inputs, "size", "2x4")
  const preset = LUMBER_SIZES[size]
  const thick = preset ? preset.thick : num(inputs, "thickness")
  const wide = preset ? preset.wide : num(inputs, "width")
  const length = num(inputs, "length")
  const pieces = roundUp(num(inputs, "count"))
  const waste = num(inputs, "waste") / 100
  const each = boardFeet(thick, wide, length)
  const net = each * pieces
  const order = net * (1 + waste)
  const orderPieces = roundUp(pieces * (1 + waste))
  const label = `${formatQty(thick, 2)}×${formatQty(wide, 2)}`
  return {
    rows: [
      { label: "Board feet", value: `${formatQty(net)} bd ft`, detail: `${pieces} × ${formatQty(each)} bd ft per ${label}, ${formatQty(length, 1)} ft long` },
      { label: `Board feet with waste (${Math.round(waste * 100)}%)`, value: `${formatQty(order)} bd ft` },
      { label: "Pieces to buy", value: `${orderPieces}`, detail: `${pieces} pieces plus waste, rounded up to whole boards` },
      { label: "Linear feet", value: `${formatQty(pieces * length, 1)} lin ft`, detail: `${formatQty(orderPieces * length, 1)} lin ft at the rounded-up piece count` },
      preset
        ? { label: "Dressed (actual) size", value: `${formatQty(preset.dressedThick, 2)} × ${formatQty(preset.dressedWide, 2)} in`, detail: "Use this for fit and layout. Board feet still use the nominal size." }
        : { label: "Dressed (actual) size", value: "Check at the yard", detail: "Custom sizes vary by mill. Board feet use the nominal size you typed." },
    ],
    steps: [
      `Board feet per piece = nominal thickness × nominal width × length ÷ 12 = ${formatQty(thick, 2)} × ${formatQty(wide, 2)} × ${formatQty(length, 1)} ÷ 12 = ${formatQty(each)}.`,
      `${pieces} pieces = ${formatQty(net)} bd ft. With ${Math.round(waste * 100)}% waste, ${formatQty(order)} bd ft, or ${orderPieces} whole pieces.`,
      "NLGA's grading rules measure lumber on its nominal size, so a 2×4 counts as 2 × 4 even though AWC lists it at 1½ × 3½ inches dressed.",
    ],
  }
}

/**
 * Coverage and waste for the roof accessories, copied from data/prices.ts so
 * this client-side calculator does not ship the whole price file.
 * tests/new-calculators.test.ts checks that they still match.
 */
export const ROOF_ACCESSORIES = {
  underlayment: { materialId: "underlayment-roll", waste: 0.1, coverage: 1000 },
  ice: { materialId: "ice-water", waste: 0.05, coverage: 200 },
  drip: { materialId: "drip-edge", waste: 0.08, coverage: 10 },
  starter: { materialId: "starter-strip", waste: 0, coverage: 100 },
  ridge: { materialId: "ridge-cap", waste: 0, coverage: 25 },
} as const

/** Housewrap and siding waste from data/prices.ts (housewrap, siding-vinyl, siding-fiber). */
export const HOUSEWRAP = { materialId: "housewrap", waste: 0.1, coverage: 900 } as const
export const SIDING_WASTE = 0.1

/** Asphalt waste from data/prices.ts ("asphalt"), so the tool matches the driveway estimate. */
export const ASPHALT_WASTE = 0.08

function packages(net: number, item: { waste: number; coverage: number }): number {
  return roundUp((net * (1 + item.waste)) / item.coverage)
}

function roofing(inputs: ToolInputs): CalcResult {
  const length = num(inputs, "length")
  const width = num(inputs, "width")
  const overhang = num(inputs, "overhang")
  const rise = Math.min(18, Math.max(1, num(inputs, "pitch", 6)))
  const bundlesPerSquare = num(inputs, "bundlesPerSquare", 3)
  const run = (overhang / 12) * 2
  const section = roofSection(length + run, width + run, rise)
  const custom = str(inputs, "wasteMode", "pitch") === "custom"
  const waste = custom ? num(inputs, "waste") / 100 : section.waste
  const squares = section.area / 100
  const orderSquares = squares * (1 + waste)
  const bundles = roundUp(orderSquares * bundlesPerSquare)
  const nails = Math.max(1, roundUp(orderSquares / 15))
  const a = ROOF_ACCESSORIES
  return {
    rows: [
      { label: "Footprint", value: `${formatQty(section.footprint, 1)} sq ft`, detail: overhang > 0 ? `Includes ${formatQty(overhang, 1)} in of overhang on every side` : "No overhang added" },
      { label: "Pitch factor", value: formatQty(pitchFactor(rise), 3), detail: `${formatQty(rise, 1)}/12 pitch` },
      { label: "Roof area", value: `${formatQty(section.area, 1)} sq ft`, detail: `${formatQty(squares)} squares before waste` },
      { label: `Order squares (${Math.round(waste * 100)}% waste)`, value: formatQty(orderSquares), detail: custom ? "Waste you entered" : "Pitch-based waste, the same rule the roofing estimate uses" },
      { label: "Shingle bundles", value: `${bundles}`, detail: `${formatQty(bundlesPerSquare, 1)} bundles per square, rounded up` },
      { label: "Underlayment", value: `${packages(section.area, a.underlayment)} rolls`, detail: "About 1,000 sq ft per roll, plus 10%" },
      { label: "Ice-and-water shield", value: `${packages(section.iceArea, a.ice)} rolls`, detail: `${formatQty(section.iceArea, 1)} sq ft, 3 ft up both eaves, about 200 sq ft per roll` },
      { label: "Drip edge", value: `${packages(section.dripLf, a.drip)} sticks`, detail: `${formatQty(section.dripLf, 1)} lin ft of eaves and rakes, 10 ft sticks, plus 8%` },
      { label: "Starter", value: `${packages(section.eaveLf, a.starter)} bundles`, detail: `${formatQty(section.eaveLf, 1)} lin ft of eave, about 100 lin ft per bundle` },
      { label: "Ridge cap", value: `${packages(section.ridgeLf, a.ridge)} bundles`, detail: `${formatQty(section.ridgeLf, 1)} lin ft of ridge, about 25 lin ft per bundle` },
      { label: "Roofing nails", value: `${nails} box${nails === 1 ? "" : "es"}`, detail: "About one box per 15 ordered squares" },
    ],
    steps: [
      `Pitch factor = √(rise² + 144) ÷ 12 = √(${formatQty(rise, 1)}² + 144) ÷ 12 = ${formatQty(pitchFactor(rise), 3)}.`,
      `Roof area = footprint × pitch factor = ${formatQty(section.footprint, 1)} × ${formatQty(section.factor, 3)} = ${formatQty(section.area, 1)} sq ft, or ${formatQty(squares)} squares.`,
      custom
        ? `With ${Math.round(waste * 100)}% waste, order ${formatQty(orderSquares)} squares.`
        : `Waste = 12% + 1% for each inch of rise above 4 = ${Math.round(waste * 100)}%. Order ${formatQty(orderSquares)} squares.`,
      `Bundles = ceil(${formatQty(orderSquares)} × ${formatQty(bundlesPerSquare, 1)}) = ${bundles}. GAF says most 3-tab and architectural shingles come 3 bundles to a square; check the wrapper.`,
    ],
  }
}

/** Common residential stair limits from 2021 IRC R311.7. A layout check, not a code review. */
export const IRC_STAIR = {
  maxRiserIn: 7.75,
  minTreadIn: 10,
  minWidthIn: 36,
  minHeadroomIn: 80,
  maxRiseBetweenLandingsIn: 151,
} as const

const STRINGER_STOCK_FT = [8, 10, 12, 14, 16, 18, 20]

export function stairLayout(totalRiseIn: number, targetRiserIn: number, treadIn: number) {
  if (totalRiseIn <= 0 || targetRiserIn <= 0) return { risers: 0, riserIn: 0, treads: 0, runIn: 0, stringerIn: 0 }
  const risers = Math.max(1, roundUp(totalRiseIn / targetRiserIn))
  const riserIn = totalRiseIn / risers
  const treads = Math.max(0, risers - 1)
  const runIn = treads * Math.max(0, treadIn)
  return { risers, riserIn, treads, runIn, stringerIn: Math.hypot(totalRiseIn, runIn) }
}

/** 7.4375 → "7 7/16". Rounds to the nearest 1/16 inch. */
export function inchesFraction(value: number): string {
  if (!Number.isFinite(value) || value <= 0) return "0"
  const sixteenths = Math.round(value * 16)
  const whole = Math.floor(sixteenths / 16)
  let rest = sixteenths % 16
  if (rest === 0) return `${whole}`
  let den = 16
  while (rest % 2 === 0) {
    rest /= 2
    den /= 2
  }
  return whole > 0 ? `${whole} ${rest}/${den}` : `${rest}/${den}`
}

function stairs(inputs: ToolInputs): CalcResult {
  const rise = num(inputs, "rise")
  const target = num(inputs, "riser", IRC_STAIR.maxRiserIn)
  const tread = num(inputs, "tread", IRC_STAIR.minTreadIn)
  const width = num(inputs, "width", IRC_STAIR.minWidthIn)
  const headroom = num(inputs, "headroom")
  const stringers = roundUp(num(inputs, "stringers", 3))
  const layout = stairLayout(rise, target, tread)
  const stringerFt = layout.stringerIn / 12
  const stock = STRINGER_STOCK_FT.find((ft) => ft >= stringerFt)
  const flags: string[] = []
  if (layout.riserIn > IRC_STAIR.maxRiserIn + 1e-9) flags.push(`Riser ${inchesFraction(layout.riserIn)} in is over the 7¾ in maximum. Lower the target riser.`)
  if (tread < IRC_STAIR.minTreadIn) flags.push(`Tread ${formatQty(tread, 2)} in is under the 10 in minimum.`)
  if (width < IRC_STAIR.minWidthIn) flags.push(`Width ${formatQty(width, 1)} in is under the 36 in minimum.`)
  if (headroom > 0 && headroom < IRC_STAIR.minHeadroomIn) flags.push(`Headroom ${formatQty(headroom, 1)} in is under the 6 ft 8 in (80 in) minimum.`)
  if (rise > IRC_STAIR.maxRiseBetweenLandingsIn) flags.push("Total rise is over 151 in (12 ft 7 in). The IRC calls for a landing, so this needs two flights.")
  return {
    rows: [
      { label: "Risers", value: `${layout.risers}`, detail: "Every riser the same height, none taller than your target" },
      { label: "Riser height", value: `${inchesFraction(layout.riserIn)} in`, detail: `${formatQty(layout.riserIn, 3)} in exactly` },
      { label: "Treads", value: `${layout.treads}`, detail: "One fewer than the risers; the top floor or deck is the last step" },
      { label: "Total run", value: `${formatQty(layout.runIn, 1)} in`, detail: `${formatQty(layout.runIn / 12, 2)} ft at ${formatQty(tread, 2)} in per tread` },
      { label: "Stringer length", value: `${formatQty(stringerFt, 2)} ft`, detail: `√(rise² + run²) = ${formatQty(layout.stringerIn, 1)} in along the slope` },
      {
        label: "Stringers",
        value: `${stringers}`,
        detail: stock ? `Cut from 2×12 stock at least ${stock} ft long` : "Longer than 20 ft stock. Plan a landing or a different layout.",
      },
      {
        label: "IRC R311.7 flags",
        value: flags.length === 0 ? "None" : `${flags.length}`,
        detail: flags.length === 0 ? `Inside the common limits you entered${headroom > 0 ? "" : " (headroom not checked)"}. Not a code check.` : flags.join(" "),
      },
    ],
    steps: [
      `Risers = ceil(total rise ÷ target) = ceil(${formatQty(rise, 2)} ÷ ${formatQty(target, 2)}) = ${layout.risers}. Riser height = ${formatQty(rise, 2)} ÷ ${layout.risers} = ${formatQty(layout.riserIn, 3)} in.`,
      `Treads = risers − 1 = ${layout.treads}. Total run = ${layout.treads} × ${formatQty(tread, 2)} = ${formatQty(layout.runIn, 1)} in.`,
      `Stringer = √(${formatQty(rise, 1)}² + ${formatQty(layout.runIn, 1)}²) = ${formatQty(layout.stringerIn, 1)} in = ${formatQty(stringerFt, 2)} ft.`,
      "The 2021 IRC (R311.7) limits a residential riser to 7¾ in, sets a 10 in minimum tread, 36 in minimum width, and 6 ft 8 in minimum headroom. Local amendments and nosing rules apply.",
    ],
  }
}

function asphalt(inputs: ToolInputs): CalcResult {
  const length = num(inputs, "length")
  const width = num(inputs, "width")
  const thick = num(inputs, "thickness")
  const density = num(inputs, "density", ASPHALT_LB_PER_CUFT)
  const waste = num(inputs, "waste") / 100
  const base = num(inputs, "base")
  const area = length * width
  const cuFt = cubicFeetFromInches(area, thick)
  const tons = asphaltTons(area, thick, density)
  const order = tons * (1 + waste)
  const baseYd = cubicYards(area, base)
  return {
    rows: [
      { label: "Area", value: `${formatQty(area, 1)} sq ft`, detail: `${formatQty(area / 9, 1)} sq yd` },
      { label: "Asphalt volume", value: `${formatQty(cuFt)} ft³`, detail: `${formatQty(cuFt / 27)} yd³ compacted` },
      { label: "Asphalt", value: `${formatQty(tons)} tons`, detail: `${formatQty(density, 1)} lb per ft³, 2,000 lb tons` },
      { label: `Order (${Math.round(waste * 100)}% waste)`, value: `${formatQty(order)} tons`, detail: "Plants sell by the ton and may have a minimum load" },
      ...(base > 0 ? [{ label: "Gravel base", value: `${formatQty(baseYd)} yd³`, detail: `${formatQty(base, 1)} in, before compaction extra. The gravel calculator adds that and converts to tons.` }] : []),
    ],
    steps: [
      `Cubic feet = ${formatQty(area, 1)} sq ft × (${formatQty(thick, 2)} in ÷ 12) = ${formatQty(cuFt)} ft³.`,
      `Tons = ${formatQty(cuFt)} × ${formatQty(density, 1)} ÷ 2,000 = ${formatQty(tons)}. That is ${formatQty(density * 0.75, 1)} lb per square yard per inch.`,
      `With ${Math.round(waste * 100)}% waste, order ${formatQty(order)} tons. The Iowa DOT manual puts compacted hot mix at about 145 lb per cubic foot; ask the plant for its mix weight.`,
      ...(base > 0 ? [`Gravel base = ${formatQty(area, 1)} × (${formatQty(base, 1)} ÷ 12) ÷ 27 = ${formatQty(baseYd)} yd³.`] : []),
    ],
  }
}

function siding(inputs: ToolInputs): CalcResult {
  const length = num(inputs, "length")
  const width = num(inputs, "width")
  const height = num(inputs, "height")
  const openings = num(inputs, "openings")
  const waste = num(inputs, "waste") / 100
  const perimeter = 2 * (length + width)
  const take = sidingTakeoff(perimeter, height, openings)
  const suggested = sidingOpeningAllowance(perimeter)
  const order = take.net * (1 + waste)
  const wrapRolls = packages(take.wrap, HOUSEWRAP)
  return {
    rows: [
      { label: "Gross wall", value: `${formatQty(take.gross, 1)} sq ft`, detail: `${formatQty(perimeter, 1)} ft of wall × ${formatQty(height, 1)} ft` },
      { label: "Openings subtracted", value: `${formatQty(take.openings, 1)} sq ft`, detail: `The siding estimate would assume about ${suggested} sq ft for this wall` },
      { label: "Net wall", value: `${formatQty(take.net, 1)} sq ft`, detail: `${formatQty(take.net / 100)} squares` },
      { label: `Order siding (${Math.round(waste * 100)}% waste)`, value: `${formatQty(order, 1)} sq ft`, detail: `${formatQty(order / 100)} squares` },
      { label: "Housewrap", value: `${formatQty(take.wrap, 1)} sq ft`, detail: `${wrapRolls} roll${wrapRolls === 1 ? "" : "s"} at 900 sq ft, plus 10%` },
      { label: "Starter", value: `${formatQty(take.starter, 1)} lin ft`, detail: "Along the bottom of every wall" },
      { label: "Trim and J-channel allowance", value: `${formatQty(take.trim, 1)} lin ft`, detail: "Perimeter for corners, plus a third of the opening area" },
      { label: "Siding nails", value: `${take.nails} box${take.nails === 1 ? "" : "es"}`, detail: "About one 5 lb box per 400 sq ft of net siding" },
    ],
    steps: [
      `Gross wall = perimeter × height = ${formatQty(perimeter, 1)} × ${formatQty(height, 1)} = ${formatQty(take.gross, 1)} sq ft.`,
      `Net wall = ${formatQty(take.gross, 1)} − ${formatQty(take.openings, 1)} openings = ${formatQty(take.net, 1)} sq ft, or ${formatQty(take.net / 100)} squares (100 sq ft each).`,
      `With ${Math.round(waste * 100)}% waste, order ${formatQty(order, 1)} sq ft. Housewrap covers the gross wall, behind the openings too.`,
      "Rectangular walls only. Gable triangles, soffit, and frieze are not in this count.",
    ],
  }
}

/** Iowa State Extension: topsoil weighs about 70 lb per cubic foot, and the figure varies widely with moisture and compaction. */
export const TOPSOIL_LB_PER_CUFT = 70

function soil(inputs: ToolInputs): CalcResult {
  const length = num(inputs, "length")
  const width = num(inputs, "width")
  const preset = String(inputs.depthPreset ?? "12")
  const depth = preset === "custom" ? num(inputs, "depth") : Number(preset) || 0
  const bagCuFt = num(inputs, "bagCuFt")
  const waste = num(inputs, "waste") / 100
  const raised = str(inputs, "bed", "raised") !== "garden"
  const area = length * width
  const yards = mulchYards(area, depth)
  const cuFt = yards * 27
  const order = yards * (1 + waste)
  const orderCuFt = order * 27
  const bags = bagCuFt > 0 ? roundUp(orderCuFt / bagCuFt) : 0
  const tons = (cuFt * TOPSOIL_LB_PER_CUFT) / 2000
  return {
    rows: [
      { label: "Bed area", value: `${formatQty(area, 1)} sq ft`, detail: raised ? "Raised bed: use the inside length and width" : "Garden bed: the area you will cover" },
      { label: "Soil volume", value: `${formatQty(yards)} yd³`, detail: `${formatQty(cuFt)} cubic feet at ${formatQty(depth, 1)} in deep` },
      { label: `Order volume (${Math.round(waste * 100)}% extra)`, value: `${formatQty(order)} yd³`, detail: `${formatQty(orderCuFt)} cubic feet. The percentage is an editable allowance for settling.` },
      ...(bagCuFt > 0 ? [{ label: "Bags", value: `${bags}`, detail: `${formatQty(bagCuFt, 2)} ft³ per bag, after the extra, rounded up` }] : []),
      { label: "Topsoil weight, about", value: `${formatQty(tons)} tons`, detail: "About 70 lb per cubic foot. Moisture and compaction change it a lot." },
      ...(raised ? [{ label: "Bed wall height", value: `${Math.round((depth + 1) * 10) / 10}–${Math.round((depth + 2) * 10) / 10} in`, detail: "Leaves 1 to 2 inches at the top for mulch" }] : []),
    ],
    steps: [
      `Cubic feet = ${formatQty(area, 1)} sq ft × (${formatQty(depth, 1)} in ÷ 12) = ${formatQty(cuFt)} ft³.`,
      `Cubic yards = square feet × inches ÷ 324 = ${formatQty(area, 1)} × ${formatQty(depth, 1)} ÷ 324 = ${formatQty(yards)} yd³. This is the same volume math as the mulch calculator.`,
      `A ${Math.round(waste * 100)}% settling allowance brings the order to ${formatQty(order)} yd³${bagCuFt > 0 ? `, or ${bags} bags of ${formatQty(bagCuFt, 2)} ft³` : ""}. Change the percentage for a different mix.`,
      raised
        ? "Iowa State Extension says most plants need at least 6 to 12 inches of soil, and a planting bed should leave 1 to 2 inches of room for mulch."
        : "For a garden bed, depth is the layer of new soil you add on top of what is already there.",
    ],
  }
}
