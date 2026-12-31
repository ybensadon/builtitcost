/**
 * Cited labor bands that replace the workspace LABOR table for one project type.
 *
 * A row is used only when the cited band is the same unit as the engine's labor quantity
 * and the cited band is narrower than, or equal to, the current LABOR band on every tier.
 * Wider cited bands are listed in the pull request and are not applied here.
 *
 * The LABOR table in lib/estimate.ts stays the fallback for every other project type.
 * Phase 1 can read the same override through laborOverride() without editing LABOR.
 */
import type { ProjectType } from "@/lib/types"

export interface LaborSourceOverride {
  type: ProjectType
  low: number
  high: number
  /** Same basis string the LABOR table uses for this project type. */
  basis: string
  publisher: string
  title: string
  url: string
  /** Date printed on the source page. */
  published: string
  /** Date this override was checked against the live page. */
  retrieved: string
  /** Exact phrase on the source page that carries the labor figures. */
  quote: string
}

export const LABOR_SOURCE_OVERRIDES: readonly LaborSourceOverride[] = [
  {
    type: "fence",
    low: 15,
    high: 20,
    basis: "lin ft of fence",
    publisher: "HomeGuide",
    title: "How Much Does a Wood Fence Cost? (2026)",
    url: "https://homeguide.com/costs/wood-fence-cost",
    published: "December 22, 2025",
    retrieved: "2026-12-31",
    quote: "Labor | $15 – $20 | $5 – $15. Privacy column, fences up to 6 feet tall.",
  },
  {
    type: "concrete",
    low: 3,
    high: 5,
    basis: "sq ft of slab",
    publisher: "HomeGuide",
    title: "How Much Does a Concrete Slab Cost? (2026)",
    url: "https://homeguide.com/costs/concrete-slab-cost",
    published: "February 3, 2026",
    retrieved: "2026-12-31",
    quote: "Concrete slab installers charge $3 to $5 per square foot for labor on average. This includes concrete form creation, which holds the materials in place while they cure.",
  },
  {
    type: "patio",
    low: 6,
    high: 10,
    basis: "sq ft of patio",
    publisher: "HomeGuide",
    title: "How Much Does a Patio Cost? (2026)",
    url: "https://homeguide.com/costs/patio-cost",
    published: "December 23, 2025",
    retrieved: "2026-12-31",
    quote: "Brick or concrete pavers | $4 – $7 | $6 – $10 | $10 – $17",
  },
]

export function laborOverride(type: ProjectType): LaborSourceOverride | undefined {
  return LABOR_SOURCE_OVERRIDES.find((row) => row.type === type)
}

/** Short credit shown next to a sourced labor range. */
export function laborSourceLabel(source: LaborSourceOverride): string {
  return `${source.publisher}, ${source.title}, ${source.published}`
}
