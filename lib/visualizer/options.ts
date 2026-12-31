/**
 * Visualizer option pickers and prompt templates (DESIGN 11.3 and 11.8). Shade names are generic, never a
 * brand's product colors. Nothing here carries a price: previews never change the estimate.
 */
import type { JobId } from "@/lib/estimator/ui"

export interface Swatch {
  id: string
  label: string
  hex: string
}

export interface VizMaterial {
  id: string
  label: string
  /** Short noun for captions ("shingles", "metal"). */
  noun: string
  /** Estimator option id that prices this material, if the estimator has one. */
  estimatorOption?: string
  prompt: string
}

export interface VizJobOptions {
  job: JobId
  noun: string
  materialLabel: string
  maxMaterials: number
  materials: VizMaterial[]
  colorLabel: string
  colors: Swatch[]
  colorNote?: string
  surface: string
  badPhoto: string
  tips: string[]
}

const ROOF_COLORS: Swatch[] = [
  { id: "charcoal", label: "Charcoal", hex: "#3b3b3d" },
  { id: "weathered-wood", label: "Weathered wood", hex: "#7b6a58" },
  { id: "slate-gray", label: "Slate gray", hex: "#6b7480" },
  { id: "driftwood", label: "Driftwood", hex: "#a39784" },
  { id: "barn-red", label: "Barn red", hex: "#7c2f25" },
  { id: "hunter-green", label: "Hunter green", hex: "#2f4a3a" },
]

const PAINT_COLORS: Swatch[] = [
  { id: "soft-white", label: "Soft white", hex: "#f4f1ea" },
  { id: "warm-white", label: "Warm white", hex: "#efe6d6" },
  { id: "light-greige", label: "Light greige", hex: "#d9d2c5" },
  { id: "greige", label: "Greige", hex: "#bfb5a4" },
  { id: "pale-blue", label: "Pale blue", hex: "#cfdbe3" },
  { id: "dusty-blue", label: "Dusty blue", hex: "#8fa5b5" },
  { id: "navy", label: "Navy", hex: "#2e3b52" },
  { id: "sage-green", label: "Sage green", hex: "#b4bfa5" },
  { id: "olive", label: "Olive", hex: "#6f6f4e" },
  { id: "terracotta", label: "Terracotta", hex: "#b7684c" },
  { id: "charcoal", label: "Charcoal", hex: "#3d3d3f" },
  { id: "black", label: "Soft black", hex: "#262626" },
]

const FLOOR_TONES: Swatch[] = [
  { id: "light", label: "Light", hex: "#d8c3a0" },
  { id: "natural", label: "Natural", hex: "#b99063" },
  { id: "mid", label: "Mid", hex: "#8a6240" },
  { id: "dark", label: "Dark", hex: "#4e3524" },
  { id: "gray", label: "Gray", hex: "#8d8a85" },
]

export const VIZ_OPTIONS: Record<JobId, VizJobOptions> = {
  roofing: {
    job: "roofing",
    noun: "roof",
    materialLabel: "Roofing material",
    maxMaterials: 2,
    materials: [
      { id: "shingles", label: "Architectural shingles", noun: "shingles", estimatorOption: "asphalt-architectural", prompt: "architectural asphalt shingles" },
      { id: "metal", label: "Standing seam metal", noun: "metal", estimatorOption: "metal-standing-seam", prompt: "standing seam metal roofing panels" },
      { id: "clay", label: "Clay tile", noun: "clay tile", estimatorOption: "tile-clay", prompt: "clay barrel roof tiles" },
      { id: "slate", label: "Natural slate", noun: "slate", estimatorOption: "slate-natural", prompt: "natural slate roof tiles" },
    ],
    colorLabel: "Color",
    colors: ROOF_COLORS,
    colorNote: "Color names are generic shades for the preview, not a brand's product colors.",
    surface: "the roof",
    badPhoto: "We couldn't find a roof in this photo. Try one that shows the whole roof from the street.",
    tips: ["Stand back so the whole roof is in the frame", "Daylight, no strong shadows; avoid shooting into the sun", "Straight on or a slight angle; no zoomed close-ups", "Leave out people and license plates"],
  },
  painting: {
    job: "painting",
    noun: "room",
    materialLabel: "What to repaint",
    maxMaterials: 2,
    materials: [
      { id: "walls", label: "Interior walls", noun: "walls", prompt: "painted interior walls" },
      { id: "ceiling", label: "Ceiling", noun: "ceiling", prompt: "painted ceiling" },
    ],
    colorLabel: "Paint color",
    colors: PAINT_COLORS,
    colorNote: "Color names are generic shades for the preview, not a brand's paint colors.",
    surface: "the walls",
    badPhoto: "We couldn't find walls in this photo. Try one that shows a whole wall of the room.",
    tips: ["Stand in a corner so most of the room is in the frame", "Daylight or all lights on; no strong glare", "Straight on or a slight angle; no zoomed close-ups", "Leave out people and personal photos"],
  },
  flooring: {
    job: "flooring",
    noun: "floor",
    materialLabel: "Flooring material",
    maxMaterials: 2,
    materials: [
      { id: "wood-look", label: "LVP or wood look", noun: "wood-look floor", estimatorOption: "lvp", prompt: "wood-look plank flooring" },
      { id: "tile", label: "Tile", noun: "tile", estimatorOption: "porcelain", prompt: "large-format porcelain floor tile" },
      { id: "carpet", label: "Carpet", noun: "carpet", estimatorOption: "carpet", prompt: "wall-to-wall carpet" },
    ],
    colorLabel: "Tone",
    colors: FLOOR_TONES,
    surface: "the floor",
    badPhoto: "We couldn't find a floor in this photo. Try one that shows most of the floor.",
    tips: ["Stand in a doorway so most of the floor is in the frame", "Daylight or all lights on; no strong glare", "Move rugs and clutter if you can", "Leave out people and pets"],
  },
}

export const NEGATIVE_LIST =
  "Do not add, remove or move any objects. Do not change the sky, landscaping, windows, doors, furniture, walls that are not part of the surface, the building outline, the perspective or the lighting. No text, logos or watermarks."

/** Fixed prompt template per option. Only the surface changes; geometry stays put. */
export function buildPrompt(job: JobId, materialId: string, colorId: string): string | null {
  const opts = VIZ_OPTIONS[job]
  const material = opts.materials.find((m) => m.id === materialId)
  const color = opts.colors.find((c) => c.id === colorId)
  if (!material || !color) return null
  const target = job === "painting" ? (material.id === "ceiling" ? "the ceiling" : "the interior walls") : opts.surface
  return (
    "Photo edit of a real home. Change only " + target + " to " + color.label.toLowerCase() + " (" + color.hex + ") " + material.prompt +
    ". Keep the exact same framing, resolution and camera angle so the edit lines up with the original pixel for pixel. Photorealistic. " +
    NEGATIVE_LIST
  )
}

export function variantLabel(job: JobId, materialId: string, colorId: string): string {
  const opts = VIZ_OPTIONS[job]
  const material = opts.materials.find((m) => m.id === materialId)
  const color = opts.colors.find((c) => c.id === colorId)
  if (!material || !color) return "Preview"
  return color.label + " " + material.noun
}

/** Variants for one "Create previews" press: up to 2 materials x 2 colors, or 1 material x up to 4 colors. */
export function planVariants(materials: string[], colors: string[]): { materialId: string; colorId: string }[] {
  const mats = materials.slice(0, 2)
  const cols = mats.length > 1 ? colors.slice(0, 2) : colors.slice(0, 4)
  const out: { materialId: string; colorId: string }[] = []
  for (const m of mats) for (const c of cols) out.push({ materialId: m, colorId: c })
  return out.slice(0, 4)
}
