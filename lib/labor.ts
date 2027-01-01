import { laborOverride, laborSourceLabel, type LaborSourceOverride } from "@/data/labor-sources"
import type { Tier } from "@/data/prices"
import { formatMoney, money } from "@/lib/format"
import type { ProjectType } from "@/lib/types"

/**
 * Workspace labor rates. These are the same figures lib/estimate.ts already uses.
 * A later change can override one project type here without touching the UI.
 */
export const LABOR_RATES: Record<ProjectType, Record<Tier, { low: number; high: number; basis: string }>> = {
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


/** Labor rows with no cited source in the repo. Installed totals for these types stay labeled as planning estimates. */
export const UNCITED_LABOR_TYPES: readonly ProjectType[] = [
  "kitchen",
  "bathroom",
  "basement",
  "cabinets",
  "backsplash",
  "vanity",
  "decking",
  "gutters",
  "retaining",
  "shed",
  "closet",
  "laundry",
  "office",
  "addition",
]

export function laborRates(type: ProjectType, tier: Tier): { low: number; high: number; basis: string } {
  const cited = laborOverride(type)
  if (cited) return { low: cited.low, high: cited.high, basis: cited.basis }
  return LABOR_RATES[type][tier]
}

/** Cited HomeGuide band for fence, concrete slab, and paver patio. Other types stay on LABOR_RATES. */
export function citedLaborSource(type: ProjectType): LaborSourceOverride | undefined {
  return laborOverride(type)
}

export { laborSourceLabel }

export function laborIsUncited(type: ProjectType): boolean {
  return (UNCITED_LABOR_TYPES as readonly string[]).includes(type)
}

export function installedBand(materialTotal: number, laborLow: number, laborHigh: number): { low: number; high: number } {
  return { low: money(materialTotal + laborLow), high: money(materialTotal + laborHigh) }
}

export function formatInstalledRange(materialTotal: number, laborLow: number, laborHigh: number): string {
  const band = installedBand(materialTotal, laborLow, laborHigh)
  return `${formatMoney(band.low)}–${formatMoney(band.high)}`
}

/** Whole-dollar installed range, using the same Math.round the rest of the site uses for whole dollars. */
export function formatInstalledRangeWhole(materialTotal: number, laborLow: number, laborHigh: number): string {
  const band = installedBand(materialTotal, laborLow, laborHigh)
  return `${formatMoney(Math.round(band.low), 0)}–${formatMoney(Math.round(band.high), 0)}`
}

export function installedCaption(type: ProjectType): string {
  if (laborIsUncited(type)) return "Planning estimate, not a quote"
  return "Materials plus labor. Planning estimate, not a quote"
}
