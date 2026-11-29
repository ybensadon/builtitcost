import type { PhotoAnalysis } from "@/lib/vision/schema"

/** A fixed kitchen reading used for tests and the on-screen sample review. Not from a user photo. */
export function sampleKitchenAnalysis(): PhotoAnalysis {
  return {
    projectType: "kitchen",
    projectTypeConfidence: 0.86,
    dimensions: {
      lengthFt: 12,
      widthFt: 10,
      heightFt: 8,
      floorAreaSqFt: 120,
      perimeterFt: 44,
      confidence: 0.72,
      reliable: true,
      note: "Scaled from a standard 3 ft door in the near wall. Confirm with a tape.",
    },
    openings: [
      { kind: "door", wall: "s", widthFt: 3, offsetFt: 2, confidence: 0.8 },
      { kind: "window", wall: "n", widthFt: 4, offsetFt: 3, confidence: 0.66 },
    ],
    existingMaterials: [
      { name: "Sheet vinyl floor", condition: "Worn at the sink", where: "Floor", confidence: 0.7 },
      { name: "Painted drywall", condition: "Sound, dated color", where: "Walls", confidence: 0.64 },
    ],
    fixtures: [
      { name: "Base cabinets", notes: "About two walls, laminate doors", confidence: 0.78 },
      { name: "Drop-in sink", notes: "Single bowl", confidence: 0.6 },
    ],
    scope: [
      { title: "Replace cabinets and counters", detail: "Keep the sink wall. New base and wall cabinets and a countertop." },
      { title: "New floor", detail: "Remove the vinyl and install a floating floor." },
    ],
    suggestedLines: [
      {
        id: "cab-run",
        name: "Base cabinets seen along two walls",
        category: "From photos",
        unit: "lin ft",
        quantity: 14,
        unitPrice: null,
        confidence: 0.62,
        note: "Rough run from the photo. The recipe will also estimate a run from the room size.",
      },
    ],
    referenceSeen: true,
    summary: "A small kitchen with a 3 ft door used for scale. Cabinets and the floor look dated. Dimensions are an estimate.",
  }
}

export function sampleUnscaledAnalysis(): PhotoAnalysis {
  return {
    ...sampleKitchenAnalysis(),
    projectType: "bathroom",
    projectTypeConfidence: 0.7,
    dimensions: {
      lengthFt: null,
      widthFt: null,
      heightFt: null,
      floorAreaSqFt: null,
      perimeterFt: null,
      confidence: 0.2,
      reliable: false,
      note: "No door, tape, or printed dimension is visible, so the room size cannot be scaled.",
    },
    openings: [],
    referenceSeen: false,
    summary: "Looks like a bathroom, but nothing in the frame has a known size.",
  }
}
