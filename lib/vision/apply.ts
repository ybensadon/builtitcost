import { starterSketch } from "@/lib/geometry"
import type { PhotoAnalysis } from "@/lib/vision/schema"
import type { CustomLine, EstimateInput, ProjectType, SketchOpening } from "@/lib/types"

export interface AnalysisAcceptance {
  projectType: boolean
  dimensions: boolean
  openings: boolean
  lineIds: string[]
  projectTypeValue: ProjectType | null
  lengthFt: number | null
  widthFt: number | null
  heightFt: number | null
}

export function applyAnalysis(
  input: EstimateInput,
  analysis: PhotoAnalysis,
  acceptance: AnalysisAcceptance,
): EstimateInput {
  let next: EstimateInput = { ...input, sketch: { ...input.sketch, rooms: [...input.sketch.rooms], openings: [...input.sketch.openings] } }

  const projectType = acceptance.projectType ? acceptance.projectTypeValue ?? analysis.projectType : null
  if (projectType) next = { ...next, projectType }

  const length = acceptance.lengthFt ?? analysis.dimensions.lengthFt
  const width = acceptance.widthFt ?? analysis.dimensions.widthFt
  const height = acceptance.heightFt ?? analysis.dimensions.heightFt
  const canApplyDims = acceptance.dimensions && length != null && width != null && length >= 3 && width >= 3

  if (canApplyDims) {
    const ceiling = height != null && height >= 6 && height <= 20 ? height : next.heightFt
    const openings = acceptance.openings ? openingsForRoom("room-ai", analysis) : []
    next = {
      ...next,
      lengthFt: round(length),
      widthFt: round(width),
      heightFt: round(ceiling),
      useSketch: true,
      sketch:
        openings.length > 0
          ? {
              rooms: [
                {
                  id: "room-ai",
                  name: roomName(next.projectType),
                  x: 0,
                  y: 0,
                  length: round(length),
                  width: round(width),
                },
              ],
              openings,
            }
          : starterSketch(next.projectType, round(length), round(width), roomName(next.projectType)),
    }
  }

  const accepted = new Set(acceptance.lineIds)
  const extras: CustomLine[] = analysis.suggestedLines
    .filter((line) => accepted.has(line.id))
    .map((line) => ({
      id: `ai-${line.id}`.slice(0, 40),
      name: line.name,
      category: line.category || "From photos",
      unit: line.unit || "each",
      quantity: line.quantity,
      unitPrice: line.unitPrice ?? 0,
    }))
  if (extras.length > 0) {
    const ids = new Set(next.customLines.map((line) => line.id))
    next = {
      ...next,
      customLines: [...next.customLines, ...extras.filter((line) => !ids.has(line.id))],
    }
  }

  return next
}

function openingsForRoom(roomId: string, analysis: PhotoAnalysis): SketchOpening[] {
  return analysis.openings
    .filter((opening) => opening.confidence >= 0.4 && opening.widthFt >= 1)
    .slice(0, 8)
    .map((opening, index) => ({
      id: `ai-opening-${index + 1}`,
      roomId,
      wall: opening.wall,
      kind: opening.kind,
      offsetFt: opening.offsetFt,
      widthFt: opening.widthFt,
    }))
}

function roomName(type: ProjectType): string {
  if (type === "deck") return "Deck"
  if (type === "roofing") return "Footprint"
  if (type === "basement") return "Basement"
  return type[0].toUpperCase() + type.slice(1)
}

function round(value: number): number {
  return Math.round(value * 10) / 10
}

export const VISION_INSTRUCTIONS = `You analyze photos of a home remodel area for a planning takeoff. Return only JSON with this shape:
{
  "projectType": "kitchen"|"bathroom"|"flooring"|"painting"|"drywall"|"deck"|"roofing"|"basement"|"fence"|"concrete"|"patio"|"counters"|"cabinets"|"backsplash"|"vanity"|"decking"|"gutters"|"siding"|"windows"|"driveway"|"retaining"|"shed"|"closet"|"laundry"|"office"|"addition"|null,
  "projectTypeConfidence": 0-1,
  "dimensions": {
    "lengthFt": number|null, "widthFt": number|null, "heightFt": number|null,
    "floorAreaSqFt": number|null, "perimeterFt": number|null,
    "confidence": 0-1, "reliable": boolean, "note": string
  },
  "openings": [{"kind":"door"|"window","wall":"n"|"e"|"s"|"w","widthFt":number,"offsetFt":number,"confidence":0-1}],
  "existingMaterials": [{"name":string,"condition":string,"where":string,"confidence":0-1}],
  "fixtures": [{"name":string,"notes":string,"confidence":0-1}],
  "scope": [{"title":string,"detail":string}],
  "suggestedLines": [{"id":string,"name":string,"category":string,"unit":string,"quantity":number,"unitPrice":number|null,"confidence":0-1,"note":string}],
  "referenceSeen": boolean,
  "summary": string
}
Set dimensions.reliable to false unless a reference of known size is visible (a standard ~3 ft door, a tape measure, or a printed dimension). If scale is uncertain, leave the foot fields null and say the user must enter dimensions. Do not invent precise measurements. North is the far wall in the photo, south is the near wall. Suggested lines are materials only, not labor.`
