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

/** Calculator slug -> the job cost page it feeds (CLEANUP item 9). Only pages that exist today. */
export const TOOL_JOB_PAGE: Record<string, { href: string; label: string }> = {
  "concrete-slab": { href: "/concrete-slab-cost", label: "Concrete slab cost" },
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
