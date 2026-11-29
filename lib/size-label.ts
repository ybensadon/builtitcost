import { jobLabel } from "@/data/projects"
import { fenceHeightFt, gutterLinearFeet, retainingHeightFt, windowUnits } from "@/lib/job-metrics"
import type { EstimateInput } from "@/lib/types"

export function projectSizeLabel(input: Pick<EstimateInput, "projectType" | "lengthFt" | "widthFt" | "heightFt" | "variant">, floorArea?: number): string {
  const length = Math.round(input.lengthFt)
  const width = Math.round(input.widthFt)
  const area = Math.round(floorArea ?? input.lengthFt * input.widthFt).toLocaleString("en-US")
  switch (input.projectType) {
    case "fence":
      return `${length} lin ft × ${trimNum(fenceHeightFt(input as EstimateInput))} ft tall`
    case "retaining":
      return `${length} lin ft × ${trimNum(retainingHeightFt(input as EstimateInput))} ft tall`
    case "gutters":
      return `${Math.round(gutterLinearFeet(input as EstimateInput))} lin ft of gutter`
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

export function projectJobLabel(input: Pick<EstimateInput, "projectType" | "variant">): string {
  return jobLabel(input.projectType, input.variant)
}

function trimNum(value: number): string {
  const rounded = Math.round(value * 10) / 10
  return Number.isInteger(rounded) ? String(rounded) : rounded.toFixed(1)
}
