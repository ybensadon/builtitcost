import { KITCHEN_TRADES, NATIONAL_WAGES, STATE_WAGES, type KitchenTrade } from "@/data/bls-oews-kitchen-labor-index-2025"
import { projectMeta } from "@/data/projects"
import { PRICE_AS_OF, type Tier } from "@/data/prices"
import { ZIP3_STATE_RANGES } from "@/data/zip3-state"
import { computeEstimate, createInput, defaultFloorMaterial, kitchenCabinetRunFt, measureInput } from "@/lib/estimate"
import { formatMoney, money } from "@/lib/format"
import type { EstimateInput, EstimateLine, FloorMaterial, LineEdit, ProjectType } from "@/lib/types"
import type { CalcResult, ToolInputs } from "@/lib/calculators"

/**
 * Kitchen remodel cost calculator. Materials and the full-replace labor range come from the same
 * computeEstimate path as /kitchen-remodel-cost, so the two cannot drift. Only labor moves with the state,
 * through a BLS OEWS wage index. Permits, the contingency, and the optional allowances are HomeGuide's
 * kitchen remodel figures (homeguide-kitchen, December 31, 2025).
 */

/** HomeGuide: "Kitchen remodeling permits cost $500 to $1,500". Likely is the midpoint of that range. */
export const KITCHEN_PERMITS = { low: 500, likely: 1000, high: 1500 }
/** HomeGuide: "Add at least 5% when calculating your expected costs to account for unexpected issues". */
export const KITCHEN_CONTINGENCY = 0.05
/** HomeGuide allowances, used only when the matching toggle is on. Likely is the midpoint of each cited range. */
export const KITCHEN_ALLOWANCES = {
  appliances: {
    label: "Appliances allowance",
    low: 2500,
    likely: 4650,
    high: 6800,
    detail: "HomeGuide: a matching dishwasher, microwave, range, and refrigerator, $2,500–$6,800 installed.",
  },
  lighting: {
    label: "Lighting and electrical allowance",
    low: 700,
    likely: 1175,
    high: 1650,
    detail: "HomeGuide: a new recessed lighting system with 6 can lights, $700–$1,650. Replacing fixtures on existing wiring is $80–$350 each.",
  },
  plumbing: {
    label: "Plumbing relocation allowance",
    low: 450,
    likely: 1125,
    high: 1800,
    detail: "HomeGuide: new plumbing pipes, $450–$1,800 per fixture. One fixture, no gas line (HomeGuide: $350–$2,000 for a new gas line).",
  },
} as const

export type KitchenSize = "small" | "typical" | "large" | "custom"
export type KitchenLayout = "galley" | "l-shape" | "u-shape" | "island"
export type CabinetScope = "replace" | "reface" | "keep"
export type CounterChoice = "tier" | "laminate" | "butcher" | "quartz" | "none"

export interface KitchenRemodelOptions {
  lengthFt: number
  widthFt: number
  tier: Tier
  layout: KitchenLayout
  /** Typed base cabinet run. 0 or null uses the perimeter rule from the kitchen materials list. */
  cabinetRunFt?: number | null
  state?: string
  zip?: string
  cabinets: CabinetScope
  counter: CounterChoice
  flooring: boolean
  floorMaterial?: FloorMaterial | "tier"
  backsplash: boolean
  sinkFaucet: boolean
  appliances: boolean
  lightingElectrical: boolean
  plumbingRelocation: boolean
  /** Test fixture: use this labor index instead of the BLS state index. */
  laborIndex?: number
}

export interface Range3 {
  low: number
  likely: number
  high: number
}

export interface StateLaborIndex {
  /** Two-letter code, or "national". */
  code: string
  name: string
  index: number
  /** Where the state came from. */
  from: "zip" | "state" | "national"
  zip3?: string
  wages: { key: KitchenTrade; label: string; code: string; state: number; national: number }[]
  dropped: string[]
}

export interface KitchenRemodelCost {
  floorArea: number
  runFt: number
  lines: EstimateLine[]
  materials: number
  labor: Range3 & { baseLow: number; baseHigh: number; deductions: { label: string; low: number; high: number }[] }
  permits: Range3
  contingency: number
  allowances: (Range3 & { label: string; detail: string })[]
  total: Range3
  state: StateLaborIndex
}

export const KITCHEN_SIZES: Record<Exclude<KitchenSize, "custom">, { length: number; width: number; label: string }> = {
  small: projectMeta("kitchen").typical[0],
  typical: projectMeta("kitchen").typical[1],
  large: projectMeta("kitchen").typical[2],
}

export function zipToState(zip: string | undefined): string | null {
  const digits = (zip ?? "").trim()
  if (!/^\d{5}$/.test(digits)) return null
  const prefix = Number(digits.slice(0, 3))
  const match = ZIP3_STATE_RANGES.find(([first, last]) => prefix >= first && prefix <= last)
  return match && STATE_WAGES[match[2]] ? match[2] : null
}

function mean(values: number[]): number {
  return values.reduce((sum, value) => sum + value, 0) / values.length
}

/**
 * State composite = unweighted mean of the published H_MEDIAN wages for the four trades. The national
 * composite uses the same trades, so a trade BLS does not publish for a state is dropped from both sides.
 */
export function stateLaborIndex(state?: string, zip?: string): StateLaborIndex {
  const fromZip = zipToState(zip)
  const code = fromZip ?? (state && STATE_WAGES[state] ? state : "national")
  const from: StateLaborIndex["from"] = fromZip ? "zip" : code === "national" ? "national" : "state"
  const zip3 = fromZip ? (zip ?? "").trim().slice(0, 3) : undefined
  if (code === "national") {
    return {
      code,
      name: "National",
      index: 1,
      from,
      wages: KITCHEN_TRADES.map((trade) => ({ ...trade, state: NATIONAL_WAGES[trade.key]!, national: NATIONAL_WAGES[trade.key]! })),
      dropped: [],
    }
  }
  const row = STATE_WAGES[code]
  const wages: StateLaborIndex["wages"] = []
  const dropped: string[] = []
  for (const trade of KITCHEN_TRADES) {
    const stateWage = row.wages[trade.key]
    const nationalWage = NATIONAL_WAGES[trade.key]
    if (stateWage == null || nationalWage == null) dropped.push(trade.label)
    else wages.push({ ...trade, state: stateWage, national: nationalWage })
  }
  const index = wages.length ? mean(wages.map((item) => item.state)) / mean(wages.map((item) => item.national)) : 1
  return { code, name: row.name, index: Math.round(index * 1000) / 1000, from, zip3, wages, dropped }
}

const CABINET_LINES = ["cabinet-base", "cabinet-wall", "cabinet-hardware"]
const BACKSPLASH_LINES = ["backsplash", "backsplash-thinset", "backsplash-grout"]
const FLOOR_LINES = ["kitchen-floor", "kitchen-floor-thinset", "kitchen-floor-grout", "kitchen-floor-underlayment", "kitchen-floor-pad"]
const SINK_LINES = ["sink", "faucet", "supply"]

/** A component project's labor range, national, for the same room and run. */
function componentLabor(type: ProjectType, base: Partial<EstimateInput>): { low: number; high: number } {
  const estimate = computeEstimate(createInput(type, { ...base, regionId: "national", useSketch: false }))
  return { low: estimate.laborLow, high: estimate.laborHigh }
}

export function kitchenRemodelCost(options: KitchenRemodelOptions): KitchenRemodelCost {
  const { lengthFt, widthFt, tier } = options
  const floorMaterial =
    !options.floorMaterial || options.floorMaterial === "tier" ? defaultFloorMaterial("kitchen", tier) : options.floorMaterial
  const edits: Record<string, LineEdit> = {}
  const remove = (ids: string[]) => ids.forEach((id) => (edits[id] = { removed: true }))
  if (options.cabinets !== "replace") remove(CABINET_LINES)
  if (options.counter === "none") remove(["countertop"])
  else if (options.counter !== "tier") edits.countertop = { materialId: `counter-${options.counter}` }
  if (!options.backsplash) remove(BACKSPLASH_LINES)
  if (!options.flooring) remove(FLOOR_LINES)
  if (!options.sinkFaucet) remove(SINK_LINES)

  const typedRun = options.cabinetRunFt && options.cabinetRunFt > 0 ? options.cabinetRunFt : null
  const includeIsland = options.layout === "island"
  const input = createInput("kitchen", {
    useSketch: false,
    lengthFt,
    widthFt,
    tier,
    regionId: "national",
    includeIsland,
    cabinetRunFt: typedRun,
    floorMaterial,
    edits,
  })
  const estimate = computeEstimate(input)
  const runFt = kitchenCabinetRunFt(input, measureInput(input))
  const shared: Partial<EstimateInput> = { lengthFt, widthFt, heightFt: input.heightFt, tier, cabinetRunFt: runFt, includeIsland }

  const lines = [...estimate.lines]
  if (options.cabinets === "reface") {
    const reface = computeEstimate(createInput("cabinets", { ...shared, variant: "reface", regionId: "national", useSketch: false }))
    lines.push(...reface.lines.map((line) => ({ ...line, id: `reface-${line.id}`, category: `Cabinet refacing: ${line.category}` })))
  }
  const materials = money(lines.reduce((sum, line) => sum + line.lineTotal, 0))

  const deductions: { label: string; low: number; high: number }[] = []
  if (options.cabinets === "keep") deductions.push({ label: "Cabinets kept: cabinet labor per door and drawer front", ...componentLabor("cabinets", { ...shared, variant: "doors" }) })
  if (options.counter === "none") deductions.push({ label: "No new counter: counter labor per sq ft", ...componentLabor("counters", shared) })
  if (!options.backsplash) deductions.push({ label: "No backsplash: backsplash labor per sq ft", ...componentLabor("backsplash", { ...shared, variant: "field" }) })
  if (!options.flooring) deductions.push({ label: "No new floor: flooring labor per sq ft", ...componentLabor("flooring", shared) })

  const looked = stateLaborIndex(options.state, options.zip)
  const state = options.laborIndex && options.laborIndex > 0 ? { ...looked, index: options.laborIndex } : looked
  const netLow = Math.max(0, estimate.laborLow - deductions.reduce((sum, item) => sum + item.low, 0))
  const netHigh = Math.max(netLow, estimate.laborHigh - deductions.reduce((sum, item) => sum + item.high, 0))
  const laborLow = money(netLow * state.index)
  const laborHigh = money(netHigh * state.index)
  const labor = {
    low: laborLow,
    likely: money((laborLow + laborHigh) / 2),
    high: laborHigh,
    baseLow: estimate.laborLow,
    baseHigh: estimate.laborHigh,
    deductions,
  }

  const noPermitWork = options.cabinets === "keep" && !options.lightingElectrical && !options.plumbingRelocation
  const permits = noPermitWork ? { low: 0, likely: 0, high: 0 } : { ...KITCHEN_PERMITS }
  const contingency = money(KITCHEN_CONTINGENCY * (materials + labor.likely + permits.likely))
  const allowances = [
    ...(options.appliances ? [KITCHEN_ALLOWANCES.appliances] : []),
    ...(options.lightingElectrical ? [KITCHEN_ALLOWANCES.lighting] : []),
    ...(options.plumbingRelocation ? [KITCHEN_ALLOWANCES.plumbing] : []),
  ].map((item) => ({ ...item }))
  const sum = (key: keyof Range3) =>
    money(materials + labor[key] + permits[key] + contingency + allowances.reduce((total, item) => total + item[key], 0))

  return {
    floorArea: estimate.floorArea,
    runFt,
    lines,
    materials,
    labor,
    permits,
    contingency,
    allowances,
    total: { low: sum("low"), likely: sum("likely"), high: sum("high") },
    state,
  }
}

// ---------------------------------------------------------------------------
// Tool page adapter: runTool("kitchen-remodel", inputs)
// ---------------------------------------------------------------------------

function text(inputs: ToolInputs, key: string, fallback: string): string {
  const value = inputs[key]
  return typeof value === "string" && value ? value : typeof value === "number" ? String(value) : fallback
}

function number(inputs: ToolInputs, key: string, fallback = 0): number {
  const value = Number(inputs[key])
  return Number.isFinite(value) && value > 0 ? value : fallback
}

function oneOf<T extends string>(value: string, allowed: readonly T[], fallback: T): T {
  return (allowed as readonly string[]).includes(value) ? (value as T) : fallback
}

const TIER_LABEL: Record<Tier, string> = { budget: "Budget", midrange: "Mid-range", premium: "Premium" }

export function kitchenOptionsFromInputs(inputs: ToolInputs): KitchenRemodelOptions {
  const size = oneOf(text(inputs, "size", "typical"), ["small", "typical", "large", "custom"] as const, "typical")
  const preset = size === "custom" ? null : KITCHEN_SIZES[size]
  const yes = (key: string, fallback: "yes" | "no") => text(inputs, key, fallback) === "yes"
  return {
    lengthFt: preset ? preset.length : number(inputs, "length", 12),
    widthFt: preset ? preset.width : number(inputs, "width", 14),
    tier: oneOf(text(inputs, "tier", "midrange"), ["budget", "midrange", "premium"] as const, "midrange"),
    layout: oneOf(text(inputs, "layout", "island"), ["galley", "l-shape", "u-shape", "island"] as const, "island"),
    cabinetRunFt: number(inputs, "cabinetRunFt", 0) || null,
    state: text(inputs, "state", "national"),
    zip: text(inputs, "zip", ""),
    cabinets: oneOf(text(inputs, "cabinets", "replace"), ["replace", "reface", "keep"] as const, "replace"),
    counter: oneOf(text(inputs, "counterMaterial", "tier"), ["tier", "laminate", "butcher", "quartz", "none"] as const, "tier"),
    flooring: yes("flooring", "yes"),
    floorMaterial: oneOf(text(inputs, "floorMaterial", "tier"), ["tier", "lvp", "laminate", "engineered", "tile", "carpet"] as const, "tier"),
    backsplash: yes("backsplash", "yes"),
    sinkFaucet: yes("sinkFaucet", "yes"),
    appliances: yes("appliances", "no"),
    lightingElectrical: yes("lightingElectrical", "no"),
    plumbingRelocation: yes("plumbingRelocation", "no"),
  }
}

const range = (low: number, high: number) => (low === high ? formatMoney(low) : `${formatMoney(low)}–${formatMoney(high)}`)
const wage = (n: number) => formatMoney(n, 2)
function qty(n: number): string {
  return n.toLocaleString("en-US", { maximumFractionDigits: 2 })
}

export const KITCHEN_DISCLAIMER = "AI-assisted planning estimate from cited public sources, not a quote."

export function kitchenRemodelTool(inputs: ToolInputs): CalcResult {
  const options = kitchenOptionsFromInputs(inputs)
  const result = kitchenRemodelCost(options)
  const { labor, permits, state, total } = result
  const tierLabel = TIER_LABEL[options.tier]
  const area = qty(result.floorArea)
  const stateLabel =
    state.from === "zip" ? `${state.name}, from ZIP prefix ${state.zip3}` : state.from === "state" ? state.name : "National"
  const wageList = state.wages
    .map((item) => (state.code === "national" ? `${item.label.toLowerCase()} ${wage(item.national)}` : `${item.label.toLowerCase()} ${wage(item.state)} (U.S. ${wage(item.national)})`))
    .join(", ")
  const indexText = state.index.toFixed(state.code === "national" ? 2 : 3)
  const deducted = labor.deductions.length > 0
  const groups: { label: string; low: number; likely: number; high: number; detail: string }[] = [
    {
      label: "Materials",
      low: result.materials,
      likely: result.materials,
      high: result.materials,
      detail: `${PRICE_AS_OF} national price file, ${tierLabel.toLowerCase()} tier. Low, likely, and high are the same because the file has one unit price per tier.`,
    },
    {
      label: "Labor",
      ...labor,
      detail: `${tierLabel} kitchen labor for ${area} sq ft of floor${deducted ? ", less the scopes you turned off" : ""}, × ${indexText} state labor index. Likely is the midpoint.`,
    },
    {
      label: "Permits",
      ...permits,
      detail:
        permits.high === 0
          ? "Set to $0 because cabinets, wiring, and plumbing stay as they are. Some cities still require a permit; ask your building department."
          : "HomeGuide: $500–$1,500. Likely is the midpoint. Angi lists $460–$2,770.",
    },
    {
      label: "Contingency (5%)",
      low: result.contingency,
      likely: result.contingency,
      high: result.contingency,
      detail: "5% of materials + likely labor + likely permits. HomeGuide says to add at least 5% for unexpected issues.",
    },
    ...result.allowances.map((item) => ({ ...item })),
  ]

  const rows = [
    ...groups.map((group) => ({
      label: group.label,
      value: range(group.low, group.high),
      detail: group.low === group.high ? group.detail : `Likely ${formatMoney(group.likely)}. ${group.detail}`,
    })),
    { label: "Total", value: range(total.low, total.high), detail: `Likely ${formatMoney(total.likely)}. ${KITCHEN_DISCLAIMER}` },
    {
      label: "State labor index",
      value: indexText,
      detail: `${stateLabel}. BLS OEWS May 2025 median hourly wages: ${wageList}.${state.dropped.length ? ` BLS does not publish a ${state.name} median for ${state.dropped.join(" or ").toLowerCase()}, so it is left out of both the state and the U.S. average.` : ""}`,
    },
  ]

  const steps = [
    `Room: ${qty(options.lengthFt)} × ${qty(options.widthFt)} ft = ${area} sq ft. Base cabinet run: ${qty(result.runFt)} ft${options.cabinetRunFt ? " (typed)" : ", 42% of the room perimeter, 6 to 36 ft"}${options.layout === "island" ? ", plus 18 sq ft of counter for the island" : ""}.`,
    `Materials: the same takeoff as the kitchen remodel cost page, with waste, package rounding, and ${PRICE_AS_OF} national prices: ${formatMoney(result.materials)}.${options.cabinets === "reface" ? " Refacing uses doors, drawer fronts, hinges, pulls, veneer, and end panels instead of new cabinet boxes." : ""}`,
    `Labor: ${formatMoney(labor.baseLow)}–${formatMoney(labor.baseHigh)} for a full replace${deducted ? `, less ${labor.deductions.map((item) => `${formatMoney(item.low)}–${formatMoney(item.high)} (${item.label.toLowerCase()})`).join(", ")}` : ""}, × ${indexText} = ${range(labor.low, labor.high)}. Likely ${formatMoney(labor.likely)}.`,
    `State labor index: the mean of the published median hourly wages for carpenters, electricians, plumbers, and tile setters in ${state.code === "national" ? "the U.S." : state.name}, divided by the same mean for the U.S. Materials do not change with the state.`,
    `Permits ${range(permits.low, permits.high)}, likely ${formatMoney(permits.likely)}. Contingency: 5% × (${formatMoney(result.materials)} + ${formatMoney(labor.likely)} + ${formatMoney(permits.likely)}) = ${formatMoney(result.contingency)}, added to the low, likely, and high totals.`,
    `Total: ${range(total.low, total.high)}, likely ${formatMoney(total.likely)}. This is higher than the kitchen remodel cost page’s materials plus labor because permits and the contingency are added.`,
  ]

  return {
    rows,
    steps,
    note: KITCHEN_DISCLAIMER,
    tables: [
      {
        caption: "Kitchen remodel cost by group: low, likely, and high",
        headers: ["Cost group", "Low", "Likely", "High"],
        rows: [
          ...groups.map((group) => [group.label, formatMoney(group.low), formatMoney(group.likely), formatMoney(group.high)]),
          ["Total", formatMoney(total.low), formatMoney(total.likely), formatMoney(total.high)],
        ],
      },
      {
        caption: "Materials list with waste counted",
        headers: ["Item", "Net", "Billed, with waste", "Unit price", "Line total"],
        rows: result.lines.map((line) => [
          line.name,
          `${qty(line.netQuantity)} ${line.unit}`,
          `${qty(line.billedQuantity)} ${line.unit}${line.packages != null && line.packageLabel && line.packageCoverage !== 1 ? ` (${line.packages} ${line.packageLabel})` : ""}`,
          formatMoney(line.unitPrice),
          formatMoney(line.lineTotal),
        ]),
      },
    ],
  }
}
