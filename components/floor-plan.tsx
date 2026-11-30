"use client"

import { useMemo, useRef, useState, type PointerEvent as ReactPointerEvent } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { wallSegment } from "@/lib/geometry"
import type { SketchModel, SketchOpening, SketchRoom, WallSide } from "@/lib/types"

type Tool = "select" | "room" | "door" | "window"
type Handle = "nw" | "ne" | "sw" | "se"

interface Drag {
  kind: "draw" | "move" | "resize"
  startX: number
  startY: number
  room?: SketchRoom
  handle?: Handle
}

function snap(n: number) {
  return Math.round(n * 2) / 2
}

function pointFromEvent(event: ReactPointerEvent, svg: SVGSVGElement) {
  const matrix = svg.getScreenCTM()
  if (!matrix) return { x: 0, y: 0 }
  const pt = svg.createSVGPoint()
  pt.x = event.clientX
  pt.y = event.clientY
  const local = pt.matrixTransform(matrix.inverse())
  return { x: snap(local.x), y: snap(local.y) }
}

function distanceToSegment(px: number, py: number, x1: number, y1: number, x2: number, y2: number) {
  const dx = x2 - x1
  const dy = y2 - y1
  const lengthSq = dx * dx + dy * dy
  const t = lengthSq === 0 ? 0 : Math.min(1, Math.max(0, ((px - x1) * dx + (py - y1) * dy) / lengthSq))
  const x = x1 + t * dx
  const y = y1 + t * dy
  return { distance: Math.hypot(px - x, py - y), along: t * Math.hypot(dx, dy) }
}

function nextId(prefix: string) {
  return `${prefix}-${Math.random().toString(36).slice(2, 8)}`
}

export function FloorPlan({
  sketch,
  onChange,
  interactive = false,
}: {
  sketch: SketchModel
  onChange?: (sketch: SketchModel) => void
  interactive?: boolean
}) {
  const svgRef = useRef<SVGSVGElement>(null)
  const drag = useRef<Drag | null>(null)
  const [tool, setTool] = useState<Tool>("select")
  const [selected, setSelected] = useState<string | null>(sketch.rooms[0]?.id ?? null)
  const [draft, setDraft] = useState<{ x: number; y: number; length: number; width: number } | null>(null)
  const [name, setName] = useState("Room")
  const [addLength, setAddLength] = useState("12")
  const [addWidth, setAddWidth] = useState("10")

  const bounds = useMemo(() => {
    const rects = [
      ...sketch.rooms.map((room) => ({ x: room.x, y: room.y, length: room.length, width: room.width })),
      ...(draft ? [draft] : []),
    ]
    if (rects.length === 0) return { minX: -2, minY: -2, width: 20, height: 16 }
    const minX = Math.min(...rects.map((rect) => rect.x)) - 2
    const minY = Math.min(...rects.map((rect) => rect.y)) - 2
    const maxX = Math.max(...rects.map((rect) => rect.x + rect.length)) + 2
    const maxY = Math.max(...rects.map((rect) => rect.y + rect.width)) + 2
    return { minX, minY, width: Math.max(12, maxX - minX), height: Math.max(10, maxY - minY) }
  }, [sketch.rooms, draft])

  function commit(next: SketchModel) {
    onChange?.(next)
  }

  function updateRoom(id: string, patch: Partial<SketchRoom>) {
    commit({
      ...sketch,
      rooms: sketch.rooms.map((room) => (room.id === id ? { ...room, ...patch } : room)),
    })
  }

  function onPointerDown(event: ReactPointerEvent<SVGSVGElement>) {
    if (!interactive || !svgRef.current) return
    const p = pointFromEvent(event, svgRef.current)
    svgRef.current.setPointerCapture(event.pointerId)
    if (tool === "room") {
      drag.current = { kind: "draw", startX: p.x, startY: p.y }
      setDraft({ x: p.x, y: p.y, length: 0, width: 0 })
      return
    }
    if (tool === "door" || tool === "window") {
      const hit = nearestWall(p.x, p.y, sketch.rooms)
      if (!hit || hit.distance > 0.8) return
      const width = Math.min(tool === "door" ? 3 : 3, Math.max(2, hit.segment.length - 1))
      const offset = Math.min(Math.max(0.4, hit.along - width / 2), Math.max(0.4, hit.segment.length - width - 0.2))
      const opening: SketchOpening = {
        id: nextId("opening"),
        roomId: hit.room.id,
        wall: hit.wall,
        kind: tool,
        offsetFt: snap(offset),
        widthFt: snap(width),
      }
      commit({ ...sketch, openings: [...sketch.openings, opening] })
      return
    }
    const selectedRoom = sketch.rooms.find((room) => room.id === selected)
    if (selectedRoom) {
      const handle = hitHandle(p.x, p.y, selectedRoom)
      if (handle) {
        drag.current = { kind: "resize", startX: p.x, startY: p.y, room: selectedRoom, handle }
        return
      }
    }
    const room = [...sketch.rooms].reverse().find((item) => p.x >= item.x && p.x <= item.x + item.length && p.y >= item.y && p.y <= item.y + item.width)
    if (room) {
      setSelected(room.id)
      drag.current = { kind: "move", startX: p.x, startY: p.y, room }
    } else {
      setSelected(null)
      drag.current = null
    }
  }

  function onPointerMove(event: ReactPointerEvent<SVGSVGElement>) {
    if (!interactive || !svgRef.current || !drag.current) return
    const p = pointFromEvent(event, svgRef.current)
    const current = drag.current
    if (current.kind === "draw") {
      const x = Math.min(current.startX, p.x)
      const y = Math.min(current.startY, p.y)
      setDraft({ x, y, length: Math.abs(p.x - current.startX), width: Math.abs(p.y - current.startY) })
      return
    }
    if (!current.room) return
    if (current.kind === "move") {
      const dx = p.x - current.startX
      const dy = p.y - current.startY
      updateRoom(current.room.id, { x: snap(current.room.x + dx), y: snap(current.room.y + dy) })
      return
    }
    if (current.kind === "resize" && current.handle) {
      const room = current.room
      const right = room.x + room.length
      const bottom = room.y + room.width
      let x = room.x
      let y = room.y
      let length = room.length
      let width = room.width
      if (current.handle.includes("e")) length = Math.max(3, p.x - room.x)
      if (current.handle.includes("s")) width = Math.max(3, p.y - room.y)
      if (current.handle.includes("w")) {
        x = Math.min(p.x, right - 3)
        length = right - x
      }
      if (current.handle.includes("n")) {
        y = Math.min(p.y, bottom - 3)
        width = bottom - y
      }
      updateRoom(room.id, { x: snap(x), y: snap(y), length: snap(length), width: snap(width) })
    }
  }

  function onPointerUp() {
    if (drag.current?.kind === "draw" && draft && draft.length >= 3 && draft.width >= 3) {
      const room: SketchRoom = {
        id: nextId("room"),
        name: name.trim() || "Room",
        x: draft.x,
        y: draft.y,
        length: draft.length,
        width: draft.width,
      }
      commit({ ...sketch, rooms: [...sketch.rooms, room] })
      setSelected(room.id)
      setTool("select")
    }
    drag.current = null
    setDraft(null)
  }

  function addBySize() {
    const length = Number(addLength)
    const width = Number(addWidth)
    if (!(length >= 3) || !(width >= 3)) return
    const maxX = sketch.rooms.reduce((max, room) => Math.max(max, room.x + room.length), 0)
    const room: SketchRoom = {
      id: nextId("room"),
      name: name.trim() || "Room",
      x: sketch.rooms.length ? maxX + 1 : 0,
      y: 0,
      length,
      width,
    }
    commit({ ...sketch, rooms: [...sketch.rooms, room] })
    setSelected(room.id)
  }

  async function exportPng() {
    const svg = svgRef.current
    if (!svg) return
    const box = svg.getBoundingClientRect()
    const clone = svg.cloneNode(true) as SVGSVGElement
    clone.setAttribute("width", String(Math.max(1, box.width)))
    clone.setAttribute("height", String(Math.max(1, box.height)))
    const xml = new XMLSerializer().serializeToString(clone)
    const url = URL.createObjectURL(new Blob([xml], { type: "image/svg+xml;charset=utf-8" }))
    const image = new Image()
    await new Promise<void>((resolve, reject) => {
      image.onload = () => resolve()
      image.onerror = () => reject(new Error("Could not draw the plan"))
      image.src = url
    })
    const canvas = document.createElement("canvas")
    const scale = 2
    canvas.width = Math.max(1, box.width) * scale
    canvas.height = Math.max(1, box.height) * scale
    const ctx = canvas.getContext("2d")
    if (!ctx) return
    ctx.fillStyle = "#f6f1e7"
    ctx.fillRect(0, 0, canvas.width, canvas.height)
    ctx.drawImage(image, 0, 0, canvas.width, canvas.height)
    URL.revokeObjectURL(url)
    const link = document.createElement("a")
    link.href = canvas.toDataURL("image/png")
    link.download = "builditcost-floor-plan.png"
    link.click()
  }

  const selectedRoom = sketch.rooms.find((room) => room.id === selected) ?? null
  const grid: number[] = []
  for (let x = Math.ceil(bounds.minX); x < bounds.minX + bounds.width; x++) grid.push(x)

  return (
    <div className={interactive ? "grid gap-4 lg:grid-cols-[240px_1fr]" : ""}>
      {interactive ? (
        <div className="grid content-start gap-3">
          <div className="flex flex-wrap gap-1" role="toolbar" aria-label="Sketch tools">
            {(
              [
                ["select", "Select"],
                ["room", "Room"],
                ["door", "Door"],
                ["window", "Window"],
              ] as const
            ).map(([id, label]) => (
              <Button key={id} type="button" size="sm" variant={tool === id ? "default" : "outline"} aria-pressed={tool === id} onClick={() => setTool(id)}>
                {label}
              </Button>
            ))}
          </div>
          <p className="text-xs leading-5 text-muted-foreground">
            Drag a room on the grid, or enter a length and width. Doors and windows land on the nearest wall. The grid is one foot.
          </p>
          <label className="grid gap-1 text-sm">
            Room name
            <Input value={name} onChange={(event) => setName(event.target.value)} />
          </label>
          <div className="grid grid-cols-2 gap-2">
            <label className="grid gap-1 text-sm">
              Length
              <Input inputMode="decimal" value={addLength} onChange={(event) => setAddLength(event.target.value)} />
            </label>
            <label className="grid gap-1 text-sm">
              Width
              <Input inputMode="decimal" value={addWidth} onChange={(event) => setAddWidth(event.target.value)} />
            </label>
          </div>
          <Button type="button" variant="secondary" onClick={addBySize}>
            Add room from dimensions
          </Button>
          {selectedRoom ? (
            <div className="grid gap-2 rounded-lg border border-border bg-card p-3">
              <p className="text-sm font-medium">{selectedRoom.name}</p>
              <label className="grid gap-1 text-sm">
                Name
                <Input value={selectedRoom.name} onChange={(event) => updateRoom(selectedRoom.id, { name: event.target.value })} />
              </label>
              <div className="grid grid-cols-2 gap-2">
                <label className="grid gap-1 text-sm">
                  Length
                  <Input
                    inputMode="decimal"
                    value={String(selectedRoom.length)}
                    onChange={(event) => {
                      const length = Number(event.target.value)
                      if (length >= 3) updateRoom(selectedRoom.id, { length })
                    }}
                  />
                </label>
                <label className="grid gap-1 text-sm">
                  Width
                  <Input
                    inputMode="decimal"
                    value={String(selectedRoom.width)}
                    onChange={(event) => {
                      const width = Number(event.target.value)
                      if (width >= 3) updateRoom(selectedRoom.id, { width })
                    }}
                  />
                </label>
              </div>
              <Button
                type="button"
                variant="ghost"
                onClick={() => {
                  commit({
                    rooms: sketch.rooms.filter((room) => room.id !== selectedRoom.id),
                    openings: sketch.openings.filter((opening) => opening.roomId !== selectedRoom.id),
                  })
                  setSelected(null)
                }}
              >
                Delete room
              </Button>
            </div>
          ) : null}
          <Button type="button" variant="outline" onClick={exportPng}>
            Export PNG
          </Button>
        </div>
      ) : null}
      <svg
        ref={svgRef}
        viewBox={`${bounds.minX} ${bounds.minY} ${bounds.width} ${bounds.height}`}
        role="img"
        aria-label="Floor plan"
        className="h-[420px] w-full rounded-xl border border-border bg-[#f8f4ec] touch-none"
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
      >
        {grid.map((x) => (
          <line key={`v${x}`} x1={x} y1={bounds.minY} x2={x} y2={bounds.minY + bounds.height} stroke="#e4dccb" strokeWidth="0.03" />
        ))}
        {Array.from({ length: Math.ceil(bounds.height) }, (_, index) => bounds.minY + index).map((y) => (
          <line key={`h${y}`} x1={bounds.minX} y1={y} x2={bounds.minX + bounds.width} y2={y} stroke="#e4dccb" strokeWidth="0.03" />
        ))}
        {sketch.rooms.map((room) => (
          <g key={room.id}>
            <rect
              x={room.x}
              y={room.y}
              width={room.length}
              height={room.width}
              fill={selected === room.id ? "#efe4d4" : "#ffffff"}
              stroke={selected === room.id ? "#6e2e1a" : "#234036"}
              strokeWidth={selected === room.id ? 0.12 : 0.08}
            />
            <text x={room.x + room.length / 2} y={room.y + room.width / 2} textAnchor="middle" fontSize="0.7" fill="#1d1a16">
              {room.name}
            </text>
            <text x={room.x + room.length / 2} y={room.y + room.width / 2 + 0.85} textAnchor="middle" fontSize="0.55" fill="#5e574c">
              {room.length} × {room.width} ft
            </text>
            {(["nw", "ne", "sw", "se"] as Handle[]).map((handle) => {
              if (!interactive || selected !== room.id) return null
              const hx = handle.includes("w") ? room.x : room.x + room.length
              const hy = handle.includes("n") ? room.y : room.y + room.width
              return <circle key={handle} cx={hx} cy={hy} r="0.28" fill="#6e2e1a" />
            })}
          </g>
        ))}
        {sketch.openings.map((opening) => {
          const room = sketch.rooms.find((item) => item.id === opening.roomId)
          if (!room) return null
          const segment = wallSegment(room, opening.wall)
          const horizontal = opening.wall === "n" || opening.wall === "s"
          const x = horizontal ? segment.x1 + opening.offsetFt : segment.x1 - 0.18
          const y = horizontal ? segment.y1 - 0.18 : segment.y1 + opening.offsetFt
          const w = horizontal ? opening.widthFt : 0.36
          const h = horizontal ? 0.36 : opening.widthFt
          return (
            <g key={opening.id}>
              <rect x={x} y={y} width={w} height={h} fill="#f8f4ec" stroke="#8f3d24" strokeWidth="0.06" />
              <text x={x + w / 2} y={y - 0.15} textAnchor="middle" fontSize="0.42" fill="#6e2e1a">
                {opening.kind === "door" ? "Door" : "Window"} {opening.widthFt} ft
              </text>
            </g>
          )
        })}
        {draft && draft.length > 0 && draft.width > 0 ? (
          <rect x={draft.x} y={draft.y} width={draft.length} height={draft.width} fill="#6e2e1a22" stroke="#6e2e1a" strokeDasharray="0.3 0.2" strokeWidth="0.08" />
        ) : null}
      </svg>
    </div>
  )
}

function nearestWall(x: number, y: number, rooms: SketchRoom[]) {
  let best: { distance: number; along: number; room: SketchRoom; wall: WallSide; segment: ReturnType<typeof wallSegment> } | null = null
  for (const room of rooms) {
    for (const wall of ["n", "e", "s", "w"] as const) {
      const segment = wallSegment(room, wall)
      const hit = distanceToSegment(x, y, segment.x1, segment.y1, segment.x2, segment.y2)
      if (!best || hit.distance < best.distance) best = { ...hit, room, wall, segment }
    }
  }
  return best
}

function hitHandle(x: number, y: number, room: SketchRoom): Handle | null {
  const handles: [Handle, number, number][] = [
    ["nw", room.x, room.y],
    ["ne", room.x + room.length, room.y],
    ["sw", room.x, room.y + room.width],
    ["se", room.x + room.length, room.y + room.width],
  ]
  const found = handles.find(([, hx, hy]) => Math.hypot(x - hx, y - hy) < 0.7)
  return found ? found[0] : null
}
