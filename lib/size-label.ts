import { jobLabel } from "@/data/projects"
import { fenceHeightFt, gutterLinearFeet, retainingHeightFt, windowUnits } from "@/lib/job-metrics"
import type { EstimateInput } from "@/lib/types"

export function projectSizeLabel(input: Pick<EstimateInput, "projectType" | "lengthFt" | "widthFt" | "heightFt" | "variant">, floorArea?: number): string {
  const length = Math.round(input.lengthFt)
  const width = Math.round(input.widthFt)
  const area = Math.round(floorArea ?? input.lengthFt * input.widthFt).toLocaleString("en-US")
  switch (input.projectType) {
    case "fence":
      return `${length} linear ft × ${trimNum(fenceHeightFt(input as EstimateInput))} ft tall`
    case "retaining":
      return `${length} linear ft × ${trimNum(retainingHeightFt(input as EstimateInput))} ft tall`
    case "gutters":
      return `${Math.round(gutterLinearFeet(input as EstimateInput))} linear ft of gutter`
    case "windows":
      return `${windowUnits(input as EstimateInput)} units on a ${length} ft wall`
    case "concrete":
    case "patio":
    case "driveway":
    case "deck":
    case "decking":
    case "shed":
      return `${length}×${width} ft (${area} sq ft)`
    default:
      return `${area} sq ft`
  }
}

/** Last breadcrumb: "8×12 shed", without the city or the SEO title. */
export function shortCrumb(input: Pick<EstimateInput, "projectType" | "lengthFt" | "widthFt" | "heightFt" | "variant">): string {
  if (input.projectType === "vanity") return input.variant === "double" ? "Double vanity" : "Vanity"
  const name = projectMetaName(input.projectType)
  if (input.projectType === "fence" || input.projectType === "retaining" || input.projectType === "closet") {
    return `${trimNum(input.lengthFt)} ft ${name}`
  }
  if (input.projectType === "gutters") return `${Math.round(gutterLinearFeet(input as EstimateInput))} ft gutters`
  if (input.projectType === "windows") return `${windowUnits(input as EstimateInput)} windows`
  return `${trimNum(input.lengthFt)}×${trimNum(input.widthFt)} ${name}`
}

/** Short page heading. The long SEO title stays in the document title. */
export function shortHeadline(input: Pick<EstimateInput, "projectType" | "lengthFt" | "widthFt" | "heightFt" | "variant" | "city" | "state">): string {
  const place = input.city && input.state ? ` in ${input.city}, ${input.state}` : ""
  if (input.projectType === "vanity") {
    return `${input.variant === "double" ? "Double vanity" : "Vanity"}${place}`
  }
  if (input.projectType === "windows") {
    const units = windowUnits(input as EstimateInput)
    return `${windowNoun(input.variant, units)}${place}`
  }
  const name = projectMetaName(input.projectType)
  return `${compactSize(input)} ${name}${place}`
}

/** "2 patio doors", "4 double-hung windows": the unit count plus what the variant actually is. */
function windowNoun(variant: string | undefined, units: number): string {
  const noun = jobLabel("windows", variant).replace(/ replacement$/, "")
  const base = noun.endsWith("window") || noun.endsWith("door") ? noun : `${noun} window`
  return `${units} ${units === 1 ? base : `${base}s`}`
}

const HEADLINE_NAME: Partial<Record<EstimateInput["projectType"], string>> = {
  decking: "deck",
  cabinets: "cabinet doors",
  counters: "countertop",
  gutters: "gutters",
  windows: "windows",
}

function projectMetaName(type: EstimateInput["projectType"]): string {
  if (HEADLINE_NAME[type]) return HEADLINE_NAME[type]!
  return jobLabel(type, undefined).replace(/ remodel| install| build| replacement| system/g, "").trim().toLowerCase()
}

function compactSize(input: Pick<EstimateInput, "projectType" | "lengthFt" | "widthFt" | "heightFt" | "variant">): string {
  const length = trimNum(input.lengthFt)
  const width = trimNum(input.widthFt)
  switch (input.projectType) {
    case "fence":
    case "retaining":
    case "closet":
    case "gutters":
      return input.projectType === "gutters"
        ? `${Math.round(gutterLinearFeet(input as EstimateInput))} ft`
        : `${length} ft`
    case "windows":
      return `${windowUnits(input as EstimateInput)} windows`
    case "vanity":
      return input.variant === "double" ? "Double vanity" : "Vanity"
    case "cabinets":
    case "counters":
    case "backsplash":
      if (Math.round(input.widthFt) <= 1) return `${length} ft`
      return `${length}×${width} ft`
    default:
      return `${length}×${width} ft`
  }
}

export function projectJobLabel(input: Pick<EstimateInput, "projectType" | "variant">): string {
  return jobLabel(input.projectType, input.variant)
}

function trimNum(value: number): string {
  const rounded = Math.round(value * 10) / 10
  return Number.isInteger(rounded) ? String(rounded) : rounded.toFixed(1)
}
