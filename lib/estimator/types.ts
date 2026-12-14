/**
 * Public types of the per-unit estimator. The result object is documented field by field in
 * docs/estimator/result-object.md (the contract for the phase 2 UI). Bump RESULT_VERSION on a breaking change.
 */
import type { EstimatorJobId, TradeKey } from "@/data/estimator/per-unit-ranges"
import type { BasisLevel, LocationInput, ResolvedLocation, TradeFactor } from "./location"

export const RESULT_VERSION = 1

export type { BasisLevel, EstimatorJobId, LocationInput, ResolvedLocation, TradeFactor, TradeKey }

export type RoomTypeKey =
  | "bathroom"
  | "primary-bathroom"
  | "kitchen"
  | "bedroom"
  | "primary-bedroom"
  | "living-room"
  | "dining-hallway"
  | "basement-open"

export interface RoofingInput {
  job: "roofing"
  /** Roof surface in sq ft (not the house footprint). 100 to 10,000. */
  size: number
  /** Material option id (see the catalog). Default "asphalt-architectural". */
  option?: string
  /** Default "one-layer". */
  tearOff?: "none" | "one-layer"
  /** Default "none". */
  decking?: "none" | "replace"
  location?: LocationInput
}

export interface FlooringInput {
  job: "flooring"
  /** Floor area in sq ft. 20 to 10,000. */
  size: number
  /** Material option id. Default "lvp". */
  option?: string
  /** Default "none". */
  removal?: "none" | "carpet" | "tile"
  /** Default "none". */
  subfloor?: "none" | "replace"
  location?: LocationInput
}

export interface PaintingRoomsInput {
  job: "painting"
  mode: "rooms"
  /** Count per room type, e.g. { bedroom: 2, "living-room": 1 }. 1 to 40 rooms in total. */
  rooms: Partial<Record<RoomTypeKey, number>>
  /** Ceilings higher than 10 ft. Default false. */
  highCeilings?: boolean
  location?: LocationInput
}

export interface PaintingSizeInput {
  job: "painting"
  mode: "room-size"
  /** Floor area of each room in sq ft, 100 to 400 each (the published room sizes). 1 to 40 rooms. */
  roomSizes: number[]
  /** Default "walls-trim-ceiling". */
  scope?: "walls" | "walls-trim-ceiling"
  highCeilings?: boolean
  location?: LocationInput
}

export type EstimateInput = RoofingInput | FlooringInput | PaintingRoomsInput | PaintingSizeInput

export interface MoneyRange {
  low: number
  high: number
}

export interface EstimateLineItem {
  id: string
  label: string
  /** materials: national material prices. labor: the part adjusted by BLS wages. installed: a published
   *  materials-plus-labor figure with no split (never adjusted). */
  kind: "materials" | "labor" | "installed"
  low: number
  high: number
  /** The unit rate used, as published (before any local factor). */
  rate: { low: number; high: number; unitLabel: string; quantity: number }
  /** True when a BLS labor factor was applied to this line. */
  adjusted: boolean
  /** The level of the factor applied (national when not adjusted). */
  basis: BasisLevel
  /** Factor applied (1 when not adjusted). */
  factor: number
  trade?: TradeKey
  sourceIds: string[]
}

export interface EstimateSource {
  id: string
  publisher: string
  title: string
  url: string
  retrieved: string
  /** The published figures this estimate used, verbatim from the page. */
  quotes: string[]
}

export interface EstimateResult {
  version: typeof RESULT_VERSION
  job: EstimatorJobId
  jobLabel: string
  /** The full search phrase for the job, for headings and copy (e.g. "roof replacement cost"). */
  searchPhrase: string
  pagePath: string
  size: { value: number; unit: string; unitLabel: string; display: string }
  option: { id: string; label: string } | null
  /** Every input that changed the result, with the default used when the user left it blank. */
  choices: { id: string; label: string; value: string; valueLabel: string; isDefault: boolean }[]
  currency: "USD"
  /** Installed estimate (materials + labor), rounded to $10. */
  low: number
  high: number
  perUnit: { low: number; high: number; unit: string; unitLabel: string }
  /** Split for the "materials vs labor" row. Only lines with a split count here; installed lines are listed apart. */
  split: { materials: MoneyRange; labor: MoneyRange; installedNoSplit: MoneyRange }
  lineItems: EstimateLineItem[]
  basis: {
    level: BasisLevel
    /** Why this level: "local-labor", "no-location", "location-not-found", "no-labor-split", "no-wage-data". */
    reason: "local-labor" | "no-location" | "location-not-found" | "no-labor-split" | "no-wage-data"
    trades: TradeFactor[]
    wageReference: string
  }
  location: ResolvedLocation
  /** Plain-language assumptions and defaults ("Assumes: ..."). */
  assumptions: string[]
  /** Things the user should know that are not assumptions (e.g. minimum job charge). */
  notes: string[]
  labels: {
    /** Always "AI-assisted planning estimate, not a quote." Show under every price. */
    disclaimer: string
    /** One sentence naming the data level and year (spec 3.6). */
    basisLine: string
    /** e.g. "Per-unit ranges read December 13, 2026 (HomeGuide). Wages: BLS OEWS May 2025." */
    priceDate: string
  }
  sources: EstimateSource[]
  /** ISO date of the newest source read. */
  pricesAsOf: string
}

export class EstimateInputError extends Error {
  field: string
  constructor(field: string, message: string) {
    super(message)
    this.field = field
    this.name = "EstimateInputError"
  }
}
