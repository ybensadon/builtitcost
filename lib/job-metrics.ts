import type { EstimateInput } from "@/lib/types"

export function roundHalf(n: number): number {
  return Math.round(n * 2) / 2
}

export function variantOf(input: Pick<EstimateInput, "variant">): string {
  return typeof input.variant === "string" ? input.variant : ""
}

/** The most cabinet run the room-size estimate returns. It matches the 80 ft limit on a typed-in run (lib/schema.ts). */
export const MAX_DERIVED_RUN_FT = 80

export function cabinetRunFt(input: EstimateInput, perimeter: number): number {
  if (input.cabinetRunFt && input.cabinetRunFt > 0) return input.cabinetRunFt
  return Math.min(MAX_DERIVED_RUN_FT, Math.max(6, roundHalf(perimeter * 0.42)))
}

export function counterSquareFeet(input: EstimateInput, perimeter: number): number {
  return cabinetRunFt(input, perimeter) * 2.1 + (input.includeIsland ? 18 : 0)
}

export function backsplashSquareFeet(input: EstimateInput, perimeter: number): number {
  const run = cabinetRunFt(input, perimeter)
  if (variantOf(input) === "full") return run * Math.max(2, (input.heightFt || 8) - 3.5)
  return run * 1.5
}

export function fenceHeightFt(input: EstimateInput): number {
  if (input.heightFt >= 3) return input.heightFt
  if (input.widthFt >= 3 && input.widthFt <= 8) return input.widthFt
  return variantOf(input).includes("privacy") ? 6 : 4
}

/** Both eaves of a simple gable. Length is one eave. */
export function gutterLinearFeet(input: EstimateInput): number {
  return Math.max(0, input.lengthFt) * 2
}

export function windowUnits(input: EstimateInput): number {
  if (variantOf(input) === "slider") return Math.max(1, Math.round(input.lengthFt / 6))
  return Math.max(1, Math.round((input.lengthFt || 12) / 4))
}

export function slabInches(input: EstimateInput): number {
  const variant = variantOf(input)
  if (variant === "slab-6") return 6
  if (variant === "slab-4" || variant === "concrete") return 4
  if (input.heightFt > 0 && input.heightFt < 1.5) return Math.max(3, Math.round(input.heightFt * 12))
  return 4
}

export function cubicYards(area: number, inches: number): number {
  if (area <= 0 || inches <= 0) return 0
  return (area * (inches / 12)) / 27
}

/** An 80 lb bag yields about 0.6 cubic feet. */
export function concreteBags(yards: number): number {
  return (yards * 27) / 0.6
}

/**
 * Compacted hot-mix asphalt weighs about 145 lb per cubic foot (Iowa DOT HMA
 * manual, chapter 2, "Mix Properties"). Plants sell by the 2,000 lb short ton.
 */
export const ASPHALT_LB_PER_CUFT = 145
export const SHORT_TON_LB = 2000

export function asphaltTons(area: number, inches: number, lbPerCuFt: number = ASPHALT_LB_PER_CUFT): number {
  const cubicFeet = area * (inches / 12)
  return (cubicFeet * lbPerCuFt) / SHORT_TON_LB
}

/**
 * Door and window area the siding estimate subtracts when nobody has measured
 * the openings: one 21 sq ft door plus a 15 sq ft window about every 18 ft of wall.
 */
export function sidingOpeningAllowance(perimeter: number): number {
  return 21 + 15 * Math.max(1, Math.round(Math.max(0, perimeter) / 18))
}

export interface SidingTakeoff {
  gross: number
  openings: number
  net: number
  wrap: number
  trim: number
  starter: number
  nails: number
}

/**
 * Siding quantities for rectangular walls. Shared by the siding estimate
 * (lib/diy-recipes.ts) and /tools/siding-calculator so the two cannot drift.
 */
export function sidingTakeoff(perimeter: number, height: number, openings: number, starterLf: number = perimeter): SidingTakeoff {
  const gross = Math.max(0, perimeter * height)
  const open = Math.max(0, openings)
  const net = Math.max(0, gross - open)
  return {
    gross,
    openings: open,
    net,
    wrap: gross,
    trim: Math.max(0, perimeter) + open / 3,
    starter: Math.max(0, starterLf),
    nails: Math.max(1, Math.ceil(net / 400)),
  }
}

export function pierCount(length: number, width: number): number {
  const area = Math.max(0, length) * Math.max(0, width)
  if (area <= 160) return 4
  if (area <= 280) return 6
  return 9
}

export function retainingHeightFt(input: EstimateInput): number {
  if (input.heightFt >= 1.5 && input.heightFt <= 8) return input.heightFt
  if (input.widthFt >= 1.5 && input.widthFt <= 8) return input.widthFt
  return 3
}

export function primaryPerimeter(length: number, width: number): number {
  return 2 * (Math.max(0, length) + Math.max(0, width))
}
