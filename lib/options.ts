import type { ProjectType } from "@/lib/types"

/** Phase 1 Options destination: comparison guides on the existing Guides page. No new hub. */
export const OPTIONS_HREF = "/guides#comparisons"

/** Phase 1 Quotes destination: the existing quote checker. No new hub. */
export const QUOTES_HREF = "/quote-checker"

export const PROJECTS_HREF = "/estimate"

/**
 * Existing comparison and keep-or-replace pages, used until an options intake exists.
 * Projects without a dedicated comparison fall back to their cost page.
 */
export const PROJECT_OPTIONS_HREF: Record<ProjectType, string> = {
  kitchen: "/tools/kitchen-remodel-cost-calculator",
  bathroom: "/bathroom-remodel-cost",
  flooring: "/guides/lvp-vs-laminate-vs-hardwood",
  painting: "/interior-painting-cost",
  drywall: "/drywall-cost",
  deck: "/guides/wood-vs-composite-deck",
  roofing: "/guides/metal-roof-vs-shingles-cost",
  basement: "/basement-finishing-cost",
  fence: "/fence-cost",
  concrete: "/guides/bags-vs-ready-mix",
  patio: "/guides/concrete-vs-pavers",
  counters: "/guides/quartz-vs-granite-cost",
  cabinets: "/guides/cabinet-refacing-vs-new-doors",
  backsplash: "/tile-backsplash-cost",
  vanity: "/vanity-replacement-cost",
  decking: "/guides/wood-vs-composite-deck",
  gutters: "/gutter-cost",
  siding: "/guides/vinyl-vs-fiber-cement-siding-cost",
  windows: "/window-replacement-cost",
  driveway: "/guides/concrete-vs-asphalt-driveway",
  retaining: "/retaining-wall-cost",
  shed: "/guides/shed-cost-by-build-type",
  closet: "/closet-system-cost",
  laundry: "/laundry-room-cost",
  office: "/home-office-cost",
  addition: "/room-addition-cost",
}

export function optionsHrefFor(type: ProjectType): string {
  return PROJECT_OPTIONS_HREF[type]
}

export const COMPARISON_GUIDES: { href: string; label: string }[] = [
  { href: "/guides/concrete-vs-asphalt-driveway", label: "Asphalt vs. concrete driveway" },
  { href: "/guides/concrete-vs-pavers", label: "Concrete versus pavers" },
  { href: "/guides/wood-vs-composite-deck", label: "Wood versus composite deck" },
  { href: "/guides/vinyl-vs-fiber-cement-siding-cost", label: "Vinyl vs fiber cement siding" },
  { href: "/guides/metal-roof-vs-shingles-cost", label: "Metal roof vs shingles" },
  { href: "/guides/lvp-vs-laminate-vs-hardwood", label: "LVP, laminate, and hardwood" },
  { href: "/guides/quartz-vs-granite-cost", label: "Quartz vs granite" },
  { href: "/guides/cabinet-refacing-vs-new-doors", label: "Cabinet refacing vs new doors" },
  { href: "/guides/bags-vs-ready-mix", label: "Bags vs ready-mix" },
  { href: "/guides/shed-cost-by-build-type", label: "Shed cost by build type" },
  { href: "/tools/kitchen-remodel-cost-calculator", label: "Kitchen keep, reface, or replace" },
]
