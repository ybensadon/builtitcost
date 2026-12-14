import type { ProjectMeta } from "@/data/projects"

/** The unit line on each hub card ("per sq ft", "per linear ft", ...). Text only: no prices here. */
export function hubUnitLabel(project: Pick<ProjectMeta, "type" | "heightFromWidth">): string {
  switch (project.type) {
    case "fence":
    case "retaining":
    case "gutters":
    case "closet":
      return "per linear ft"
    case "windows":
      return "per window"
    case "vanity":
      return "per vanity"
    case "painting":
      return "per room"
    default:
      return "per sq ft"
  }
}

/**
 * Tools with no cost hub. They link the guide named here instead of a hub.
 * Mulch and soil have no cost page of their own.
 */
export const TOOL_PARENT_EXEMPT: Record<string, { href: string; label: string }> = {
  "mulch-calculator": { href: "/guides/mulch-and-topsoil-coverage", label: "Mulch and topsoil coverage" },
  "soil-calculator": { href: "/guides/mulch-and-topsoil-coverage", label: "Mulch and topsoil coverage" },
}

/** Calculator slug -> the job cost page it feeds. Money tools are not job tools. */
export const TOOL_JOB_PAGE: Record<string, { href: string; label: string }> = {
  "concrete-slab": { href: "/concrete-slab-cost", label: "Concrete slab cost" },
  "concrete-footing": { href: "/concrete-slab-cost", label: "Concrete slab cost" },
  "concrete-column": { href: "/deck-building-cost", label: "Deck building cost" },
  "concrete-post-holes": { href: "/fence-cost", label: "Fence cost" },
  "gravel-calculator": { href: "/driveway-cost", label: "Driveway cost" },
  "cubic-yard-converter": { href: "/concrete-slab-cost", label: "Concrete slab cost" },
  "lumber-calculator": { href: "/deck-building-cost", label: "Deck building cost" },
  "stair-calculator": { href: "/deck-building-cost", label: "Deck building cost" },
  "paver-calculator": { href: "/paver-patio-cost", label: "Paver patio cost" },
  "fence-calculator": { href: "/fence-cost", label: "Fence cost" },
  "deck-board-calculator": { href: "/deck-board-cost", label: "Deck board cost" },
  "tile-flooring-calculator": { href: "/flooring-cost", label: "Flooring cost" },
  "drywall-calculator": { href: "/drywall-cost", label: "Drywall cost" },
  "paint-calculator": { href: "/interior-painting-cost", label: "Interior painting cost" },
  "countertop-calculator": { href: "/countertop-replacement-cost", label: "Countertop replacement cost" },
  "kitchen-remodel-cost-calculator": { href: "/kitchen-remodel-cost", label: "Kitchen remodel cost" },
  "roofing-calculator": { href: "/roofing-cost", label: "Roof replacement cost" },
  "asphalt-calculator": { href: "/driveway-cost", label: "Driveway cost" },
  "siding-calculator": { href: "/siding-cost", label: "Siding cost" },
}
