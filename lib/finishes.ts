import type { CabinetFinish, CounterFinish, FloorFinish, RoofFinish, WallFinish } from "@/lib/types"

export const floorFinishes: { id: FloorFinish; label: string; color: string }[] = [
  { id: "oak", label: "White oak", color: "#c4a574" },
  { id: "walnut", label: "Walnut", color: "#6b4630" },
  { id: "lvp", label: "Light vinyl", color: "#d9c7a6" },
  { id: "gray-tile", label: "Gray tile", color: "#b7b6b1" },
  { id: "white-tile", label: "White tile", color: "#f3f0e8" },
  { id: "carpet", label: "Wool carpet", color: "#cfc3b0" },
  { id: "concrete", label: "Polished concrete", color: "#c5c3bd" },
]

export const wallFinishes: { id: WallFinish; label: string; color: string }[] = [
  { id: "warm-white", label: "Warm white", color: "#f4efe6" },
  { id: "greige", label: "Greige", color: "#d8d0c3" },
  { id: "sage", label: "Sage", color: "#c5d0c2" },
  { id: "clay", label: "Clay", color: "#e3cdc0" },
  { id: "navy", label: "Navy", color: "#2c3d55" },
  { id: "soft-black", label: "Soft black", color: "#2a2926" },
]

export const cabinetFinishes: { id: CabinetFinish; label: string; color: string }[] = [
  { id: "white", label: "White", color: "#f7f4ee" },
  { id: "gray", label: "Gray", color: "#b7b3ac" },
  { id: "navy", label: "Navy", color: "#243044" },
  { id: "oak", label: "Oak", color: "#c49a62" },
  { id: "none", label: "None", color: "transparent" },
]

export const counterFinishes: { id: CounterFinish; label: string; color: string }[] = [
  { id: "white-quartz", label: "White quartz", color: "#f6f3ee" },
  { id: "butcher", label: "Butcher block", color: "#b98355" },
  { id: "dark", label: "Dark stone", color: "#3e3a36" },
]

export const roofFinishes: { id: RoofFinish; label: string; color: string }[] = [
  { id: "charcoal", label: "Charcoal", color: "#3c4044" },
  { id: "black", label: "Black", color: "#1c1e20" },
  { id: "weathered", label: "Weathered wood", color: "#6e655c" },
  { id: "terracotta", label: "Terracotta", color: "#a24b36" },
]

export function swatch<T extends string>(list: { id: T; label: string; color: string }[], id: T) {
  return list.find((item) => item.id === id) ?? list[0]
}
