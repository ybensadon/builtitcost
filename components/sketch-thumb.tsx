import type { SketchModel } from "@/lib/types"

/** Small plan or elevation drawn from the project's saved dimensions. */
export function SketchThumb({ sketch, label }: { sketch: SketchModel | undefined; label: string }) {
  const rooms = sketch?.rooms.filter((room) => room.length > 0 && room.width > 0) ?? []
  if (rooms.length === 0) return null
  const minX = Math.min(...rooms.map((room) => room.x))
  const minY = Math.min(...rooms.map((room) => room.y))
  const maxX = Math.max(...rooms.map((room) => room.x + room.length))
  const maxY = Math.max(...rooms.map((room) => room.y + room.width))
  const pad = Math.max(maxX - minX, maxY - minY, 1) * 0.08
  return (
    <div className="border-b border-border bg-[#f7f3ea] px-3 py-3">
      <svg
        viewBox={`${minX - pad} ${minY - pad} ${maxX - minX + pad * 2} ${maxY - minY + pad * 2}`}
        role="img"
        aria-label={label}
        className="mx-auto h-28 w-full"
      >
        {rooms.map((room) => (
          <g key={room.id}>
            <rect x={room.x} y={room.y} width={room.length} height={room.width} fill="#fffdf8" stroke="#234036" strokeWidth={Math.max((maxX - minX) * 0.012, 0.06)} />
          </g>
        ))}
      </svg>
    </div>
  )
}
