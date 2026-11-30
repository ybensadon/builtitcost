import { cabinetFinishes, floorFinishes, roofFinishes, swatch, wallFinishes } from "@/lib/finishes"
import type { EstimateInput } from "@/lib/types"

function project(x: number, y: number, z: number) {
  return { x: (x - y) * 0.86, y: (x + y) * 0.5 - z }
}

function poly(coords: [number, number, number][]) {
  return coords
    .map(([x, y, z]) => {
      const point = project(x, y, z)
      return `${point.x.toFixed(2)},${point.y.toFixed(2)}`
    })
    .join(" ")
}

export function IsoPreview({ input }: { input: EstimateInput }) {
  const room = input.sketch.rooms.reduce(
    (best, item) => (item.length * item.width > best.length * best.width ? item : best),
    input.sketch.rooms[0] ?? { id: "box", name: "Room", x: 0, y: 0, length: input.lengthFt || 12, width: input.widthFt || 10 },
  )
  const fenceLike = input.projectType === "fence" || input.projectType === "retaining"
  const flat = input.projectType === "deck" || input.projectType === "concrete" || input.projectType === "patio" || input.projectType === "driveway" || input.projectType === "decking"
  const length = Math.max(fenceLike ? 1 : 4, fenceLike ? input.lengthFt : room.length)
  const width = fenceLike ? 0.45 : Math.max(flat ? 1 : 4, room.width)
  const height = flat
    ? 0.35
    : fenceLike
      ? Math.max(3, input.heightFt || input.widthFt || 6)
      : input.projectType === "roofing"
        ? 8
        : Math.max(7, input.heightFt || 8)
  const floor = swatch(floorFinishes, input.finishes.floor)
  const wall = swatch(wallFinishes, input.finishes.wall)
  const cabinet = swatch(cabinetFinishes, input.finishes.cabinet)
  const roof = swatch(roofFinishes, input.finishes.roof)
  const showCabinets = input.finishes.cabinet !== "none" && (input.projectType === "kitchen" || input.projectType === "bathroom")
  const rise = input.projectType === "roofing" ? (width / 2) * ((input.pitchRise || 6) / 12) : 0
  const samples = [
    project(0, 0, 0),
    project(length, width, 0),
    project(0, width, height + rise),
    project(length, 0, height + rise),
  ]
  const minX = Math.min(...samples.map((point) => point.x)) - 1.5
  const maxX = Math.max(...samples.map((point) => point.x)) + 1.5
  const minY = Math.min(...samples.map((point) => point.y)) - 1.5
  const maxY = Math.max(...samples.map((point) => point.y)) + 1.5
  const cabX = 0.5
  const cabW = Math.max(2, length * 0.62)
  const cabY = Math.max(0.4, width - 2.3)

  return (
    <figure className="rounded-xl border border-border bg-[#f8f4ec] p-3">
      <svg viewBox={`${minX} ${minY} ${maxX - minX} ${maxY - minY}`} role="img" aria-label="Isometric preview" className="h-64 w-full">
        <polygon points={poly([[0, 0, 0], [length, 0, 0], [length, width, 0], [0, width, 0]])} fill={floor.color} stroke="#1d1a16" strokeWidth="0.05" />
        {input.projectType !== "deck" && !flat ? (
          <>
            <polygon points={poly([[0, width, 0], [length, width, 0], [length, width, height], [0, width, height]])} fill={wall.color} stroke="#1d1a16" strokeWidth="0.05" />
            <polygon points={poly([[length, 0, 0], [length, width, 0], [length, width, height], [length, 0, height]])} fill={wall.color} stroke="#1d1a16" strokeWidth="0.05" />
          </>
        ) : null}
        {input.projectType === "roofing" ? (
          <>
            <polygon points={poly([[0, 0, height], [length, 0, height], [length, width / 2, height + rise], [0, width / 2, height + rise]])} fill={roof.color} stroke="#1d1a16" strokeWidth="0.05" />
            <polygon points={poly([[0, width, height], [length, width, height], [length, width / 2, height + rise], [0, width / 2, height + rise]])} fill={roof.color} stroke="#1d1a16" strokeWidth="0.05" />
          </>
        ) : null}
        {showCabinets ? (
          <>
            <polygon points={poly([[cabX, cabY, 3], [cabX + cabW, cabY, 3], [cabX + cabW, width - 0.25, 3], [cabX, width - 0.25, 3]])} fill={cabinet.color} stroke="#1d1a16" strokeWidth="0.04" />
            <polygon points={poly([[cabX, cabY, 0], [cabX + cabW, cabY, 0], [cabX + cabW, cabY, 3], [cabX, cabY, 3]])} fill={cabinet.color} stroke="#1d1a16" strokeWidth="0.04" />
          </>
        ) : null}
      </svg>
      <figcaption className="px-1 text-xs text-muted-foreground">
        {floor.label} floor, {wall.label.toLowerCase()} walls
        {showCabinets ? `, ${cabinet.label.toLowerCase()} cabinets` : ""}
        {input.projectType === "roofing" ? `, ${roof.label.toLowerCase()} roof` : ""}. Colors are a preview, not a price.
      </figcaption>
    </figure>
  )
}
