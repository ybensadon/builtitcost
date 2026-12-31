/**
 * Per-unit cost table for the estimator (phase 0). Every dollar figure here was copied from the source page
 * named by sourceId on its "retrieved" date (data/estimator/sources.ts). Nothing is estimated or filled in:
 * an option with no published figure is not in this file; it is listed in HIDDEN_OPTIONS with the reason.
 *
 * Each row stores the exact phrase(s) on the page that carry its figures (evidence). The network check
 * (tests/estimator-source-urls.test.ts, run with SOURCE_URL_CHECK=1) fetches each page and fails when a
 * phrase is no longer there, so a changed source is caught before it silently drifts.
 *
 * Units: all $ figures are USD per unit as published.
 *   installed   materials + labor
 *   material    materials only
 *   labor       labor only
 *   laborShare  labor as a fraction of the installed total
 *   multiplier  a published percentage change, as a factor (10% -> 1.10)
 */
import type { EstimatorSourceId } from "./sources"

export type EstimatorJobId = "roofing" | "painting" | "flooring"

/** BLS OEWS trade keys in data/location/oews-trade-wages-2025.json. */
export type TradeKey =
  | "roofers"
  | "painters"
  | "carpetInstallers"
  | "floorLayers"
  | "tileSetters"
  | "carpenters"
  | "cementMasons"
  | "drywallInstallers"

export interface Range {
  low: number
  high: number
}

export interface PerUnitRange {
  /** "<job>.<key>" */
  id: string
  job: EstimatorJobId
  kind: "material-option" | "room-type" | "room-size" | "labor-reference" | "add-on" | "multiplier" | "labor-share"
  key: string
  label: string
  /** Machine unit, e.g. "sq_ft_roof". */
  unit: string
  /** Unit as a homeowner reads it. */
  unitLabel: string
  installed?: Range
  material?: Range
  labor?: Range
  laborShare?: Range
  multiplier?: Range
  /** For room-size rows: the room's floor area in sq ft (from the published dimensions). */
  floorSqFt?: number
  /** For room-size rows: walls only vs walls + trim + ceiling. */
  scope?: "walls" | "walls-trim-ceiling"
  /** Install trade whose BLS wage adjusts the labor part locally. */
  trade?: TradeKey
  sourceId: EstimatorSourceId
  /** Exact phrases on the source page (after tags are stripped and dashes and quotes normalized). */
  evidence: string[]
  note?: string
}

const ROOF = "homeguide-roof-replacement" as const
const PAINT = "homeguide-paint-a-room" as const
const FLOOR = "homeguide-flooring-installation" as const
const TILE_FLOOR = "homeguide-tile-floor" as const

const roofOption = (key: string, label: string, low: number, high: number, evidence: string, note?: string): PerUnitRange => ({
  id: "roofing." + key,
  job: "roofing",
  kind: "material-option",
  key,
  label,
  unit: "sq_ft_roof",
  unitLabel: "sq ft of roof",
  installed: { low, high },
  trade: "roofers",
  sourceId: ROOF,
  evidence: [evidence],
  ...(note ? { note } : {}),
})

const floorOption = (
  key: string,
  label: string,
  material: Range,
  installed: Range,
  trade: TradeKey,
  evidence: string,
): PerUnitRange => ({
  id: "flooring." + key,
  job: "flooring",
  kind: "material-option",
  key,
  label,
  unit: "sq_ft_floor",
  unitLabel: "sq ft of floor",
  material,
  installed,
  trade,
  sourceId: FLOOR,
  evidence: [evidence],
})

const roomType = (key: string, label: string, low: number, high: number, evidence: string): PerUnitRange => ({
  id: "painting.room-" + key,
  job: "painting",
  kind: "room-type",
  key,
  label,
  unit: "room",
  unitLabel: "room",
  installed: { low, high },
  trade: "painters",
  sourceId: PAINT,
  evidence: [evidence],
})

const roomSize = (
  dims: string,
  floorSqFt: number,
  walls: Range,
  full: Range,
  evidence: string,
): PerUnitRange[] => [
  {
    id: "painting.size-" + dims + "-walls",
    job: "painting",
    kind: "room-size",
    key: dims + "-walls",
    label: dims.replace("x", " x ") + " ft room, walls only",
    unit: "room",
    unitLabel: "room",
    installed: walls,
    floorSqFt,
    scope: "walls",
    trade: "painters",
    sourceId: PAINT,
    evidence: [evidence],
  },
  {
    id: "painting.size-" + dims + "-full",
    job: "painting",
    kind: "room-size",
    key: dims + "-full",
    label: dims.replace("x", " x ") + " ft room, walls, trim and ceiling",
    unit: "room",
    unitLabel: "room",
    installed: full,
    floorSqFt,
    scope: "walls-trim-ceiling",
    trade: "painters",
    sourceId: PAINT,
    evidence: [evidence],
  },
]

export const PER_UNIT_RANGES: readonly PerUnitRange[] = [
  // ---------------------------------------------------------------- Roofing (HomeGuide roof replacement)
  roofOption("asphalt-3-tab", "Asphalt 3-tab shingles", 3, 5, "Asphalt composition / 3-tab shingle roof cost $3 – $5"),
  roofOption("asphalt-architectural", "Architectural asphalt shingles", 4, 6, "Architectural / dimensional shingle roof cost $4 – $6"),
  roofOption("asphalt-luxury", "Luxury (premium) asphalt shingles", 5, 7, "Luxury / premium asphalt $5 – $7"),
  roofOption("metal-corrugated", "Metal: corrugated or ribbed panels", 5, 12, "Corrugated / sheet metal roof cost $5 – $12"),
  roofOption("metal-standing-seam", "Metal: standing seam", 9, 16, "Standing seam metal roof cost $9 – $16"),
  roofOption("metal-shingles", "Metal shingles", 6, 14, "Metal shingle roof cost $6 – $14"),
  roofOption("stone-coated-steel", "Stone-coated steel", 7, 13, "Stone-coated steel roof cost $7 – $13"),
  roofOption("tile-concrete", "Concrete tile", 7, 19, "Concrete tile roof cost $7 – $19"),
  roofOption("tile-clay", "Clay tile", 8, 25, "Clay tile roof cost $8 – $25"),
  roofOption("slate-natural", "Natural slate", 10, 30, "A natural slate roof costs $10 to $30 per square foot installed"),
  roofOption("slate-synthetic", "Synthetic slate", 9, 12, "A synthetic slate roof costs $9 to $12 per square foot installed"),
  roofOption("flat-tpo", "Flat roof: TPO membrane", 4, 10, "TPO membrane roof cost $4.00 – $10.00"),
  roofOption("flat-epdm", "Flat roof: EPDM rubber membrane", 3.5, 10, "EPDM rubber membrane roof cost $3.50 – $10.00"),
  roofOption("flat-pvc", "Flat roof: PVC membrane", 5, 12, "PVC membrane roof cost $5.00 – $12.00"),
  roofOption("flat-built-up", "Flat roof: built-up (tar and gravel)", 3.5, 7.5, "Built-up / tar & gravel roof cost $3.50 – $7.50"),
  roofOption("flat-modified-bitumen", "Flat roof: modified bitumen", 4, 7.5, "Modified bitumen roof cost $4.00 – $7.50"),
  {
    id: "roofing.labor-shingle-flat",
    job: "roofing",
    kind: "labor-reference",
    key: "labor-shingle-flat",
    label: "Roofing labor, shingles or flat roofs",
    unit: "sq_ft_roof",
    unitLabel: "sq ft of roof",
    labor: { low: 1.5, high: 3 },
    trade: "roofers",
    sourceId: ROOF,
    evidence: ["Roofing labor costs $1.50 to $3.00 per square foot or $150 to $300 per square on average to install shingles or flat roofs."],
  },
  {
    id: "roofing.labor-tile-slate",
    job: "roofing",
    kind: "labor-reference",
    key: "labor-tile-slate",
    label: "Roofing labor, tile and slate",
    unit: "sq_ft_roof",
    unitLabel: "sq ft of roof",
    labor: { low: 4, high: 17 },
    trade: "roofers",
    sourceId: ROOF,
    evidence: ["Labor costs up to $4 to $17 per square foot for premium materials like tile and slate"],
  },
  {
    id: "roofing.tear-off-shingle-metal",
    job: "roofing",
    kind: "add-on",
    key: "tear-off-shingle-metal",
    label: "Tear off one layer (shingles or metal)",
    unit: "sq_ft_roof",
    unitLabel: "sq ft of roof",
    labor: { low: 1, high: 3 },
    trade: "roofers",
    sourceId: ROOF,
    evidence: ["Tearing off shingles or metal costs $1 to $3 per square foot on average."],
  },
  {
    id: "roofing.tear-off-tile-slate",
    job: "roofing",
    kind: "add-on",
    key: "tear-off-tile-slate",
    label: "Tear off one layer (tile or slate)",
    unit: "sq_ft_roof",
    unitLabel: "sq ft of roof",
    labor: { low: 2, high: 5 },
    trade: "roofers",
    sourceId: ROOF,
    evidence: ["Removing heavier materials like slate or tile costs $2 to $5+ per square foot."],
    note: "Published as $2 to $5+; the high end is used as published ($5).",
  },
  {
    id: "roofing.tear-off-general",
    job: "roofing",
    kind: "add-on",
    key: "tear-off-general",
    label: "Tear off one layer (other roofs, including flat)",
    unit: "sq_ft_roof",
    unitLabel: "sq ft of roof",
    labor: { low: 1, high: 5 },
    trade: "roofers",
    sourceId: ROOF,
    evidence: ["The cost to tear off a roof is $1 to $5 per square foot for labor to remove the old material, depending on the type and number of layers"],
  },
  {
    id: "roofing.decking-replace",
    job: "roofing",
    kind: "add-on",
    key: "decking-replace",
    label: "Replace roof decking (sheathing)",
    unit: "sq_ft_roof",
    unitLabel: "sq ft of roof",
    installed: { low: 2, high: 5 },
    sourceId: ROOF,
    evidence: ["Roof decking replacement costs $2 to $5 per square foot installed."],
    note: "Published as an installed figure with no labor split, so it stays at the national figure.",
  },

  // ---------------------------------------------------------------- Interior painting (HomeGuide paint a room)
  roomType("bathroom", "Bathroom", 150, 400, "Bathroom $150 – $400"),
  roomType("primary-bathroom", "Primary bathroom", 250, 650, "Primary bathroom $250 – $650"),
  roomType("kitchen", "Kitchen (walls)", 150, 250, "Kitchen $150 – $250"),
  roomType("bedroom", "Bedroom", 350, 850, "Bedroom $350 – $850"),
  roomType("primary-bedroom", "Primary bedroom", 650, 1400, "Primary bedroom $650 – $1,400"),
  roomType("living-room", "Living room", 600, 2000, "Living room $600 – $2,000"),
  roomType("dining-hallway", "Dining room or hallway", 300, 1000, "Dining room / hallway $300 – $1,000"),
  roomType("basement-open", "Open-plan basement", 800, 2500, "Open-plan basement $800 – $2,500"),
  ...roomSize("10x10", 100, { low: 320, high: 1200 }, { low: 640, high: 2400 }, "10'x10' $320 – $1,200 $640 – $2,400"),
  ...roomSize("10x12", 120, { low: 350, high: 1300 }, { low: 700, high: 2600 }, "10'x12' $350 – $1,300 $700 – $2,600"),
  ...roomSize("12x12", 144, { low: 380, high: 1400 }, { low: 770, high: 2900 }, "12'x12' $380 – $1,400 $770 – $2,900"),
  ...roomSize("12x16", 192, { low: 450, high: 1700 }, { low: 900, high: 3400 }, "12'x16' $450 – $1,700 $900 – $3,400"),
  ...roomSize("14x14", 196, { low: 450, high: 1700 }, { low: 900, high: 3400 }, "14'x14' $450 – $1,700 $900 – $3,400"),
  ...roomSize("15x15", 225, { low: 480, high: 1800 }, { low: 960, high: 3600 }, "15'x15' $480 – $1,800 $960 – $3,600"),
  ...roomSize("16x16", 256, { low: 510, high: 1900 }, { low: 1000, high: 3800 }, "16'x16' $510 – $1,900 $1,000 – $3,800"),
  ...roomSize("18x18", 324, { low: 580, high: 2200 }, { low: 1200, high: 4300 }, "18'x18' $580 – $2,200 $1,200 – $4,300"),
  ...roomSize("20x20", 400, { low: 640, high: 2400 }, { low: 1300, high: 4800 }, "20'x20' $640 – $2,400 $1,300 – $4,800"),
  {
    id: "painting.labor-share",
    job: "painting",
    kind: "labor-share",
    key: "labor-share",
    label: "Labor share of a room painting total",
    unit: "fraction",
    unitLabel: "share of total",
    laborShare: { low: 0.7, high: 0.85 },
    trade: "painters",
    sourceId: PAINT,
    evidence: ["Labor typically accounts for 70% to 85% of the total room painting cost."],
  },
  {
    id: "painting.ceiling-over-10-ft",
    job: "painting",
    kind: "multiplier",
    key: "ceiling-over-10-ft",
    label: "Ceilings higher than 10 ft",
    unit: "factor",
    unitLabel: "change to the total",
    multiplier: { low: 1.1, high: 1.5 },
    sourceId: PAINT,
    evidence: ["Ceilings higher than 10' increase the painting cost by 10% to 50%+."],
    note: "Published as 10% to 50%+; used as 10% (low) to 50% (high).",
  },

  // ---------------------------------------------------------------- Flooring (HomeGuide flooring installation)
  floorOption("carpet", "Carpet", { low: 1, high: 5 }, { low: 2, high: 8 }, "carpetInstallers", "Carpet $1 – $5 $2 – $8"),
  floorOption("laminate", "Laminate", { low: 1, high: 6 }, { low: 4, high: 14 }, "floorLayers", "Laminate $1 – $6 $4 – $14"),
  floorOption("lvp", "Luxury vinyl plank (LVP)", { low: 2, high: 10 }, { low: 4, high: 16 }, "floorLayers", "Luxury vinyl plank (LVP) $2 – $10 $4 – $16"),
  floorOption("lvt", "Luxury vinyl tile (LVT)", { low: 2, high: 10 }, { low: 4, high: 16 }, "floorLayers", "Luxury vinyl tile (LVT) $2 – $10 $4 – $16"),
  floorOption("vinyl-plank", "Standard vinyl plank", { low: 2, high: 7 }, { low: 3, high: 10 }, "floorLayers", "Standard vinyl plank $2 – $7 $3 – $10"),
  floorOption("vinyl-sheet", "Vinyl sheet", { low: 1, high: 4 }, { low: 2, high: 7 }, "floorLayers", "Standard vinyl sheet $1 – $4 $2 – $7"),
  floorOption("vinyl-tile", "Standard vinyl tile", { low: 1, high: 5 }, { low: 2, high: 10 }, "floorLayers", "Standard vinyl tile $1 – $5 $2 – $10"),
  floorOption("linoleum", "Linoleum", { low: 2, high: 7 }, { low: 3, high: 11 }, "floorLayers", "Linoleum $2 – $7 $3 – $11"),
  floorOption("engineered-wood", "Engineered wood", { low: 2, high: 9 }, { low: 7, high: 20 }, "carpenters", "Engineered wood $2 – $9 $7 – $20"),
  floorOption("hardwood", "Solid hardwood", { low: 4, high: 15 }, { low: 11, high: 25 }, "carpenters", "Hardwood $4 – $15 $11 – $25"),
  floorOption("bamboo", "Bamboo", { low: 3, high: 8 }, { low: 7, high: 17 }, "carpenters", "Bamboo $3 – $8 $7 – $17"),
  floorOption("cork", "Cork", { low: 4, high: 8 }, { low: 5, high: 15 }, "floorLayers", "Cork $4 – $8 $5 – $15"),
  // Ceramic: HomeGuide tile-floor guide publishes installed $12-$40. The same table also prints
  // ceramic material $2-$20, but that material figure was not previously cited in this repo, so
  // ceramic stays an installed range with no materials/labor split.
  {
    id: "flooring.ceramic",
    job: "flooring",
    kind: "material-option",
    key: "ceramic",
    label: "Ceramic tile",
    unit: "sq_ft_floor",
    unitLabel: "sq ft of floor",
    installed: { low: 12, high: 40 },
    trade: "tileSetters",
    sourceId: TILE_FLOOR,
    evidence: ["Ceramic tile costs $12 to $40 per square foot installed"],
    note: "Installed only. No materials/labor split is stored, because the ceramic material figure was not already cited here.",
  },
  // Porcelain: installed $15-$50 and material $3-$20 are both cited from the same HomeGuide tile-floor guide.
  {
    id: "flooring.porcelain",
    job: "flooring",
    kind: "material-option",
    key: "porcelain",
    label: "Porcelain tile",
    unit: "sq_ft_floor",
    unitLabel: "sq ft of floor",
    material: { low: 3, high: 20 },
    installed: { low: 15, high: 50 },
    trade: "tileSetters",
    sourceId: TILE_FLOOR,
    evidence: [
      "Porcelain $3 – $20 $15 – $50",
      "Porcelain tile flooring costs $15 to $50 per square foot total",
    ],
  },
  floorOption("marble", "Marble", { low: 5, high: 20 }, { low: 10, high: 40 }, "tileSetters", "Marble $5 – $20 $10 – $40"),
  {
    id: "flooring.remove-carpet",
    job: "flooring",
    kind: "add-on",
    key: "remove-carpet",
    label: "Remove old carpet",
    unit: "sq_ft_floor",
    unitLabel: "sq ft of floor",
    labor: { low: 0.7, high: 1.6 },
    trade: "carpetInstallers",
    sourceId: FLOOR,
    evidence: ["Carpet removal costs $0.70 to $1.60 per square foot"],
  },
  {
    id: "flooring.remove-tile",
    job: "flooring",
    kind: "add-on",
    key: "remove-tile",
    label: "Remove old tile",
    unit: "sq_ft_floor",
    unitLabel: "sq ft of floor",
    labor: { low: 2, high: 7 },
    trade: "tileSetters",
    sourceId: FLOOR,
    evidence: ["Tile removal costs $2 to $7 per square foot"],
  },
  {
    id: "flooring.subfloor-replace",
    job: "flooring",
    kind: "add-on",
    key: "subfloor-replace",
    label: "Replace the subfloor",
    unit: "sq_ft_floor",
    unitLabel: "sq ft of floor",
    installed: { low: 2.2, high: 4.75 },
    sourceId: FLOOR,
    evidence: ["The cost to replace a subfloor is $2.20 to $4.75 per square foot for materials and labor."],
    note: "Published as materials and labor together, so it stays at the national figure.",
  },
]

/**
 * HomeGuide's roof-size table (single-story home, 6:12 pitch): house sq ft -> roof sq ft.
 * Used only by the "Not sure of my roof size?" helper.
 */
export const ROOF_SIZE_BY_HOUSE_SIZE: { sourceId: EstimatorSourceId; rows: readonly (readonly [number, number])[]; evidence: string[] } = {
  sourceId: ROOF,
  rows: [
    [1000, 1120], [1100, 1230], [1200, 1340], [1300, 1450], [1400, 1565], [1500, 1675], [1600, 1790], [1700, 1900],
    [1800, 2010], [1900, 2125], [2000, 2235], [2200, 2460], [2300, 2570], [2500, 2795], [2800, 3130], [3000, 3355],
    [3500, 3915], [4000, 4470],
  ],
  evidence: [
    "1,000 1,120 $3,500 – $6,700",
    "1,500 1,675 $5,000 – $10,100",
    "4,000 4,470 $13,400 – $26,800",
    "*Based on a single-story home with a 6:12 roof pitch.",
  ],
}

/** Options and add-ons the spec asked about that have no usable published per-unit figure. Not offered. */
export const HIDDEN_OPTIONS: readonly { job: EstimatorJobId; key: string; label: string; reason: string }[] = [
  { job: "roofing", key: "wood-shake", label: "Wood shake", reason: "HomeGuide's table says $7-$15 per sq ft but its text says $25-$30 per sq ft; conflicting, so not used until reconciled or sourced elsewhere." },
  { job: "roofing", key: "tear-off-second-layer", label: "Tear off a second layer", reason: "No per-extra-layer price published." },
  { job: "roofing", key: "pitch", label: "Steepness / pitch labor premium", reason: "HomeGuide names pitch over 6:12 as a cost driver without a figure; Angi's $1,000-$3,000 could not be re-read (the page returned HTTP 403 to our fetch)." },
  { job: "roofing", key: "stories", label: "Stories", reason: "No roof-specific per-unit figure found." },
  { job: "roofing", key: "complexity", label: "Complexity (valleys, dormers)", reason: "Named as a cost driver only." },
  { job: "roofing", key: "skylights-chimneys", label: "Skylights and chimneys", reason: "Not priced per item in the source." },
  { job: "roofing", key: "decking-allowance", label: "Decking repair allowance (some boards)", reason: "Only full replacement ($2-$5 per sq ft) is published; a partial share would be a guess." },
  { job: "painting", key: "walls-ceiling", label: "Walls + ceiling (no trim)", reason: "Only walls-only and walls + trim + ceiling are published per room size." },
  { job: "painting", key: "condition", label: "Room condition / repairs", reason: "Named as a factor without a figure." },
  { job: "painting", key: "coats-quality", label: "Coats and paint quality", reason: "No per-unit installed figure." },
  { job: "painting", key: "minimum-fee", label: "Minimum job charge", reason: "Published as 'some painters charge a $250 to $500 minimum'; shown as a note, not added to the total." },
  { job: "flooring", key: "baseboard", label: "Replace baseboard", reason: "HomeGuide gives trim per sq ft or per room, not per linear ft of baseboard; not mapped to floor area." },
  { job: "flooring", key: "underlayment", label: "Underlayment", reason: "Published ($0.50-$3.50) but the page does not say whether its installed ranges already include it; left out to avoid double counting." },
  { job: "flooring", key: "remove-other", label: "Remove other floor types", reason: "Removal is published only for carpet and tile." },
  { job: "flooring", key: "concrete-epoxy-terrazzo", label: "Concrete, epoxy and terrazzo", reason: "Published, but not offered: concrete is a slab job (patio and slab), epoxy is a coating, and terrazzo's install trade has no loaded BLS wage." },
]

export function rangesFor(job: EstimatorJobId, kind?: PerUnitRange["kind"]): PerUnitRange[] {
  return PER_UNIT_RANGES.filter((row) => row.job === job && (!kind || row.kind === kind))
}

export function getRange(id: string): PerUnitRange | undefined {
  return PER_UNIT_RANGES.find((row) => row.id === id)
}
