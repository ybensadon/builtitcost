/**
 * Job metadata for the per-unit estimator: units, limits, defaults, the option lists the UI may show (only
 * options with a sourced price), size helpers, and how the legacy project types fold into the new jobs.
 */
import {
  HIDDEN_OPTIONS,
  PER_UNIT_RANGES,
  ROOF_SIZE_BY_HOUSE_SIZE,
  rangesFor,
  type EstimatorJobId,
  type PerUnitRange,
} from "@/data/estimator/per-unit-ranges"
import { ESTIMATOR_SOURCES } from "@/data/estimator/sources"
import type { RoomTypeKey } from "./types"

export interface JobMeta {
  id: EstimatorJobId
  label: string
  searchPhrase: string
  pagePath: string
  /** Legacy project type in lib/types.ts that this job replaces on its page. */
  legacyType: string
  trade: string
}

export const JOBS: Record<EstimatorJobId, JobMeta> = {
  roofing: { id: "roofing", label: "Roofing", searchPhrase: "roof replacement cost", pagePath: "/roofing-cost", legacyType: "roofing", trade: "roofers" },
  painting: { id: "painting", label: "Interior painting", searchPhrase: "interior painting cost", pagePath: "/interior-painting-cost", legacyType: "painting", trade: "painters" },
  flooring: { id: "flooring", label: "Flooring", searchPhrase: "flooring installation cost", pagePath: "/flooring-cost", legacyType: "flooring", trade: "floor installers" },
}

export const ROOFING_LIMITS = { min: 100, max: 10000, default: 1675 }
export const FLOORING_LIMITS = { min: 20, max: 10000, default: 300 }
export const PAINTING_LIMITS = { minRoomSqFt: 100, maxRoomSqFt: 400, maxRooms: 40 }
export const DEFAULT_PAINT_ROOMS: Partial<Record<RoomTypeKey, number>> = { bedroom: 2, "living-room": 1 }

export const DEFAULT_OPTION: Record<"roofing" | "flooring", string> = {
  roofing: "asphalt-architectural",
  flooring: "lvp",
}

/** Which labor reference row splits each roofing material, if any. */
export function roofLaborRef(option: string): string | null {
  if (option.startsWith("asphalt-") || option.startsWith("flat-")) return "roofing.labor-shingle-flat"
  if (option.startsWith("tile-") || option === "slate-natural") return "roofing.labor-tile-slate"
  return null
}

/** Which tear-off row applies to each roofing material. */
export function roofTearOffRef(option: string): string {
  if (option.startsWith("tile-") || option === "slate-natural") return "roofing.tear-off-tile-slate"
  if (option.startsWith("asphalt-") || option.startsWith("metal-") || option === "stone-coated-steel") return "roofing.tear-off-shingle-metal"
  return "roofing.tear-off-general"
}

/**
 * Splits a published installed range into materials + labor, or returns null when the published labor
 * figure does not fit inside the installed range at both ends (then the option stays national).
 */
export function splitInstalled(row: PerUnitRange, laborRow: PerUnitRange | undefined | null):
  | { material: { low: number; high: number }; labor: { low: number; high: number }; method: string }
  | null {
  const installed = row.installed
  if (!installed) return null
  if (row.material) {
    const labor = { low: installed.low - row.material.low, high: installed.high - row.material.high }
    if (labor.low > 0 && labor.high >= labor.low) return { material: row.material, labor, method: "installed minus published material cost" }
    return null
  }
  if (laborRow?.labor) {
    const material = { low: installed.low - laborRow.labor.low, high: installed.high - laborRow.labor.high }
    if (material.low > 0 && material.high >= material.low) return { material, labor: laborRow.labor, method: "installed minus published labor cost" }
  }
  return null
}

function roundTo(value: number, step: number): number {
  return Math.round(value / step) * step
}

/** "Not sure of my roof size?" (a): HomeGuide house-size table (single story, 6:12). Null outside 1,000-4,000. */
export function roofSizeFromHouseSize(houseSqFt: number): number | null {
  const rows = ROOF_SIZE_BY_HOUSE_SIZE.rows
  if (!(houseSqFt >= rows[0][0] && houseSqFt <= rows[rows.length - 1][0])) return null
  for (let i = 1; i < rows.length; i++) {
    const [h0, r0] = rows[i - 1]
    const [h1, r1] = rows[i]
    if (houseSqFt <= h1) return roundTo(r0 + ((houseSqFt - h0) / (h1 - h0)) * (r1 - r0), 5)
  }
  return null
}

/** "Not sure of my roof size?" (b): footprint (incl. overhangs) x the exact slope factor for a rise per 12 in run. */
export function roofSizeFromFootprint(footprintSqFt: number, risePer12: number): number {
  return roundTo(footprintSqFt * Math.sqrt(1 + (risePer12 / 12) ** 2), 5)
}

export interface CatalogOption {
  id: string
  label: string
  /** Published installed $ per unit. */
  perUnit: { low: number; high: number; unitLabel: string }
  /** True when a ZIP adjusts part of this option's price (a published labor split exists). */
  localAdjustment: boolean
  sourceId: string
}

export interface CatalogChoice {
  id: string
  label: string
  /** Accessible name when the visible label is shortened. */
  ariaLabel?: string
  /** One-line published price hint, or empty. */
  hint: string
}

export interface JobCatalog {
  job: JobMeta
  size: {
    unit: string
    unitLabel: string
    min: number
    max: number
    default: number
    helper: string
  }
  options: CatalogOption[]
  defaultOption: string | null
  details: { id: string; label: string; default: string; choices: CatalogChoice[] }[]
  rooms?: { id: RoomTypeKey; label: string; perRoom: { low: number; high: number } }[]
  hidden: { key: string; label: string; reason: string }[]
  sources: (typeof ESTIMATOR_SOURCES)[number][]
}

export function getJobCatalog(job: EstimatorJobId): JobCatalog {
  const meta = JOBS[job]
  const hidden = HIDDEN_OPTIONS.filter((item) => item.job === job).map(({ key, label, reason }) => ({ key, label, reason }))
  const usedSources = new Set(rangesFor(job).map((row) => row.sourceId))
  const sources = ESTIMATOR_SOURCES.filter((source) => usedSources.has(source.id))
  if (job === "roofing") {
    return {
      job: meta,
      size: {
        unit: "sq_ft_roof",
        unitLabel: "sq ft of roof",
        ...ROOFING_LIMITS,
        helper: "Not sure? Use the house-size table (single-story home, 6:12 pitch) or footprint x slope.",
      },
      options: rangesFor("roofing", "material-option").map((row) => ({
        id: row.key,
        label: row.label,
        perUnit: { low: row.installed!.low, high: row.installed!.high, unitLabel: row.unitLabel },
        localAdjustment: splitInstalled(row, PER_UNIT_RANGES.find((r) => r.id === roofLaborRef(row.key))) != null,
        sourceId: row.sourceId,
      })),
      defaultOption: DEFAULT_OPTION.roofing,
      details: [
        {
          id: "tearOff",
          label: "Remove the old roof",
          default: "one-layer",
          choices: [
            { id: "none", label: "No (roof over)", hint: "" },
            { id: "one-layer", label: "Yes, one layer", hint: "$1 to $5 per sq ft depending on the old roof" },
          ],
        },
        {
          id: "decking",
          label: "Roof decking",
          default: "none",
          choices: [
            { id: "none", label: "Keep", ariaLabel: "Keep the decking", hint: "" },
            { id: "replace", label: "Replace", ariaLabel: "Replace all decking", hint: "$2 to $5 per sq ft installed" },
          ],
        },
      ],
      hidden,
      sources,
    }
  }
  if (job === "flooring") {
    return {
      job: meta,
      size: { unit: "sq_ft_floor", unitLabel: "sq ft of floor", ...FLOORING_LIMITS, helper: "Not sure? Multiply each room's length by its width and add them up." },
      options: rangesFor("flooring", "material-option").map((row) => ({
        id: row.key,
        label: row.label,
        perUnit: { low: row.installed!.low, high: row.installed!.high, unitLabel: row.unitLabel },
        localAdjustment: splitInstalled(row, null) != null,
        sourceId: row.sourceId,
      })),
      defaultOption: DEFAULT_OPTION.flooring,
      details: [
        {
          id: "removal",
          label: "Remove the old floor",
          default: "none",
          choices: [
            { id: "none", label: "No", hint: "" },
            { id: "carpet", label: "Remove carpet", hint: "$0.70 to $1.60 per sq ft" },
            { id: "tile", label: "Remove tile", hint: "$2 to $7 per sq ft" },
          ],
        },
        {
          id: "subfloor",
          label: "Subfloor",
          default: "none",
          choices: [
            { id: "none", label: "Keep", ariaLabel: "Keep the subfloor", hint: "" },
            { id: "replace", label: "Replace", ariaLabel: "Replace the subfloor", hint: "$2.20 to $4.75 per sq ft" },
          ],
        },
      ],
      hidden,
      sources,
    }
  }
  return {
    job: meta,
    size: {
      unit: "room",
      unitLabel: "rooms",
      min: 1,
      max: PAINTING_LIMITS.maxRooms,
      default: Object.values(DEFAULT_PAINT_ROOMS).reduce((a, b) => a + (b ?? 0), 0),
      helper: "Count rooms by type, or switch to room sizes (100 to 400 sq ft of floor each).",
    },
    options: [],
    defaultOption: null,
    details: [
      {
        id: "scope",
        label: "What to paint (room-size mode)",
        default: "walls-trim-ceiling",
        choices: [
          { id: "walls", label: "Walls only", hint: "" },
          { id: "walls-trim-ceiling", label: "All surfaces", ariaLabel: "Walls, trim and ceiling", hint: "" },
        ],
      },
      {
        id: "highCeilings",
        label: "Ceilings higher than 10 ft",
        default: "false",
        choices: [
          { id: "false", label: "No", hint: "" },
          { id: "true", label: "Yes", hint: "adds 10% to 50%" },
        ],
      },
    ],
    rooms: rangesFor("painting", "room-type").map((row) => ({
      id: row.key as RoomTypeKey,
      label: row.label,
      perRoom: { low: row.installed!.low, high: row.installed!.high },
    })),
    hidden,
    sources,
  }
}

/**
 * How each legacy project type maps to the new jobs (owner decision Dec 13, 2026: fold laundry and home office,
 * deck boards and concrete; keep their URLs). Only roofing, painting and flooring are built in phase 1.
 */
export const LEGACY_TYPE_PLAN: Record<string, { pagePath: string; job: string; status: "built" | "planned"; note: string }> = {
  roofing: { pagePath: "/roofing-cost", job: "roofing", status: "built", note: "Material choice replaces the Budget / Mid-range / Premium tiers." },
  painting: { pagePath: "/interior-painting-cost", job: "painting", status: "built", note: "Rooms by type, or room sizes with walls-only vs walls + trim + ceiling." },
  flooring: { pagePath: "/flooring-cost", job: "flooring", status: "built", note: "Material choice replaces the tiers." },
  laundry: { pagePath: "/laundry-room-cost", job: "flooring + painting", status: "planned", note: "Retired as its own estimator; the page stays (28 impressions) and will embed flooring + painting." },
  office: { pagePath: "/home-office-cost", job: "flooring + painting", status: "planned", note: "Retired as its own estimator; the page stays (9 impressions) and will embed flooring + painting." },
  decking: { pagePath: "/deck-board-cost", job: "deck (scope: replace boards)", status: "planned", note: "Folds into deck; the page stays (27 impressions). Board-only replacement has no sourced per-sq-ft price yet, so that scope stays hidden." },
  concrete: { pagePath: "/concrete-slab-cost", job: "patio and slab", status: "planned", note: "Folds into patio and slab; the page stays (60 impressions)." },
}
