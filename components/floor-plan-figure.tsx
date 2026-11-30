import { wallSegment } from "@/lib/geometry"
import type { SketchModel } from "@/lib/types"

/**
 * Dimensioned floor plan drawn from saved room sizes.
 * Server-rendered SVG, so it is in the HTML of a public estimate page.
 */
export function FloorPlanFigure({ sketch, caption }: { sketch: SketchModel; caption?: string }) {
  const rooms = sketch.rooms.filter((room) => room.length > 0 && room.width > 0)
  if (rooms.length === 0) {
    return <p className="text-sm text-muted-foreground">No room dimensions were saved with this estimate.</p>
  }
  const minX = Math.min(...rooms.map((room) => room.x)) - 1.4
  const minY = Math.min(...rooms.map((room) => room.y)) - 1.6
  const maxX = Math.max(...rooms.map((room) => room.x + room.length)) + 3.2
  const maxY = Math.max(...rooms.map((room) => room.y + room.width)) + 3.2

  return (
    <figure className="rounded-xl border border-border bg-[#f8f4ec] p-3">
      <svg
        viewBox={`${minX} ${minY} ${maxX - minX} ${maxY - minY}`}
        role="img"
        aria-label="Dimensioned floor plan generated from the saved room sizes"
        className="h-[360px] w-full"
      >
        {rooms.map((room) => (
          <g key={room.id}>
            <rect
              x={room.x}
              y={room.y}
              width={room.length}
              height={room.width}
              fill="#ffffff"
              stroke="#234036"
              strokeWidth="0.08"
            />
            <text
              x={room.x + room.length / 2}
              y={room.y + room.width / 2}
              textAnchor="middle"
              fontSize="0.7"
              fill="#1d1a16"
            >
              {room.name}
            </text>
            <line
              x1={room.x}
              y1={room.y + room.width + 1.5}
              x2={room.x + room.length}
              y2={room.y + room.width + 1.5}
              stroke="#6e2e1a"
              strokeWidth="0.05"
            />
            <line x1={room.x} y1={room.y + room.width + 1.2} x2={room.x} y2={room.y + room.width + 1.8} stroke="#6e2e1a" strokeWidth="0.04" />
            <line
              x1={room.x + room.length}
              y1={room.y + room.width + 1.2}
              x2={room.x + room.length}
              y2={room.y + room.width + 1.8}
              stroke="#6e2e1a"
              strokeWidth="0.04"
            />
            <text
              x={room.x + room.length / 2}
              y={room.y + room.width + 2.3}
              textAnchor="middle"
              fontSize="0.62"
              fill="#6e2e1a"
            >
              {formatFt(room.length)} ft
            </text>
            <line
              x1={room.x + room.length + 1.5}
              y1={room.y}
              x2={room.x + room.length + 1.5}
              y2={room.y + room.width}
              stroke="#6e2e1a"
              strokeWidth="0.05"
            />
            <text
              x={room.x + room.length + 2.15}
              y={room.y + room.width / 2}
              textAnchor="middle"
              fontSize="0.62"
              fill="#6e2e1a"
              transform={`rotate(90 ${room.x + room.length + 2.15} ${room.y + room.width / 2})`}
            >
              {formatFt(room.width)} ft
            </text>
          </g>
        ))}
        {sketch.openings.map((opening) => {
          const room = rooms.find((item) => item.id === opening.roomId)
          if (!room) return null
          const segment = wallSegment(room, opening.wall)
          const horizontal = opening.wall === "n" || opening.wall === "s"
          const x = horizontal ? segment.x1 + opening.offsetFt : segment.x1 - 0.16
          const y = horizontal ? segment.y1 - 0.16 : segment.y1 + opening.offsetFt
          const w = horizontal ? opening.widthFt : 0.32
          const h = horizontal ? 0.32 : opening.widthFt
          return (
            <g key={opening.id}>
              <rect x={x} y={y} width={w} height={h} fill="#f8f4ec" stroke="#8f3d24" strokeWidth="0.06" />
              <text
                x={horizontal ? x + w / 2 : x + (opening.wall === "e" ? -0.45 : 0.55)}
                y={horizontal ? y + (opening.wall === "s" ? -0.35 : 0.7) : y + h / 2}
                textAnchor="middle"
                fontSize="0.42"
                fill="#6e2e1a"
              >
                {opening.kind === "door" ? "D" : "W"} {formatFt(opening.widthFt)}
              </text>
            </g>
          )
        })}
      </svg>
      <figcaption className="px-1 text-xs leading-5 text-muted-foreground">
        {caption ?? "Floor plan generated from the dimensions saved with this estimate. D marks a door and W a window. It is a planning sketch, not a surveyed drawing."}
      </figcaption>
    </figure>
  )
}

function formatFt(value: number): string {
  const rounded = Math.round(value * 10) / 10
  return Number.isInteger(rounded) ? String(rounded) : rounded.toFixed(1)
}
