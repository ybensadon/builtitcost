import { z } from "zod"
import { clip } from "@/lib/sanitize"
import { PROJECT_TYPES, type EstimateInput } from "@/lib/types"

const tier = z.enum(["budget", "midrange", "premium"])
const projectType = z.enum(PROJECT_TYPES)

export const estimateInputSchema = z.object({
  projectType,
  tier,
  lengthFt: z.number().finite().min(0).max(500),
  widthFt: z.number().finite().min(0).max(500),
  heightFt: z.number().finite().min(0).max(40),
  useSketch: z.boolean(),
  sketch: z.object({
    rooms: z
      .array(
        z.object({
          id: z.string().min(1).max(40),
          name: z.string().max(80),
          x: z.number().finite().min(-500).max(500),
          y: z.number().finite().min(-500).max(500),
          length: z.number().finite().min(0).max(500),
          width: z.number().finite().min(0).max(500),
        }),
      )
      .max(12),
    openings: z
      .array(
        z.object({
          id: z.string().min(1).max(40),
          roomId: z.string().max(40),
          wall: z.enum(["n", "e", "s", "w"]),
          kind: z.enum(["door", "window"]),
          offsetFt: z.number().finite().min(-20).max(500),
          widthFt: z.number().finite().min(0).max(40),
        }),
      )
      .max(48),
  }),
  regionId: z.string().min(1).max(40),
  zip: z.string().max(10),
  city: z.string().max(60),
  state: z.string().max(30),
  includeIsland: z.boolean(),
  cabinetRunFt: z.number().finite().min(0).max(80).nullable(),
  fixtureSet: z.enum(["alcove-tub", "tub-shower", "walk-in-shower"]),
  floorMaterial: z.enum(["lvp", "laminate", "engineered", "tile", "carpet"]),
  coats: z.number().int().min(1).max(4),
  includeCeiling: z.boolean(),
  includeTrim: z.boolean(),
  includeRailing: z.boolean(),
  pitchRise: z.number().finite().min(1).max(18),
  tearOff: z.boolean(),
  includeEgress: z.boolean(),
  variant: z.string().max(40).default(""),
  edits: z
    .record(
      z.string().max(80),
      z.object({
        removed: z.boolean().optional(),
        orderQuantity: z.number().finite().min(0).max(100000).optional(),
        materialId: z.string().max(80).optional(),
        tier: tier.optional(),
        unitPrice: z.number().finite().min(0).max(100000).optional(),
        name: z.string().max(140).optional(),
      }),
    )
    .default({}),
  customLines: z
    .array(
      z.object({
        id: z.string().min(1).max(40),
        name: z.string().max(140),
        category: z.string().max(40),
        unit: z.string().max(20),
        quantity: z.number().finite().min(0).max(100000),
        unitPrice: z.number().finite().min(0).max(100000),
      }),
    )
    .max(30),
  finishes: z.object({
    floor: z.enum(["oak", "walnut", "gray-tile", "white-tile", "carpet", "lvp", "concrete"]),
    wall: z.enum(["warm-white", "greige", "sage", "clay", "navy", "soft-black"]),
    cabinet: z.enum(["white", "gray", "navy", "oak", "none"]),
    counter: z.enum(["white-quartz", "butcher", "dark"]),
    roof: z.enum(["charcoal", "black", "weathered", "terracotta"]),
  }),
  checkedSteps: z.array(z.string().max(40)).max(80).default([]),
  sharePhotos: z.boolean().default(false),
  photoIds: z.array(z.string().min(1).max(80)).max(8).default([]),
})

export function cleanInput(input: EstimateInput): EstimateInput {
  return {
    ...input,
    city: clip(input.city, 60),
    state: clip(input.state, 30),
    zip: input.zip.replace(/[^\d-]/g, "").slice(0, 10),
    variant: clip(input.variant ?? "", 40),
    sketch: {
      rooms: input.sketch.rooms.map((room) => ({ ...room, name: clip(room.name, 80) || "Room" })),
      openings: input.sketch.openings,
    },
    customLines: input.customLines.map((line) => ({
      ...line,
      name: clip(line.name, 140),
      category: clip(line.category, 40) || "Custom",
      unit: clip(line.unit, 20) || "each",
    })),
    edits: Object.fromEntries(
      Object.entries(input.edits).map(([id, edit]) => [
        id,
        edit.name ? { ...edit, name: clip(edit.name, 140) } : edit,
      ]),
    ),
  }
}
