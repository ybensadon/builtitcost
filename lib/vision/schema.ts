import { z } from "zod"

export const projectTypes = [
  "kitchen",
  "bathroom",
  "flooring",
  "painting",
  "drywall",
  "deck",
  "roofing",
  "basement",
] as const

const confidence = z.number().finite().min(0).max(1)

export const photoAnalysisSchema = z.object({
  projectType: z.enum(projectTypes).nullable(),
  projectTypeConfidence: confidence,
  dimensions: z.object({
    lengthFt: z.number().finite().positive().max(500).nullable(),
    widthFt: z.number().finite().positive().max(500).nullable(),
    heightFt: z.number().finite().positive().max(40).nullable(),
    floorAreaSqFt: z.number().finite().nonnegative().nullable(),
    perimeterFt: z.number().finite().nonnegative().nullable(),
    confidence: confidence,
    /** False when scale is a guess. Those dimensions must not be applied. */
    reliable: z.boolean(),
    note: z.string().max(400),
  }),
  openings: z
    .array(
      z.object({
        kind: z.enum(["door", "window"]),
        wall: z.enum(["n", "e", "s", "w"]),
        widthFt: z.number().finite().positive().max(40),
        offsetFt: z.number().finite().min(0).max(500),
        confidence: confidence,
      }),
    )
    .max(12),
  existingMaterials: z
    .array(
      z.object({
        name: z.string().min(1).max(80),
        condition: z.string().max(160),
        where: z.string().max(80),
        confidence: confidence,
      }),
    )
    .max(12),
  fixtures: z
    .array(
      z.object({
        name: z.string().min(1).max(80),
        notes: z.string().max(200),
        confidence: confidence,
      }),
    )
    .max(12),
  scope: z
    .array(
      z.object({
        title: z.string().min(1).max(80),
        detail: z.string().max(240),
      }),
    )
    .max(8),
  suggestedLines: z
    .array(
      z.object({
        id: z.string().min(1).max(40),
        name: z.string().min(1).max(120),
        category: z.string().min(1).max(40),
        unit: z.string().min(1).max(20),
        quantity: z.number().finite().positive().max(100000),
        unitPrice: z.number().finite().min(0).max(100000).nullable(),
        confidence: confidence,
        note: z.string().max(240),
      }),
    )
    .max(20),
  referenceSeen: z.boolean(),
  summary: z.string().max(600),
})

export type PhotoAnalysis = z.infer<typeof photoAnalysisSchema>

export function parseAnalysisJson(raw: string): PhotoAnalysis {
  const trimmed = raw.trim().replace(/^```(?:json)?\s*/i, "").replace(/\s*```$/, "")
  const start = trimmed.indexOf("{")
  const end = trimmed.lastIndexOf("}")
  if (start < 0 || end <= start) {
    throw new Error("The model did not return JSON.")
  }
  let data: unknown
  try {
    data = JSON.parse(trimmed.slice(start, end + 1))
  } catch {
    throw new Error("The model returned JSON that could not be parsed.")
  }
  return photoAnalysisSchema.parse(data)
}

export function confidenceLabel(value: number): "low" | "medium" | "high" {
  if (value >= 0.75) return "high"
  if (value >= 0.5) return "medium"
  return "low"
}
