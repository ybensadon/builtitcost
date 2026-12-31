/**
 * Per-unit installed estimate (phase 1). Pure and synchronous: same input, same output.
 *
 * Method (docs/estimator/README.md):
 *   1. Take the published installed $ per unit for the chosen option (data/estimator/per-unit-ranges.ts).
 *   2. Split it into materials and labor only with published figures (installed minus a published material or
 *      labor cost, or a published labor share). If no split is published, the option stays at the national
 *      installed figure and the result says so.
 *   3. Materials stay at national prices. The labor part is multiplied by the BLS OEWS May 2025 median wage
 *      ratio for the install trade: metro -> state -> national (lib/estimator/location.ts).
 *   4. Low and high are computed separately and rounded to $10 at the end.
 */
import { getRange, rangesFor, type PerUnitRange, type TradeKey } from "@/data/estimator/per-unit-ranges"
import { getEstimatorSource } from "@/data/estimator/sources"
import {
  DEFAULT_OPTION,
  DEFAULT_PAINT_ROOMS,
  FLOORING_LIMITS,
  JOBS,
  PAINTING_LIMITS,
  ROOFING_LIMITS,
  roofLaborRef,
  roofTearOffRef,
  splitInstalled,
} from "./jobs"
import { laborFactor, LOCATION_DATA_INFO, resolveLocation, type ResolvedLocation, type TradeFactor } from "./location"
import {
  EstimateInputError,
  RESULT_VERSION,
  type BasisLevel,
  type EstimateInput,
  type EstimateLineItem,
  type EstimateResult,
  type RoomTypeKey,
} from "./types"

export const DISCLAIMER = "AI-assisted planning estimate, not a quote."

interface Draft {
  lines: EstimateLineItem[]
  quotes: Map<string, Set<string>>
  choices: EstimateResult["choices"]
  assumptions: string[]
  notes: string[]
}

function newDraft(): Draft {
  return { lines: [], quotes: new Map(), choices: [], assumptions: [], notes: [] }
}

function cite(draft: Draft, row: PerUnitRange) {
  const set = draft.quotes.get(row.sourceId) ?? new Set<string>()
  for (const quote of row.evidence) set.add(quote)
  draft.quotes.set(row.sourceId, set)
}

function requireRow(id: string): PerUnitRange {
  const row = getRange(id)
  if (!row) throw new Error("Missing per-unit row " + id)
  return row
}

function finite(value: unknown, field: string, min: number, max: number): number {
  const number = typeof value === "string" ? Number(value.replace(/,/g, "")) : Number(value)
  if (!Number.isFinite(number)) throw new EstimateInputError(field, field + " must be a number.")
  if (number < min || number > max) {
    throw new EstimateInputError(field, field + " must be between " + min.toLocaleString("en-US") + " and " + max.toLocaleString("en-US") + ".")
  }
  return number
}

const BASIS_ORDER: Record<BasisLevel, number> = { metro: 0, state: 1, national: 2 }

class FactorCache {
  private cache = new Map<TradeKey, TradeFactor>()
  private disabled = false
  constructor(private location: ResolvedLocation) {}
  /** The chosen option has no published labor split: keep every line national so the result has one basis. */
  disable() {
    this.disabled = true
  }
  get(trade: TradeKey): TradeFactor {
    let hit = this.cache.get(trade)
    if (!hit) {
      hit = laborFactor(trade, this.disabled ? { status: "none", zip: null, state: null, cbsa: null, label: "" } : this.location)
      if (this.disabled) hit = { ...hit, fallbackReason: "Local labor not applied: the source publishes no labor share for the chosen option." }
      this.cache.set(trade, hit)
    }
    return hit
  }
  all(): TradeFactor[] {
    return [...this.cache.values()]
  }
}

function addMaterials(draft: Draft, id: string, label: string, rate: { low: number; high: number }, quantity: number, unitLabel: string, row: PerUnitRange) {
  draft.lines.push({
    id,
    label,
    kind: "materials",
    low: rate.low * quantity,
    high: rate.high * quantity,
    rate: { ...rate, unitLabel, quantity },
    adjusted: false,
    basis: "national",
    factor: 1,
    sourceIds: [row.sourceId],
  })
}

function addLabor(
  draft: Draft,
  factors: FactorCache,
  id: string,
  label: string,
  rate: { low: number; high: number },
  quantity: number,
  unitLabel: string,
  trade: TradeKey,
  rows: PerUnitRange[],
) {
  const factor = factors.get(trade)
  draft.lines.push({
    id,
    label,
    kind: "labor",
    low: rate.low * quantity * factor.factor,
    high: rate.high * quantity * factor.factor,
    rate: { ...rate, unitLabel, quantity },
    adjusted: factor.level !== "national",
    basis: factor.level,
    factor: factor.factor,
    trade,
    sourceIds: [...new Set(rows.map((row) => row.sourceId))],
  })
}

function addInstalled(draft: Draft, id: string, label: string, rate: { low: number; high: number }, quantity: number, unitLabel: string, row: PerUnitRange) {
  draft.lines.push({
    id,
    label,
    kind: "installed",
    low: rate.low * quantity,
    high: rate.high * quantity,
    rate: { ...rate, unitLabel, quantity },
    adjusted: false,
    basis: "national",
    factor: 1,
    sourceIds: [row.sourceId],
  })
}

const fmt = (value: number) => value.toLocaleString("en-US", { maximumFractionDigits: 0 })

function roofing(input: Extract<EstimateInput, { job: "roofing" }>, factors: FactorCache, draft: Draft) {
  const size = finite(input.size, "size", ROOFING_LIMITS.min, ROOFING_LIMITS.max)
  const optionId = input.option ?? DEFAULT_OPTION.roofing
  const row = rangesFor("roofing", "material-option").find((item) => item.key === optionId)
  if (!row) throw new EstimateInputError("option", "Unknown roofing material " + optionId + ".")
  cite(draft, row)
  draft.choices.push({ id: "option", label: "Material", value: row.key, valueLabel: row.label, isDefault: input.option == null })
  const laborRefId = roofLaborRef(row.key)
  const laborRow = laborRefId ? requireRow(laborRefId) : null
  const split = splitInstalled(row, laborRow)
  if (split && laborRow) {
    cite(draft, laborRow)
    addMaterials(draft, "materials", row.label + " materials", split.material, size, "sq ft of roof", row)
    addLabor(draft, factors, "labor", "Installation labor", split.labor, size, "sq ft of roof", "roofers", [row, laborRow])
  } else {
    factors.disable()
    addInstalled(draft, "installed", row.label + ", installed", row.installed!, size, "sq ft of roof", row)
    draft.notes.push("The source does not publish a labor cost that fits this material's installed range, so a ZIP code does not change it.")
  }
  const tearOff = input.tearOff ?? "one-layer"
  if (tearOff !== "none" && tearOff !== "one-layer") throw new EstimateInputError("tearOff", "tearOff must be none or one-layer.")
  draft.choices.push({ id: "tearOff", label: "Remove the old roof", value: tearOff, valueLabel: tearOff === "none" ? "No (roof over)" : "Yes, one layer", isDefault: input.tearOff == null })
  if (tearOff === "one-layer") {
    const tear = requireRow(roofTearOffRef(row.key))
    cite(draft, tear)
    addLabor(draft, factors, "tear-off", tear.label, tear.labor!, size, "sq ft of roof", "roofers", [tear])
  }
  const decking = input.decking ?? "none"
  if (decking !== "none" && decking !== "replace") throw new EstimateInputError("decking", "decking must be none or replace.")
  draft.choices.push({ id: "decking", label: "Roof decking", value: decking, valueLabel: decking === "none" ? "Keep the decking" : "Replace all decking", isDefault: input.decking == null })
  if (decking === "replace") {
    const deck = requireRow("roofing.decking-replace")
    cite(draft, deck)
    addInstalled(draft, "decking", deck.label, deck.installed!, size, "sq ft of roof", deck)
  }
  draft.assumptions.push(
    "Assumes: " + fmt(size) + " sq ft of roof surface (about " + (Math.round(size / 10) / 10).toLocaleString("en-US") + " roofing squares)" +
      (tearOff === "one-layer" ? ", one layer torn off" : ", installed over the existing roof") +
      (decking === "replace" ? ", all decking replaced." : ", decking kept."),
  )
  draft.assumptions.push("Pitch, stories and roof complexity are not priced: the source publishes no per-sq-ft figure for them.")
  return { size, unit: "sq_ft_roof", unitLabel: "sq ft of roof", display: fmt(size) + " sq ft of roof", option: { id: row.key, label: row.label } }
}

function flooring(input: Extract<EstimateInput, { job: "flooring" }>, factors: FactorCache, draft: Draft) {
  const size = finite(input.size, "size", FLOORING_LIMITS.min, FLOORING_LIMITS.max)
  // Legacy links used mat=tile for the old combined ceramic-or-porcelain option.
  // The 500 sq ft sample job is porcelain, so tile maps to porcelain.
  const optionId = input.option === "tile" ? "porcelain" : (input.option ?? DEFAULT_OPTION.flooring)
  const row = rangesFor("flooring", "material-option").find((item) => item.key === optionId)
  if (!row) throw new EstimateInputError("option", "Unknown flooring material " + optionId + ".")
  cite(draft, row)
  draft.choices.push({ id: "option", label: "Material", value: row.key, valueLabel: row.label, isDefault: input.option == null })
  const split = splitInstalled(row, null)
  if (split) {
    addMaterials(draft, "materials", row.label + " materials", split.material, size, "sq ft of floor", row)
    addLabor(draft, factors, "labor", "Installation labor", split.labor, size, "sq ft of floor", row.trade!, [row])
  } else {
    factors.disable()
    addInstalled(draft, "installed", row.label + ", installed", row.installed!, size, "sq ft of floor", row)
    draft.notes.push("The source does not publish a labor cost that fits this material's installed range, so a ZIP code does not change it.")
  }
  const removal = input.removal ?? "none"
  if (!["none", "carpet", "tile"].includes(removal)) throw new EstimateInputError("removal", "removal must be none, carpet or tile.")
  draft.choices.push({ id: "removal", label: "Remove the old floor", value: removal, valueLabel: removal === "none" ? "No" : removal === "carpet" ? "Remove carpet" : "Remove tile", isDefault: input.removal == null })
  if (removal !== "none") {
    const remove = requireRow("flooring.remove-" + removal)
    cite(draft, remove)
    addLabor(draft, factors, "removal", remove.label, remove.labor!, size, "sq ft of floor", remove.trade!, [remove])
  }
  const subfloor = input.subfloor ?? "none"
  if (subfloor !== "none" && subfloor !== "replace") throw new EstimateInputError("subfloor", "subfloor must be none or replace.")
  draft.choices.push({ id: "subfloor", label: "Subfloor", value: subfloor, valueLabel: subfloor === "none" ? "Keep the subfloor" : "Replace the subfloor", isDefault: input.subfloor == null })
  if (subfloor === "replace") {
    const sub = requireRow("flooring.subfloor-replace")
    cite(draft, sub)
    addInstalled(draft, "subfloor", sub.label, sub.installed!, size, "sq ft of floor", sub)
  }
  draft.assumptions.push(
    "Assumes: " + fmt(size) + " sq ft of " + row.label.toLowerCase() +
      (removal === "none" ? ", no removal of the old floor" : ", old " + removal + " removed") +
      (subfloor === "replace" ? ", subfloor replaced." : ", subfloor kept."),
  )
  return { size, unit: "sq_ft_floor", unitLabel: "sq ft of floor", display: fmt(size) + " sq ft of floor", option: { id: row.key, label: row.label } }
}

function interpolateRoom(floorSqFt: number, scope: "walls" | "walls-trim-ceiling"): { low: number; high: number; rows: PerUnitRange[] } {
  const rows = rangesFor("painting", "room-size")
    .filter((row) => row.scope === scope)
    .sort((a, b) => a.floorSqFt! - b.floorSqFt!)
  for (let i = 0; i < rows.length; i++) {
    const row = rows[i]
    if (floorSqFt === row.floorSqFt) return { low: row.installed!.low, high: row.installed!.high, rows: [row] }
    const next = rows[i + 1]
    if (next && floorSqFt > row.floorSqFt! && floorSqFt < next.floorSqFt!) {
      const t = (floorSqFt - row.floorSqFt!) / (next.floorSqFt! - row.floorSqFt!)
      return {
        low: row.installed!.low + t * (next.installed!.low - row.installed!.low),
        high: row.installed!.high + t * (next.installed!.high - row.installed!.high),
        rows: [row, next],
      }
    }
  }
  throw new EstimateInputError("roomSizes", "Each room must be 100 to 400 sq ft of floor.")
}

function painting(input: Extract<EstimateInput, { job: "painting" }>, factors: FactorCache, draft: Draft) {
  const share = requireRow("painting.labor-share")
  let low = 0
  let high = 0
  let roomCount = 0
  const used: PerUnitRange[] = []
  let display = ""
  if (input.mode === "rooms") {
    const rooms = input.rooms && Object.keys(input.rooms).length ? input.rooms : DEFAULT_PAINT_ROOMS
    const parts: string[] = []
    for (const [key, raw] of Object.entries(rooms)) {
      const count = finite(raw, "rooms." + key, 0, PAINTING_LIMITS.maxRooms)
      if (!Number.isInteger(count)) throw new EstimateInputError("rooms." + key, "Room counts must be whole numbers.")
      if (count === 0) continue
      const row = rangesFor("painting", "room-type").find((item) => item.key === key)
      if (!row) throw new EstimateInputError("rooms." + key, "Unknown room type " + key + ".")
      used.push(row)
      low += row.installed!.low * count
      high += row.installed!.high * count
      roomCount += count
      parts.push(count + " " + row.label.toLowerCase() + (count > 1 ? " rooms" : ""))
    }
    if (roomCount < 1 || roomCount > PAINTING_LIMITS.maxRooms) throw new EstimateInputError("rooms", "Choose 1 to " + PAINTING_LIMITS.maxRooms + " rooms.")
    display = roomCount + (roomCount === 1 ? " room" : " rooms")
    draft.choices.push({ id: "rooms", label: "Rooms", value: Object.entries(rooms).map(([k, v]) => k + ":" + v).join(","), valueLabel: parts.join(", "), isDefault: !input.rooms || !Object.keys(input.rooms).length })
    draft.assumptions.push("Assumes: " + parts.join(", ") + ", at HomeGuide's average price per room type; what is painted in each room follows those averages.")
  } else if (input.mode === "room-size") {
    const sizes = Array.isArray(input.roomSizes) ? input.roomSizes : []
    if (sizes.length < 1 || sizes.length > PAINTING_LIMITS.maxRooms) throw new EstimateInputError("roomSizes", "Enter 1 to " + PAINTING_LIMITS.maxRooms + " rooms.")
    const scope = input.scope ?? "walls-trim-ceiling"
    if (scope !== "walls" && scope !== "walls-trim-ceiling") throw new EstimateInputError("scope", "scope must be walls or walls-trim-ceiling.")
    sizes.forEach((raw, index) => {
      const sqft = finite(raw, "roomSizes[" + index + "]", PAINTING_LIMITS.minRoomSqFt, PAINTING_LIMITS.maxRoomSqFt)
      const hit = interpolateRoom(sqft, scope)
      low += hit.low
      high += hit.high
      used.push(...hit.rows)
    })
    roomCount = sizes.length
    display = roomCount + (roomCount === 1 ? " room" : " rooms")
    draft.choices.push({ id: "scope", label: "What to paint", value: scope, valueLabel: scope === "walls" ? "Walls only" : "Walls, trim and ceiling", isDefault: input.scope == null })
    draft.choices.push({ id: "roomSizes", label: "Room sizes", value: sizes.join(","), valueLabel: sizes.map((s) => fmt(Number(s)) + " sq ft").join(", "), isDefault: false })
    draft.assumptions.push(
      "Assumes: " + display + " (" + sizes.map((s) => fmt(Number(s))).join(", ") + " sq ft of floor), " +
        (scope === "walls" ? "walls only" : "walls, trim and ceiling") +
        ". Sizes between HomeGuide's published room sizes are interpolated between the two nearest sizes.",
    )
  } else {
    throw new EstimateInputError("mode", "mode must be rooms or room-size.")
  }
  for (const row of used) cite(draft, row)
  const high10 = input.highCeilings === true
  draft.choices.push({ id: "highCeilings", label: "Ceilings higher than 10 ft", value: String(high10), valueLabel: high10 ? "Yes" : "No", isDefault: input.highCeilings == null })
  if (high10) {
    const mult = requireRow("painting.ceiling-over-10-ft")
    cite(draft, mult)
    low *= mult.multiplier!.low
    high *= mult.multiplier!.high
    draft.assumptions.push("Ceilings over 10 ft: +10% (low) to +50% (high), as published.")
  } else {
    draft.assumptions.push("Ceilings 10 ft or lower.")
  }
  // Published labor share 70%-85%: the midpoint (77.5%) splits both ends so materials stay ordered low <= high.
  cite(draft, share)
  const laborShare = (share.laborShare!.low + share.laborShare!.high) / 2
  const perRoom = { low: low / roomCount, high: high / roomCount }
  addMaterials(draft, "materials", "Paint and supplies", { low: perRoom.low * (1 - laborShare), high: perRoom.high * (1 - laborShare) }, roomCount, "room", share)
  addLabor(draft, factors, "labor", "Painting labor", { low: perRoom.low * laborShare, high: perRoom.high * laborShare }, roomCount, "room", "painters", [share, ...used])
  draft.assumptions.push("Labor is taken as 77.5% of the total, the midpoint of HomeGuide's published 70% to 85%.")
  draft.notes.push("Some painters charge a $250 to $500 minimum project fee (HomeGuide).")
  return { size: roomCount, unit: "room", unitLabel: "room", display, option: null }
}

function roundTen(value: number): number {
  return Math.round(value / 10) * 10
}

function basisLine(level: BasisLevel, reason: EstimateResult["basis"]["reason"], location: ResolvedLocation, trades: TradeFactor[], wageRef: string): string {
  if (reason === "no-location") return "AI-assisted national average planning estimate. Enter a ZIP code for local labor."
  if (reason === "location-not-found") return "AI-assisted national average planning estimate (location not found). Enter a 5-digit ZIP code for local labor."
  if (reason === "no-labor-split") {
    return "AI-assisted national average planning estimate. The source publishes no labor share for this option, so local labor is not applied. Not a quote."
  }
  if (reason === "no-wage-data") {
    return "AI-assisted national average planning estimate. BLS does not publish wages for this trade in " + (location.state?.name ?? "this area") + ". Not a quote."
  }
  if (level === "metro") {
    const where = location.status === "zip" ? "ZIP " + location.zip + " (" + location.cbsa!.title + ")" : location.label
    return "AI-assisted local planning estimate for " + where + ". Labor adjusted using " + wageRef + " BLS wages for the metro area; materials at national average prices. Not a quote."
  }
  const why = trades.find((trade) => trade.level === "state")?.fallbackReason ?? ""
  let detail = ""
  if (why.includes("metro area.") && why.startsWith("BLS does not publish")) detail = " (metro data not published for this trade)"
  else if (why.includes("micropolitan")) detail = " (BLS publishes metro areas only; this is a micropolitan area)"
  else if (why.startsWith("This ZIP is not in a metro area")) detail = " (this ZIP is not in a metro area)"
  else if (why.startsWith("No metro area found")) detail = " (no metro area found for this city)"
  return "AI-assisted planning estimate for " + location.state!.name + ". Labor adjusted using " + wageRef + " BLS state wages" + detail + "; materials at national average prices. Not a quote."
}

const LONG_DATE = (iso: string) =>
  new Date(iso + "T12:00:00Z").toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric", timeZone: "UTC" })

export function estimate(input: EstimateInput): EstimateResult {
  if (!input || typeof input !== "object" || !("job" in input) || !JOBS[input.job as keyof typeof JOBS]) {
    throw new EstimateInputError("job", "job must be roofing, painting or flooring.")
  }
  const location = resolveLocation(input.location)
  const factors = new FactorCache(location)
  const draft = newDraft()
  const sized =
    input.job === "roofing" ? roofing(input, factors, draft) : input.job === "flooring" ? flooring(input, factors, draft) : painting(input, factors, draft)
  const meta = JOBS[input.job]

  const sum = (kind: EstimateLineItem["kind"], end: "low" | "high") =>
    draft.lines.filter((line) => line.kind === kind).reduce((total, line) => total + line[end], 0)
  const rawLow = draft.lines.reduce((total, line) => total + line.low, 0)
  const rawHigh = draft.lines.reduce((total, line) => total + line.high, 0)

  const laborLines = draft.lines.filter((line) => line.kind === "labor")
  const mainHasSplit = draft.lines.some((line) => line.id === "labor")
  let level: BasisLevel = "national"
  let reason: EstimateResult["basis"]["reason"]
  if (location.status === "none") reason = "no-location"
  else if (location.status === "not_found") reason = "location-not-found"
  else if (!mainHasSplit) reason = "no-labor-split"
  else {
    level = laborLines.reduce<BasisLevel>((worst, line) => (BASIS_ORDER[line.basis] > BASIS_ORDER[worst] ? line.basis : worst), "metro")
    reason = level === "national" ? "no-wage-data" : "local-labor"
  }
  const trades = factors.all()
  const wageRef = LOCATION_DATA_INFO.wageReference

  const sources = [...draft.quotes.entries()].map(([id, quotes]) => {
    const source = getEstimatorSource(id)!
    return { id, publisher: source.publisher, title: source.title, url: source.url, retrieved: source.retrieved, quotes: [...quotes] }
  })
  const pricesAsOf = sources.map((source) => source.retrieved).sort().at(-1) ?? ""
  const publishers = [...new Set(sources.map((source) => source.publisher))].join(", ")

  const lineItems = draft.lines.map((line) => ({ ...line, low: roundTen(line.low), high: roundTen(line.high) }))
  if (location.note) draft.notes.push(location.note)

  return {
    version: RESULT_VERSION,
    job: input.job,
    jobLabel: meta.label,
    searchPhrase: meta.searchPhrase,
    pagePath: meta.pagePath,
    size: { value: sized.size, unit: sized.unit, unitLabel: sized.unitLabel, display: sized.display },
    option: sized.option,
    choices: draft.choices,
    currency: "USD",
    low: roundTen(rawLow),
    high: roundTen(rawHigh),
    perUnit: {
      low: Math.round((rawLow / sized.size) * 100) / 100,
      high: Math.round((rawHigh / sized.size) * 100) / 100,
      unit: sized.unit,
      unitLabel: sized.unitLabel,
    },
    split: {
      materials: { low: roundTen(sum("materials", "low")), high: roundTen(sum("materials", "high")) },
      labor: { low: roundTen(sum("labor", "low")), high: roundTen(sum("labor", "high")) },
      installedNoSplit: { low: roundTen(sum("installed", "low")), high: roundTen(sum("installed", "high")) },
    },
    lineItems,
    basis: { level, reason, trades, wageReference: wageRef },
    location,
    assumptions: draft.assumptions,
    notes: draft.notes,
    labels: {
      disclaimer: DISCLAIMER,
      basisLine: basisLine(level, reason, location, trades, wageRef),
      priceDate: "Per-unit ranges read " + LONG_DATE(pricesAsOf) + " (" + publishers + "). Wages: BLS OEWS " + wageRef + ".",
    },
    sources,
    pricesAsOf,
  }
}

export type { EstimateInput, EstimateResult, RoomTypeKey }
