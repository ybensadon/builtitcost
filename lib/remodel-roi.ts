import { narById, type NarRecovery } from "@/data/nar-remodeling-2025"
import {
  PRICE_REGION_TO_CVV,
  cvvFigure,
  cvvProject,
  cvvRegionFigure,
  cvvRegionLabel,
  type CvvFigure,
  type CvvProject,
  type CvvRegionId,
} from "@/data/cost-vs-value-2025"
import type { ProjectType, Tier } from "@/lib/types"

export interface CvvPlacement {
  kind: "cvv"
  project: CvvProject
  why: string
  national: CvvFigure
  region: { id: CvvRegionId; label: string; figure: CvvFigure } | null
  regionNote: string
  nar: NarRecovery | null
}

export interface NarPlacement {
  kind: "nar"
  nar: NarRecovery
  why: string
}

export interface NonePlacement {
  kind: "none"
  note: string
}

export type RoiPlacement = CvvPlacement | NarPlacement | NonePlacement

const UNMAPPED: Partial<Record<ProjectType, string>> = {
  fence: "A wood fence is not one of the 28 projects in the 2025 Cost vs. Value report, so no resale percentage is shown.",
  concrete: "A slab, gazebo pad, or pier set is not one of the 28 projects in the 2025 report, so no resale percentage is shown.",
  flooring: "A flooring-only job is not its own line in the 2025 report, so no resale percentage is shown.",
  painting: "Interior painting is not one of the 28 projects in the 2025 report, so no resale percentage is shown.",
  drywall: "Drywall on its own is not one of the 28 projects in the 2025 report, so no resale percentage is shown.",
  counters: "A countertop swap is part of a kitchen in the 2025 report, not its own line, so no resale percentage is shown.",
  cabinets: "New doors or veneer on the existing boxes are not the report’s minor kitchen remodel, which also includes counters and appliances. No percentage is applied.",
  backsplash: "A backsplash is not its own line in the 2025 report, so no resale percentage is shown.",
  vanity: "A vanity swap is not the report’s bath remodel, so no resale percentage is shown.",
  decking: "Replacing boards on a frame that stays is not the report’s deck addition, so no resale percentage is shown.",
  gutters: "Gutters are not one of the 28 projects in the 2025 report, so no resale percentage is shown.",
  driveway: "A driveway is not one of the 28 projects in the 2025 report, so no resale percentage is shown.",
  retaining: "A garden retaining wall is not one of the 28 projects in the 2025 report, so no resale percentage is shown.",
  shed: "A shed is not one of the 28 projects in the 2025 report, so no resale percentage is shown.",
  laundry: "A laundry refresh is not one of the 28 projects in the 2025 report, so no resale percentage is shown.",
  office: "A home office refresh is not one of the 28 projects in the 2025 report, so no resale percentage is shown.",
  addition: "A rectangular room addition is not the report’s primary-suite addition or bathroom addition, so no resale percentage is shown.",
}

function regionNote(priceRegionId: string, regionId: CvvRegionId | null): string {
  if (regionId) {
    return `The ${cvvRegionLabel(regionId)} column is shown because this price region matches that Cost vs. Value region. The national figure stays beside it.`
  }
  if (priceRegionId === "national" || priceRegionId === "") {
    return "The national column is shown. The resale index lists the report’s nine regions beside it."
  }
  return "This price region is not one of the report’s nine regions, so the national figure is the one to read. The Northeast, Mid-Atlantic, Southeast, Midwest, and South Central price regions each cover more than one report region."
}

function cvv(id: string, why: string, priceRegionId: string, narId: string | null): CvvPlacement {
  const project = cvvProject(id)
  const regionId = PRICE_REGION_TO_CVV[priceRegionId] ?? null
  return {
    kind: "cvv",
    project,
    why,
    national: cvvFigure(project.national),
    region: regionId
      ? { id: regionId, label: cvvRegionLabel(regionId), figure: cvvRegionFigure(project, regionId) }
      : null,
    regionNote: regionNote(priceRegionId, regionId),
    nar: narId ? narById(narId) : null,
  }
}

export function roiPlacement(
  projectType: ProjectType,
  tier: Tier,
  variant: string,
  priceRegionId: string,
): RoiPlacement {
  switch (projectType) {
    case "kitchen":
      return cvv(
        "kitchen-major-mid",
        "This takeoff replaces cabinet boxes, counters, a backsplash, flooring, and a sink. It does not include appliances or installation. The report line used here is the major midrange kitchen remodel, which replaces cabinets. The minor kitchen line is a lighter refresh and is not applied.",
        priceRegionId,
        "kitchen-complete",
      )
    case "bathroom":
      return cvv(
        "bath-midrange",
        "This is one bathroom: tile, a vanity, and fixtures. The matching report line is the midrange bath remodel. The upscale and universal-design baths are separate projects and are not chosen from the quality tier on this page.",
        priceRegionId,
        "bathroom",
      )
    case "deck":
      return tier === "budget"
        ? cvv(
            "deck-wood",
            "Budget decking in this price file is pressure-treated wood, so the wood deck addition is the matching line. The report project is a full deck, frame included.",
            priceRegionId,
            null,
          )
        : cvv(
            "deck-composite",
            "Mid-range and premium decking in this price file is composite, so the composite deck addition is the matching line. The report project is a full deck, frame included.",
            priceRegionId,
            null,
          )
    case "roofing":
      return cvv(
        "roof-asphalt",
        "Field shingles in this price file are asphalt. The report’s metal roof is a different product and is not applied.",
        priceRegionId,
        null,
      )
    case "siding":
      return variant === "fiber" || tier === "premium"
        ? cvv(
            "siding-fiber",
            "This list is fiber-cement lap siding. The premium tier uses fiber cement even when the variant started as vinyl, which is how the takeoff is priced.",
            priceRegionId,
            null,
          )
        : cvv(
            "siding-vinyl",
            "This list is vinyl lap siding, which matches the report’s vinyl siding replacement.",
            priceRegionId,
            null,
          )
    case "windows":
      if (variant === "slider") {
        return {
          kind: "none",
          note: "Patio doors are not the report’s window-replacement project, and they are not the fiberglass grand-entrance door. No resale percentage is shown.",
        }
      }
      return tier === "premium"
        ? cvv(
            "windows-wood",
            "The premium double-hung unit in this price file is clad wood. The report’s wood-window line is the closest published category.",
            priceRegionId,
            "wood-windows",
          )
        : cvv(
            "windows-vinyl",
            "Budget and mid-range double-hung units in this price file are vinyl, which matches the report’s vinyl window replacement.",
            priceRegionId,
            "vinyl-windows",
          )
    case "basement":
      return cvv(
        "basement",
        "Finishing an existing basement is the report’s basement remodel. Those figures are for an installed project. This page is a material takeoff.",
        priceRegionId,
        "basement",
      )
    case "patio":
      return cvv(
        "patio",
        "A paver patio is filed under the report’s backyard patio. That line is an installed project with its own specification. This page counts paver materials.",
        priceRegionId,
        null,
      )
    case "closet":
      return {
        kind: "nar",
        nar: narById("closet"),
        why: "The 2025 Cost vs. Value report has no closet project. The NAR report’s cost-recovery chart includes a closet renovation and publishes a percent, not a job-cost and resale-value pair, so only that percent is shown.",
      }
    default:
      return {
        kind: "none",
        note: UNMAPPED[projectType] ?? "This project type has no matching published resale figure, so no percentage is shown.",
      }
  }
}

export function formatRoiPercent(percent: number): string {
  const rounded = Math.round(percent * 10) / 10
  const text = Number.isInteger(rounded) ? String(rounded) : rounded.toFixed(1)
  return `${text}%`
}

/** Applies a published recovery rate to a cost. The result is an illustration, not a forecast. */
export function illustratedResale(cost: number, percent: number): number {
  if (!Number.isFinite(cost) || cost <= 0 || !Number.isFinite(percent)) return 0
  return Math.round(cost * (percent / 100))
}
