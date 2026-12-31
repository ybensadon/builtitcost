/**
 * Pure UI logic for the phase 2 estimator (DESIGN.md sections 3-9 and 15). Client-safe: imports types only,
 * never the engine or its ZIP table. Every dollar figure shown comes from the engine result or the catalog.
 *
 * Rules kept here (each has a test in tests/estimator-ui.test.ts):
 * - No default size is ever shown as if the visitor entered it (section 15.3 conflict 1). The size box starts
 *   empty, and canEstimate() is false until the visitor types a size, uses a helper, follows a link with a size,
 *   or comes back to inputs they saved themselves. Until then the result slot shows the catalog's sourced
 *   national per-unit range (referenceRange()).
 * - Unsourced details never reach the engine and never move the number. They show only as display-only
 *   "Possible extras (not in the range)" lines with no dollar figure (possibleExtras()).
 */
import type { CatalogOption, JobCatalog } from "./jobs"
import type { EstimateResult, RoomTypeKey } from "./types"

export type JobId = "roofing" | "painting" | "flooring"

/** Where the size in the box came from. null = nothing entered yet (the box is empty). */
export type SizeSource = "typed" | "helper" | "url" | "saved" | null

export interface RoomRow {
  type: RoomTypeKey
  length: string
  width: string
}

export interface UiState {
  job: JobId
  sizeText: string
  sizeSource: SizeSource
  /** Roofing and flooring material id; painting room type when no room list is used. */
  option: string
  /** Engine detail choices (tearOff, decking, removal, subfloor, scope, highCeilings). */
  details: Record<string, string>
  /** Display-only details: noted, never priced, never sent to the engine. */
  noted: Record<string, string>
  zip: string
  city: string
  state: string
  locMode: "zip" | "city"
  /** Painting room list from the helper (null = rooms are counted, all of the chosen type). */
  rooms: RoomRow[] | null
  /** Flooring rooms used by the helper, kept for the "Per room" tile. */
  floorRooms: number
}

// ------------------------------------------------------------------------------------------- display-only details

export interface NotedField {
  id: string
  label: string
  kind: "seg" | "count"
  choices?: { id: string; label: string; small?: string }[]
  default: string
  hint?: string
  max?: number
  /** Possible-extras line for a value, or null when nothing should be listed. Never a dollar figure. */
  extra: (value: string) => string | null
  /** "We assumed" row text when the default is in use. */
  assumed?: string
}

/** G7: roofing details with no sourced per-unit number (engine hidden[]: pitch, stories, complexity, skylights-chimneys, tear-off-second-layer). */
export const NOTED_FIELDS: Record<JobId, NotedField[]> = {
  roofing: [
    {
      id: "steep",
      label: "How steep is the roof?",
      kind: "seg",
      default: "standard",
      hint: "Can you walk on it comfortably? That's Low or Standard.",
      choices: [
        { id: "low", label: "Low", small: "up to 4/12" },
        { id: "standard", label: "Standard", small: "5–6/12" },
        { id: "steep", label: "Steep", small: "7–9/12" },
        { id: "very-steep", label: "Very steep", small: "10/12+" },
      ],
      extra: (v) => (v === "steep" || v === "very-steep" ? "A steep or hard-to-walk roof often costs more (safety gear and slower work); not priced here" : null),
      assumed: "Standard pitch (5–6/12)",
    },
    {
      id: "stories",
      label: "Stories",
      kind: "seg",
      default: "1",
      choices: [
        { id: "1", label: "1" },
        { id: "2", label: "2" },
        { id: "3", label: "3+" },
      ],
      extra: (v) => (v !== "1" ? "Second or third story: often costs more; not priced here" : null),
      assumed: "1 story",
    },
    {
      id: "shape",
      label: "Roof shape",
      kind: "seg",
      default: "simple",
      choices: [
        { id: "simple", label: "Simple", small: "1–2 slopes" },
        { id: "angles", label: "Some angles", small: "valleys, dormers" },
        { id: "complex", label: "Complex", small: "many angles" },
      ],
      extra: (v) => (v !== "simple" ? "Valleys, dormers and many angles add labor and waste; not priced here" : null),
      assumed: "Simple roof shape",
    },
    {
      id: "skylights",
      label: "Skylights",
      kind: "count",
      default: "0",
      max: 10,
      extra: () => null,
    },
    {
      id: "chimneys",
      label: "Chimneys",
      kind: "count",
      default: "0",
      max: 10,
      extra: () => null,
    },
  ],
  painting: [
    {
      id: "condition",
      label: "Wall condition",
      kind: "seg",
      default: "good",
      choices: [
        { id: "good", label: "Good" },
        { id: "patches", label: "Small patches" },
        { id: "repair", label: "Major repairs" },
      ],
      extra: (v) => (v === "good" ? null : v === "patches" ? "Patching small holes and cracks: priced by your painter" : "Large drywall repairs: priced by your painter"),
      assumed: "Walls in good condition",
    },
    {
      id: "color",
      label: "Color change",
      kind: "seg",
      default: "similar",
      choices: [
        { id: "similar", label: "Similar color", small: "2 coats" },
        { id: "big", label: "Big change", small: "primer + 2 coats" },
      ],
      extra: (v) => (v === "big" ? "A big color change often needs primer and an extra coat; not priced here" : null),
    },
  ],
  flooring: [
    {
      id: "baseboards",
      label: "Baseboards",
      kind: "seg",
      default: "keep",
      choices: [
        { id: "keep", label: "Keep" },
        { id: "replace", label: "Replace" },
      ],
      extra: (v) => (v === "replace" ? "New baseboards: priced by your installer; not in the range" : null),
    },
    {
      id: "stairs",
      label: "Stairs",
      kind: "count",
      default: "0",
      max: 40,
      extra: (v) => (Number(v) > 0 ? "Stairs (" + Number(v) + " steps): priced per step by your installer; not in the range" : null),
    },
  ],
}

/** Roof tear-off segmented control: the engine prices none or one layer; a second layer is noted only (G7). */
export const ROOF_TEAR_OFF_UI = [
  { id: "none", label: "None", small: "roof over" },
  { id: "one-layer", label: "1 layer" },
  { id: "two-layers", label: "2 layers" },
] as const

export function engineTearOff(ui: string | undefined): "none" | "one-layer" | undefined {
  if (ui === "none") return "none"
  if (ui === "one-layer" || ui === "two-layers") return "one-layer"
  return undefined
}

/** Flat materials hide the steepness question (DESIGN 5.1 #5). */
export function isFlatRoof(option: string): boolean {
  return option.startsWith("flat-")
}

// ----------------------------------------------------------------------------------------------- numbers and size

/** "2,020", " 2 020 " -> 2020. Empty or non-numeric -> null. */
export function parseSize(text: string): number | null {
  const cleaned = text.replace(/[\s,]/g, "")
  if (!cleaned || !/^\d+(\.\d+)?$/.test(cleaned)) return null
  return Number(cleaned)
}

export function formatThousands(value: number): string {
  return value.toLocaleString("en-US", { maximumFractionDigits: 1 })
}

export function sizeLimits(job: JobId, catalog: Pick<JobCatalog, "size">): { min: number; max: number } {
  return { min: catalog.size.min, max: catalog.size.max }
}

/** Validation message for the size box, or null. Empty is not an error (it is the empty state). */
export function sizeError(job: JobId, text: string, catalog: Pick<JobCatalog, "size">): string | null {
  if (!text.trim()) return null
  const value = parseSize(text)
  const { min, max } = sizeLimits(job, catalog)
  if (job === "painting") {
    if (value == null || !Number.isInteger(value) || value < min || value > max) return "Enter how many rooms, from " + min + " to " + max + "."
    return null
  }
  const noun = job === "roofing" ? "Roof size" : "Floor area"
  if (value == null || !Number.isInteger(value)) return noun + " must be a whole number of square feet."
  if (value < min || value > max) return noun + " must be between " + formatThousands(min) + " and " + formatThousands(max) + " sq ft."
  return null
}

/** True only when the visitor supplied a valid size. The engine is never called without one (G5). */
export function canEstimate(state: UiState, catalog: Pick<JobCatalog, "size">): boolean {
  if (state.sizeSource == null) return false
  if (!state.sizeText.trim()) return false
  if (sizeError(state.job, state.sizeText, catalog)) return false
  if (state.job === "painting" && state.rooms && roomListError(state.rooms)) return false
  return true
}

// --------------------------------------------------------------------------------------------------------- ZIP

/** Trims a pasted ZIP+4 ("75214-1234" or 9 digits) to 5 digits and drops anything that is not a digit. */
export function normalizeZip(text: string): string {
  const digits = text.replace(/\D/g, "")
  return digits.slice(0, 5)
}

export type ZipState = "empty" | "typing" | "invalid" | "complete"

export function zipState(text: string, blurred: boolean): ZipState {
  if (!text) return "empty"
  if (/^\d{5}$/.test(text)) return "complete"
  if (/\D/.test(text)) return "invalid"
  return blurred ? "invalid" : "typing"
}

// ------------------------------------------------------------------------------------------------- painting rooms

export function roomFloorArea(row: RoomRow): number | null {
  const l = parseSize(row.length)
  const w = parseSize(row.width)
  if (l == null || w == null) return null
  return Math.round(l * w)
}

export const PAINT_ROOM_MIN = 100
export const PAINT_ROOM_MAX = 400

/** Room list error, or null. Rows priced by size need 100-400 sq ft of floor (the published room sizes). */
export function roomListError(rows: RoomRow[]): string | null {
  if (rows.length < 1) return "Add at least one room."
  if (rows.length > 40) return "List up to 40 rooms."
  for (const row of rows) {
    const half = (row.length.trim() === "") !== (row.width.trim() === "")
    if (half) return "Enter both length and width, or leave both blank."
    const area = roomFloorArea(row)
    if (area != null && (area < PAINT_ROOM_MIN || area > PAINT_ROOM_MAX)) {
      return "Room sizes are priced from 100 to 400 sq ft of floor. Leave the size blank to price that room by its type."
    }
  }
  return null
}

/** Room-size mode needs every room measured; otherwise rooms are priced by type. */
export function paintingMode(rows: RoomRow[] | null): "rooms" | "room-size" {
  if (!rows || rows.length === 0) return "rooms"
  return rows.every((row) => roomFloorArea(row) != null) ? "room-size" : "rooms"
}

// ------------------------------------------------------------------------------------------------ size helpers

/** Band -> rise per 12 (DESIGN 7.1). */
export const PITCH_RISE: Record<string, number> = { flat: 2, low: 4, standard: 6, steep: 8, "very-steep": 12 }

export function slopeFactor(rise: number): number {
  return Math.sqrt(1 + (rise / 12) ** 2)
}

export interface RoofHelperResult {
  footprint: number
  perimeter: number
  eaves: number
  factor: number
  area: number
  squares: number
  valid: boolean
}

/**
 * Roof area from the house (DESIGN 7.1, floor-area mode): F = A / S + G; a 1.5:1 rectangle gives the perimeter;
 * eaves E = P*o + 4*o^2; R = (F + E) * k, rounded to the nearest 10 sq ft.
 */
export function roofAreaFromHouse(input: { floorArea: number; stories: number; garage: number; overhang: number; rise: number }): RoofHelperResult {
  const footprint = input.floorArea / input.stories + (input.garage || 0)
  const width = Math.sqrt(footprint / 1.5)
  const perimeter = 2 * (1.5 * width + width)
  return finishRoof(footprint, perimeter, input.overhang, input.rise)
}

/** Measurements mode: sum of rectangles, perimeter ignores shared walls (labelled ≈). */
export function roofAreaFromRects(rects: { length: number; width: number }[], overhang: number, rise: number): RoofHelperResult {
  const footprint = rects.reduce((sum, r) => sum + r.length * r.width, 0)
  const perimeter = rects.reduce((sum, r) => sum + 2 * (r.length + r.width), 0)
  return finishRoof(footprint, perimeter, overhang, rise)
}

function finishRoof(footprint: number, perimeter: number, overhang: number, rise: number): RoofHelperResult {
  const eaves = perimeter * overhang + 4 * overhang * overhang
  const factor = slopeFactor(rise)
  const area = Math.round(((footprint + eaves) * factor) / 10) * 10
  return { footprint, perimeter, eaves, factor, area, squares: Math.round(area / 10) / 10, valid: area >= 100 && area <= 10000 }
}

/** Flooring helper: sum of rooms, rounded up to a whole sq ft (DESIGN 7.3). */
export function floorAreaFromRooms(rooms: { length: number; width: number }[]): number {
  return Math.ceil(rooms.reduce((sum, r) => sum + r.length * r.width, 0))
}

export function floorRoomError(length: string, width: string): string | null {
  const l = parseSize(length)
  const w = parseSize(width)
  if (l == null || w == null || l < 1 || l > 200 || w < 1 || w > 200) return "Enter length and width in feet, like 12 and 14."
  return null
}

// ------------------------------------------------------------------------------------------- engine query and URLs

/** Query string for GET /api/estimate. Only engine fields; noted details are never sent. */
export function apiParams(state: UiState): URLSearchParams {
  const p = new URLSearchParams({ job: state.job })
  const size = parseSize(state.sizeText)
  if (state.job === "painting") {
    const mode = paintingMode(state.rooms)
    if (state.rooms && mode === "room-size") {
      p.set("mode", "room-size")
      p.set("roomSizes", state.rooms.map((row) => String(roomFloorArea(row))).join(","))
      if (state.details.scope) p.set("scope", state.details.scope)
    } else if (state.rooms) {
      const counts: Record<string, number> = {}
      for (const row of state.rooms) counts[row.type] = (counts[row.type] ?? 0) + 1
      p.set("mode", "rooms")
      p.set("rooms", Object.entries(counts).map(([k, v]) => k + ":" + v).join(","))
    } else {
      p.set("mode", "rooms")
      p.set("rooms", (state.option || "bedroom") + ":" + (size ?? 0))
    }
    if (state.details.highCeilings) p.set("highCeilings", state.details.highCeilings === "true" ? "1" : "0")
  } else {
    if (size != null) p.set("size", String(size))
    if (state.option) p.set("option", state.option)
    if (state.job === "roofing") {
      const tear = engineTearOff(state.details.tearOff)
      if (tear) p.set("tearOff", tear)
      if (state.details.decking) p.set("decking", state.details.decking)
    } else {
      if (state.details.removal) p.set("removal", state.details.removal)
      if (state.details.subfloor) p.set("subfloor", state.details.subfloor)
    }
  }
  // The engine tries ZIP first, then city, then state; the state picker covers unknown ZIPs and city mode.
  if (state.locMode === "zip" && /^\d{5}$/.test(state.zip)) p.set("zip", state.zip)
  else if (state.locMode === "city" && state.city) p.set("city", state.city)
  if (state.state) p.set("state", state.state)
  return p
}

/**
 * Page URL params for "Copy link" and sharing: only what the visitor entered. The ZIP is included only when they
 * typed one. Never photos, tokens or visualizer references.
 */
export function shareParams(state: UiState, catalog: Pick<JobCatalog, "defaultOption" | "details">): URLSearchParams {
  const p = new URLSearchParams()
  if (state.sizeSource != null && parseSize(state.sizeText) != null) p.set("size", String(parseSize(state.sizeText)))
  if (state.job === "painting") {
    if (state.rooms) {
      p.set("rooms", state.rooms.map((r) => r.type + (roomFloorArea(r) != null ? "@" + parseSize(r.length) + "x" + parseSize(r.width) : "")).join(","))
    } else if (state.option && state.option !== "bedroom") p.set("type", state.option)
  } else if (state.option && state.option !== catalog.defaultOption) p.set("mat", state.option)
  for (const [key, value] of Object.entries(state.details)) {
    const def = catalog.details.find((d) => d.id === key)?.default
    if (value && value !== def) p.set(key, value)
  }
  if (state.locMode === "zip" && /^\d{5}$/.test(state.zip)) p.set("zip", state.zip)
  else if (state.locMode === "city" && state.city) p.set("city", state.city)
  if (state.state) p.set("state", state.state)
  return p
}

export function shareUrl(origin: string, pagePath: string, state: UiState, catalog: Pick<JobCatalog, "defaultOption" | "details">): string {
  const q = shareParams(state, catalog).toString()
  return origin + pagePath + (q ? "?" + q : "")
}

/** True when the URL carries estimate inputs (then the URL wins over saved inputs, DESIGN 11.9). */
export function urlHasInputs(params: Record<string, string | string[] | undefined>): boolean {
  return ["size", "rooms", "mat", "option", "zip", "city", "state", "type"].some((k) => typeof params[k] === "string" && params[k] !== "")
}

/** Initial UI state for a job. Size stays empty unless the URL (or the visitor's own saved inputs) carries one. */
export function initialState(job: JobId, catalog: JobCatalog, params: Record<string, string | string[] | undefined> = {}): UiState {
  const get = (k: string) => (typeof params[k] === "string" ? (params[k] as string) : "")
  const details: Record<string, string> = {}
  for (const d of catalog.details) details[d.id] = d.default
  if (job === "painting") details.scope = details.scope ?? "walls-trim-ceiling"
  for (const d of catalog.details) {
    const v = get(d.id)
    if (v && d.choices.some((c) => c.id === v)) details[d.id] = v
  }
  if (job === "roofing" && get("tearOff") === "two-layers") details.tearOff = "two-layers"
  const noted: Record<string, string> = {}
  for (const f of NOTED_FIELDS[job]) noted[f.id] = f.default
  const optionIds = new Set(catalog.options.map((o) => o.id))
  const roomIds = new Set((catalog.rooms ?? []).map((r) => r.id as string))
  let option = catalog.defaultOption ?? "bedroom"
  const mat = get("mat") || get("option")
  const mappedMat = job === "flooring" && mat === "tile" ? "porcelain" : mat
  if (job !== "painting" && mappedMat && optionIds.has(mappedMat)) option = mappedMat
  if (job === "painting" && roomIds.has(get("type"))) option = get("type")
  let rooms: RoomRow[] | null = null
  if (job === "painting" && get("rooms")) {
    rooms = get("rooms")
      .split(",")
      .map((part) => {
        const [type, dims] = part.split("@")
        const [l, w] = (dims ?? "").split("x")
        return { type: type as RoomTypeKey, length: l ?? "", width: w ?? "" }
      })
      .filter((r) => roomIds.has(r.type))
      .slice(0, 40)
    if (rooms.length === 0) rooms = null
  }
  const sizeRaw = get("size")
  let sizeText = sizeRaw && parseSize(sizeRaw) != null ? formatThousands(parseSize(sizeRaw)!) : ""
  if (rooms) sizeText = String(rooms.length)
  const zip = normalizeZip(get("zip"))
  return {
    job,
    sizeText,
    sizeSource: sizeText ? "url" : null,
    option,
    details,
    noted,
    zip,
    city: get("city"),
    state: /^[A-Za-z]{2}$/.test(get("state")) ? get("state").toUpperCase() : "",
    locMode: get("city") && !zip ? "city" : "zip",
    rooms,
    floorRooms: 0,
  }
}

// ------------------------------------------------------------------------------------------------ result display

/** Plain money for engine values (the engine already rounds totals to $10; shown as is, DESIGN 15.1). */
export function money(value: number): string {
  return "$" + Math.round(value).toLocaleString("en-US")
}

export function moneyRange(low: number, high: number): string {
  return money(low) + " – " + money(high)
}

/** Per-unit display: $0.10 steps under $20, otherwise whole dollars (DESIGN section 4). */
export function perUnitMoney(value: number): string {
  if (value < 20) return "$" + (Math.round(value * 10) / 10).toFixed(2)
  return money(value)
}

/** Catalog per-unit hint: "$4–6", "$3.50–10". */
export function unitHint(low: number, high: number): string {
  const f = (v: number) => (Number.isInteger(v) ? v.toLocaleString("en-US") : v.toFixed(2))
  return "$" + f(low) + "–" + f(high)
}

// ------------------------------------------------------------------------------------- reconciled totals (review 8)

/**
 * The headline equals the sum of the parts shown under it. The engine rounds the total and each part to $10
 * separately, so they could differ by $10; the UI derives the total (and the per-unit figures) from the parts.
 */
export function reconcileResult<T extends Pick<EstimateResult, "low" | "high" | "perUnit" | "split" | "size">>(result: T): T {
  const s = result.split
  const low = s.materials.low + s.labor.low + s.installedNoSplit.low
  const high = s.materials.high + s.labor.high + s.installedNoSplit.high
  if (!(high > 0) || (low === result.low && high === result.high)) return result
  const n = result.size.value
  const perUnit = n > 0 ? { ...result.perUnit, low: Math.round((low / n) * 100) / 100, high: Math.round((high / n) * 100) / 100 } : result.perUnit
  return { ...result, low, high, perUnit }
}

/**
 * False when the source publishes only an installed price for the main option (no labor share). The engine then
 * applies no local labor at all, so a ZIP code cannot change the price (review B3).
 */
export function zipChangesPrice(result: Pick<EstimateResult, "lineItems">): boolean {
  return !result.lineItems.some((item) => item.id === "installed")
}

/** True when the main option has no materials/labor split (review B2: no bar, no part tiles). */
export function installedOnly(result: Pick<EstimateResult, "lineItems">): boolean {
  return !zipChangesPrice(result)
}

export const ZIP_NO_CHANGE = "ZIP won't change this price: the source publishes an installed price only for this option, with no labor share to adjust."

/** The engine's own "ZIP does not change it" note; shown next to the basis line, not in Possible extras. */
function isZipNote(note: string): boolean {
  return /ZIP code does not change it/i.test(note)
}

/** Engine notes about the location lookup (e.g. a ZIP that is not in the Census file). They are not extras. */
function isLocationNote(note: string): boolean {
  return !isZipNote(note) && /\bZIP\b|ZCTA|location/i.test(note)
}

/**
 * Location notes, shown under the basis line. The engine's Census-file wording for an unknown ZIP is shown as
 * plain copy (review follow-up 7); other location notes pass through unchanged.
 */
export function basisNotes(result: Pick<EstimateResult, "notes" | "basis">): string[] {
  return result.notes.filter(isLocationNote).map((note) => {
    const m = /^ZIP (\d{5}) is not in the Census ZIP \(ZCTA\) file\.$/.exec(note)
    if (!m) return note
    const where = result.basis.level === "state" ? "state" : "national"
    return "We couldn't find ZIP " + m[1] + ". Showing the " + where + " average, or pick your state."
  })
}

/**
 * Review 9: one line for "How we got this" when the result's per-unit range differs from the option's national
 * per-unit range shown in the picker. The result covers the whole job (tear-off, removal, decking or subfloor
 * lines) and local labor; the picker range is the option alone, national. Null when they match.
 */
export function perUnitNote(state: UiState, result: Pick<EstimateResult, "perUnit" | "lineItems" | "basis" | "location" | "choices" | "option" | "size">, catalog: JobCatalog): string | null {
  if (state.job === "painting" && state.rooms) return null
  const ref = referenceRange(catalog, state.job === "painting" ? state.option : (result.option?.id ?? state.option))
  if (!ref) return null
  const close = (a: number, b: number) => Math.abs(a - b) < (state.job === "painting" ? 5 : 0.05)
  if (close(result.perUnit.low, ref.low) && close(result.perUnit.high, ref.high)) return null
  const reasons: string[] = []
  const extras = result.lineItems.filter((item) => !["materials", "labor", "installed"].includes(item.id)).map((item) => item.label.replace(/^./, (c) => c.toLowerCase()))
  if (extras.length) reasons.push(extras.join(" and "))
  const high = result.choices.find((c) => c.id === "highCeilings")
  if (high && (high.value === "true" || high.value === "1")) reasons.push("ceilings over 10 ft")
  const local = result.basis.level !== "national" && result.basis.trades.some((t) => Math.abs(t.factor - 1) > 0.0005)
  if (local) reasons.push("local labor rates for " + (result.location.cbsa?.title ?? result.location.state?.name ?? result.location.label))
  const unit = ref.unitLabel
  const lead = "The per-" + unit + " range in your result is the whole estimate divided by " + result.size.display + ", so it differs from the " + ref.label.replace(/^./, (c) => c.toLowerCase()) + " national " + unitHint(ref.low, ref.high) + " per " + unit + " in the picker"
  return reasons.length ? lead + ": it also includes " + reasons.join(", plus ") + "." : lead + " only by rounding to $10."
}

export interface ReferenceRange {
  label: string
  low: number
  high: number
  unitLabel: string
  publisher: string
  retrieved: string
  url: string
}

/** The sourced national per-unit range for the selected option, for the empty state (no made-up total). */
export function referenceRange(catalog: JobCatalog, option: string): ReferenceRange | null {
  const source = (id: string) => catalog.sources.find((s) => s.id === id)
  if (catalog.job.id === "painting") {
    const room = catalog.rooms?.find((r) => r.id === option) ?? catalog.rooms?.find((r) => r.id === "bedroom")
    const src = catalog.sources[0]
    if (!room || !src) return null
    return { label: room.label, low: room.perRoom.low, high: room.perRoom.high, unitLabel: "room", publisher: src.publisher, retrieved: src.retrieved, url: src.url }
  }
  const opt: CatalogOption | undefined = catalog.options.find((o) => o.id === option)
  const src = opt ? source(opt.sourceId) : undefined
  if (!opt || !src) return null
  return { label: opt.label, low: opt.perUnit.low, high: opt.perUnit.high, unitLabel: shortUnit(opt.perUnit.unitLabel), publisher: src.publisher, retrieved: src.retrieved, url: src.url }
}

export function shortUnit(unitLabel: string): string {
  if (unitLabel.startsWith("sq ft")) return "sq ft"
  return unitLabel
}

/** "2026-12-13" -> "Dec 13, 2026". */
export function readDate(iso: string): string {
  const d = new Date(iso + "T12:00:00Z")
  if (Number.isNaN(d.getTime())) return iso
  return d.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric", timeZone: "UTC" })
}

/** "2026-12-13" -> "December 2026". */
export function monthYear(iso: string): string {
  const d = new Date(iso + "T12:00:00Z")
  if (Number.isNaN(d.getTime())) return iso
  return d.toLocaleDateString("en-US", { month: "long", year: "numeric", timeZone: "UTC" })
}

export interface ExtraLine {
  text: string
}

/**
 * "Possible extras (not in the range)". Display only. Dollar figures appear only when they come from the catalog
 * (a sourced engine hint) or the engine's own notes; noted details add plain text with no figure.
 */
export function possibleExtras(state: UiState, result: Pick<EstimateResult, "notes" | "assumptions"> | null, catalog: JobCatalog): ExtraLine[] {
  const lines: ExtraLine[] = []
  const pub = catalog.sources[0]?.publisher ?? ""
  if (state.job === "roofing") {
    if ((state.details.decking ?? "none") === "none") {
      const hint = catalog.details.find((d) => d.id === "decking")?.choices.find((c) => c.id === "replace")?.hint
      lines.push({ text: "Damaged roof deck replaced during tear-off" + (hint ? ": " + hint + " (" + pub + ")" : "; priced by your roofer") })
    }
    if (state.details.tearOff === "two-layers") lines.push({ text: "A second old layer to tear off: often costs more; not priced here" })
  }
  for (const field of NOTED_FIELDS[state.job]) {
    if (field.id === "steep" && isFlatRoof(state.option)) continue
    const value = state.noted[field.id] ?? field.default
    const text = field.extra(value)
    if (text) lines.push({ text })
  }
  if (state.job === "roofing") {
    const sky = Number(state.noted.skylights ?? 0)
    const chim = Number(state.noted.chimneys ?? 0)
    const parts = [sky > 0 ? sky + (sky === 1 ? " skylight" : " skylights") : "", chim > 0 ? chim + (chim === 1 ? " chimney" : " chimneys") : ""].filter(Boolean)
    lines.push({ text: "Skylight or chimney flashing: priced by your roofer (" + (parts.length ? parts.join(", ") : "none entered") + ")" })
  }
  for (const note of result?.notes ?? []) if (!isZipNote(note) && !isLocationNote(note)) lines.push({ text: note })
  return lines
}

export interface AssumedRow {
  key: string
  text: string
  /** Field id to focus on Change. */
  fieldId: string
}

/** "We assumed": engine choices still at their default (G4), plus display-only details at their default. */
export function assumedRows(state: UiState, result: Pick<EstimateResult, "choices"> | null, catalog?: Pick<JobCatalog, "details">): AssumedRow[] {
  const rows: AssumedRow[] = []
  for (const choice of result?.choices ?? []) {
    // The UI always sends its detail values, so the engine marks them as chosen; a value equal to the catalog
    // default is still an assumption the visitor never touched.
    const catalogDefault = catalog?.details.find((d) => d.id === choice.id)?.default
    const atDefault = choice.isDefault || (catalogDefault !== undefined && choice.value === catalogDefault)
    if (!atDefault) continue
    if (choice.id === "rooms" || choice.id === "roomSizes") continue
    if (choice.id === "tearOff" && state.details.tearOff === "two-layers") continue
    rows.push({ key: choice.id, text: choice.label + ": " + choice.valueLabel, fieldId: "f-" + choice.id })
  }
  if (state.job === "painting" && !state.rooms) {
    rows.push({ key: "roomType", text: "All rooms priced as " + labelForRoom(state.option).toLowerCase() + "s", fieldId: "f-option" })
  }
  for (const field of NOTED_FIELDS[state.job]) {
    if (!field.assumed) continue
    if (field.id === "steep" && isFlatRoof(state.option)) continue
    if ((state.noted[field.id] ?? field.default) !== field.default) continue
    rows.push({ key: field.id, text: field.assumed, fieldId: "f-" + field.id })
  }
  return rows
}

const ROOM_LABELS: Record<string, string> = {
  bathroom: "Bathroom",
  "primary-bathroom": "Primary bathroom",
  kitchen: "Kitchen",
  bedroom: "Bedroom",
  "primary-bedroom": "Primary bedroom",
  "living-room": "Living room",
  "dining-hallway": "Dining room or hallway",
  "basement-open": "Open-plan basement",
}

export function labelForRoom(id: string): string {
  return ROOM_LABELS[id] ?? "Room"
}

export interface UnitTile {
  label: string
  value: string
}

/** Unit tiles (G3): roofing per sq ft + per square; painting per room; flooring per sq ft + per room or per 100 sq ft. */
export function unitTiles(state: UiState, result: Pick<EstimateResult, "perUnit" | "size">): UnitTile[] {
  const pu = result.perUnit
  if (state.job === "roofing") {
    return [
      { label: "Per sq ft", value: perUnitMoney(pu.low) + " – " + perUnitMoney(pu.high) },
      { label: "Per square (100 sq ft)", value: money(pu.low * 100) + " – " + money(pu.high * 100) },
    ]
  }
  if (state.job === "painting") return [{ label: "Per room", value: money(pu.low) + " – " + money(pu.high) }]
  const tiles: UnitTile[] = [{ label: "Per sq ft", value: perUnitMoney(pu.low) + " – " + perUnitMoney(pu.high) }]
  if (state.floorRooms > 0) {
    const avg = Math.round(result.size.value / state.floorRooms)
    tiles.push({ label: "Per room (about " + avg.toLocaleString("en-US") + " sq ft)", value: money(pu.low * avg) + " – " + money(pu.high * avg) })
  } else {
    tiles.push({ label: "Per 100 sq ft", value: money(pu.low * 100) + " – " + money(pu.high * 100) })
  }
  return tiles
}

/** Sub-line under the range. */
export function subLine(state: UiState, result: Pick<EstimateResult, "size" | "option" | "choices">): { lead: string; bold: string; tail: string } {
  if (state.job === "roofing") {
    const sq = Math.round(result.size.value / 10) / 10
    return { lead: "for about ", bold: formatThousands(result.size.value) + " sq ft", tail: " of roof (" + sq + " squares), " + (result.option?.label ?? "").toLowerCase() }
  }
  if (state.job === "flooring") {
    return { lead: "for ", bold: formatThousands(result.size.value) + " sq ft", tail: " of " + (result.option?.label ?? "flooring").replace(/^./, (c) => c.toLowerCase()) }
  }
  const scope = result.choices.find((c) => c.id === "scope")
  const rooms = result.choices.find((c) => c.id === "rooms")
  const n = result.size.value
  return {
    lead: "for ",
    bold: n + (n === 1 ? " room" : " rooms"),
    tail: scope ? ", " + scope.valueLabel.toLowerCase() : rooms ? " (" + rooms.valueLabel + ")" : "",
  }
}

/** The one sentence the live region announces (DESIGN section 4). */
export function summarySentence(result: Pick<EstimateResult, "low" | "high" | "size">): string {
  return "Estimate updated: " + money(result.low) + " to " + money(result.high) + " for " + result.size.display + "."
}

/** Share text (DESIGN 11.11): summary + the inputs-only estimator URL, passed in text rather than url. */
export function shareSummary(result: Pick<EstimateResult, "low" | "high" | "size" | "option" | "searchPhrase">, url: string): string {
  const phrase = result.searchPhrase.replace(/ cost$/, "")
  const what = result.option ? ", " + result.option.label.toLowerCase() : ""
  return (
    phrase.charAt(0).toUpperCase() + phrase.slice(1) + " estimate: " + money(result.low) + "–" + money(result.high) +
    " installed, about " + result.size.display + what + ". AI-assisted estimate, not a quote.\n" + url
  )
}

/** The badge text for the data level actually used for labor. */
export function levelBadge(result: Pick<EstimateResult, "basis" | "location">): { level: "metro" | "state" | "national"; text: string } {
  const level = result.basis.level
  if (level === "metro") return { level, text: "Metro data · " + (result.location.cbsa?.title ?? result.location.label) }
  if (level === "state") return { level, text: "State data · " + (result.location.state?.name ?? "") }
  return { level: "national", text: "National average" }
}

/** Analytics size buckets (DESIGN section 12): sizes are never sent raw. */
export function sizeBucket(job: JobId, value: number): string {
  if (job === "painting") return value <= 2 ? "1-2" : value <= 5 ? "3-5" : value <= 10 ? "6-10" : "11+"
  if (job === "roofing") return value < 1000 ? "<1000" : value < 2000 ? "1000-1999" : value < 3000 ? "2000-2999" : "3000+"
  return value < 200 ? "<200" : value < 500 ? "200-499" : value < 1000 ? "500-999" : "1000+"
}
