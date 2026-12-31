import type { FloorMaterial, ProjectType, Tier } from "@/lib/types"
import { extraProjects } from "@/data/extra-projects"

export interface ProjectVariant {
  id: string
  label: string
  noun: string
}

export interface DimensionLabels {
  length: string
  width: string
  /** Null hides the third dimension field. */
  height?: string | null
}

export interface ProjectMeta {
  type: ProjectType
  name: string
  noun: string
  guideSlug: string
  guideTitle: string
  /** Title tag when it should be longer than the H1 (`guideTitle`). */
  seoTitle?: string
  /** Inbound link text when it should differ from the H1. */
  linkLabel?: string
  guideDescription: string
  lede: string
  blurb: string
  includes: string[]
  /** A typical size row. `variant` is the project variant that row prices, when it is not the default. */
  typical: { length: number; width: number; label: string; variant?: string }[]
  dimensionHint: string
  variants?: ProjectVariant[]
  dimensions?: DimensionLabels
  /** Fence and wall elevations store the height in the width field. */
  heightFromWidth?: boolean
}

export const projectList: ProjectMeta[] = [
  {
    type: "kitchen",
    name: "Kitchen",
    noun: "kitchen remodel",
    guideSlug: "kitchen-remodel-cost",
    guideTitle: "Kitchen remodel cost by size and tier (2026)",
    linkLabel: "Kitchen remodel cost by size and tier",
    guideDescription:
      "Mid-range 168 sq ft kitchen: $20,678.21 in materials and $21,000–$31,080 in labor, national, November 2026. Cited public sources, not quotes.",
    lede: "Cabinets, counters, tile, and the boxes of backsplash you will actually order.",
    blurb: "Cabinets by the foot, counters, backsplash boxes, flooring, and fixtures.",
    includes: [
      "Base and wall cabinets",
      "Countertop and island allowance",
      "Backsplash tile, thinset, and grout",
      "Flooring with waste and box counts",
      "Sink, faucet, and paint",
    ],
    typical: [
      { length: 10, width: 12, label: "Small galley, 120 sq ft" },
      { length: 12, width: 14, label: "Typical kitchen, 168 sq ft" },
      { length: 14, width: 18, label: "Large kitchen, 252 sq ft" },
    ],
    dimensionHint: "Length and width are the room, not just the cabinet run.",
  },
  {
    type: "bathroom",
    name: "Bathroom",
    noun: "bathroom remodel",
    guideSlug: "bathroom-remodel-cost",
    guideTitle: "Bathroom remodel cost: materials list",
    linkLabel: "Bathroom remodel cost",
    guideDescription:
      "Bathroom remodel cost starts with a materials list: floor and wet-wall tile, cement board, a vanity and fixtures. Labor is shown separately.",
    lede: "Tile, cement board, a vanity, and the fixture set — counted before you open a wall.",
    blurb: "Wet-wall tile, floor tile, vanity, toilet, and a shower enclosure.",
    includes: [
      "Floor and wet-wall tile with waste",
      "Cement board and waterproofing",
      "Vanity, top, faucet, and toilet",
      "Shower valve, trim, and enclosure",
      "Fan, mirror, and paint for the dry walls",
    ],
    typical: [
      { length: 5, width: 8, label: "Hall bath, 40 sq ft" },
      { length: 8, width: 9, label: "Full bath, 72 sq ft" },
      { length: 10, width: 12, label: "Primary bath, 120 sq ft" },
    ],
    dimensionHint: "Use the finished room size. Wet-wall tile follows the tub or shower choice.",
  },
  {
    type: "flooring",
    name: "Flooring",
    noun: "flooring install",
    guideSlug: "flooring-cost",
    guideTitle: "Flooring material cost",
    guideDescription:
      "Flooring materials lists for LVP, laminate, engineered hardwood, tile, and carpet, with waste, box counts, underlayment, and baseboard.",
    lede: "Boxes, rolls, and baseboard sticks for the floor you are about to cover.",
    blurb: "Field material, underlayment, transitions, and baseboard.",
    includes: [
      "Field flooring with a waste factor",
      "Box or roll counts",
      "Underlayment or mortar and grout",
      "Transitions, fasteners, and shoe molding",
      "Baseboard linear feet",
    ],
    typical: [
      { length: 12, width: 14, label: "One room, 168 sq ft" },
      { length: 18, width: 22, label: "Open area, 396 sq ft" },
      { length: 28, width: 32, label: "Most of a level, 896 sq ft" },
    ],
    dimensionHint: "Enter the area being covered. Closets you will floor should be inside the rectangle or sketched.",
  },
  {
    type: "painting",
    name: "Painting",
    noun: "interior painting",
    guideSlug: "interior-painting-cost",
    guideTitle: "Interior painting material cost",
    guideDescription:
      "Gallons of paint, primer, and trim coating from room size, ceiling height, coats, and door and window deductions.",
    lede: "Gallons, not guesses: walls, ceiling, primer, and trim from the room you measure.",
    blurb: "Wall and ceiling gallons, primer, tape, and caulk.",
    includes: [
      "Wall paint by coverage and coat count",
      "Ceiling paint",
      "Primer",
      "Trim paint",
      "Tape, caulk, and drop cloths",
    ],
    typical: [
      { length: 12, width: 12, label: "Bedroom, 144 sq ft" },
      { length: 16, width: 20, label: "Living room, 320 sq ft" },
      { length: 24, width: 30, label: "Open level, 720 sq ft" },
    ],
    dimensionHint: "Ceiling height changes wall area. Doors and windows are deducted.",
  },
  {
    type: "drywall",
    name: "Drywall",
    noun: "drywall install",
    guideSlug: "drywall-cost",
    guideTitle: "Drywall material cost",
    guideDescription:
      "Drywall sheet counts, screws, joint compound, tape, and corner bead from wall and ceiling area, with a waste factor.",
    lede: "Sheets, mud, and tape from the walls and ceiling, rounded up to whole boards.",
    blurb: "4×8 sheets, screws, compound, tape, and corner bead.",
    includes: [
      "4×8 sheets with 10% waste",
      "Screws by the pound",
      "Joint compound buckets",
      "Tape and corner bead",
      "PVA primer",
    ],
    typical: [
      { length: 12, width: 14, label: "One room, 168 sq ft" },
      { length: 16, width: 20, label: "Large room, 320 sq ft" },
      { length: 24, width: 30, label: "Open basement, 720 sq ft" },
    ],
    dimensionHint: "Include the ceiling unless you turn that off. Openings come out of the wall area.",
  },
  {
    type: "deck",
    name: "Deck",
    noun: "deck build",
    guideSlug: "deck-building-cost",
    guideTitle: "Deck material cost",
    guideDescription:
      "Deck board counts, joists, beams, posts, concrete bags, fasteners, and railing from a rectangular deck size.",
    lede: "See what a new deck should cost, and compare it with keeping the frame and replacing only the boards.",
    blurb: "Decking, joists, beams, posts, concrete, and railing.",
    includes: [
      "Decking with 10% waste and 12-ft board counts",
      "Joists at 16 inches on center",
      "Rim, double beam, and posts",
      "80 lb concrete bags and cubic yards",
      "Hangers, screws, and railing",
    ],
    typical: [
      { length: 12, width: 10, label: "Small deck, 120 sq ft" },
      { length: 16, width: 12, label: "Typical deck, 192 sq ft" },
      { length: 20, width: 16, label: "Large deck, 320 sq ft" },
    ],
    dimensionHint: "Length runs along the house. Height is the walking surface above grade.",
  },
  {
    type: "roofing",
    name: "Roofing",
    noun: "roof replacement",
    guideSlug: "roofing-cost",
    guideTitle: "Roofing material cost",
    guideDescription:
      "Shingle bundles, underlayment, ice-and-water, drip edge, and ridge materials from footprint and roof pitch.",
    lede: "Bundles, rolls, and sticks for a simple gable, adjusted for pitch and waste.",
    blurb: "Shingles, underlayment, ice-and-water, drip edge, and ridge.",
    includes: [
      "Field shingles in bundles",
      "Pitch factor and waste",
      "Synthetic or felt underlayment",
      "Ice-and-water at the eaves",
      "Drip edge, starter, ridge cap, and vents",
    ],
    typical: [
      { length: 32, width: 24, label: "Smaller house, 768 sq ft footprint" },
      { length: 40, width: 28, label: "Typical gable, 1,120 sq ft footprint" },
      { length: 50, width: 36, label: "Larger roof, 1,800 sq ft footprint" },
    ],
    dimensionHint: "Length and width are the footprint. Pitch is rise per 12 inches of run. A simple gable is assumed.",
  },
  {
    type: "basement",
    name: "Basement",
    noun: "basement finish",
    guideSlug: "basement-finishing-cost",
    guideTitle: "Basement finishing and remodel cost",
    guideDescription:
      "Basement finishing and remodel cost: studs, insulation, drywall, flooring, paint and a rough electrical device count. Labor is shown separately.",
    lede: "Studs, insulation, drywall, a floor, and a device count for finishing an existing basement. People also search for this as basement remodel cost; it is the same job as finishing a basement.",
    blurb: "Framing, insulation, drywall, flooring, paint, and rough electrical.",
    includes: [
      "2×4 studs and plates",
      "Batt insulation",
      "Drywall, tape, and compound",
      "Flooring and baseboard",
      "Devices, boxes, and cable rolls",
    ],
    typical: [
      { length: 18, width: 16, label: "Partial finish, 288 sq ft" },
      { length: 24, width: 18, label: "Typical basement, 432 sq ft" },
      { length: 32, width: 24, label: "Large basement, 768 sq ft" },
    ],
    dimensionHint: "Measure the area you will finish. Egress window is optional and is the window unit only.",
  },
  ...extraProjects,
]

export const projects: Record<ProjectType, ProjectMeta> = Object.fromEntries(
  projectList.map((project) => [project.type, project]),
) as Record<ProjectType, ProjectMeta>

export function projectMeta(type: ProjectType): ProjectMeta {
  return projects[type]
}

export function projectByGuideSlug(slug: string): ProjectMeta | undefined {
  return projectList.find((project) => project.guideSlug === slug)
}

export const tierLabel: Record<Tier, string> = {
  budget: "Budget",
  midrange: "Mid-range",
  premium: "Premium",
}

export const floorMaterialLabel: Record<FloorMaterial, string> = {
  lvp: "Luxury vinyl plank",
  laminate: "Laminate",
  engineered: "Engineered hardwood",
  tile: "Tile",
  carpet: "Carpet",
}

export function guidePath(type: ProjectType): string {
  return `/${projects[type].guideSlug}`
}

/** Visible text of a link to a cost page. The page's own H1 stays `guideTitle`. */
export function projectLinkLabel(project: ProjectMeta): string {
  return project.linkLabel ?? project.guideTitle
}

/**
 * Anchor in the city page "Cost pages for projects in {city}" block.
 * Only kitchen, bathroom, and basement use a remodel phrase. Every other type stays "{name} cost".
 */
const CITY_COST_ANCHOR: Partial<Record<ProjectType, string>> = {
  kitchen: "Kitchen remodel cost",
  bathroom: "Bathroom remodel cost",
  basement: "Basement finishing and remodel cost",
}

export function cityCostAnchor(type: ProjectType): string {
  return CITY_COST_ANCHOR[type] ?? `${projects[type].name} cost`
}

export function defaultVariant(type: ProjectType): string {
  return projects[type].variants?.[0]?.id ?? ""
}

export function jobLabel(type: ProjectType, variant: string | undefined): string {
  const meta = projects[type]
  const match = meta.variants?.find((item) => item.id === variant)
  return match?.noun ?? meta.noun
}
