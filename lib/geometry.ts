import type {
  Measured,
  ProjectType,
  RoomMeasure,
  SketchModel,
  SketchRoom,
  WallSide,
} from "@/lib/types"

export const DOOR_HEIGHT_FT = 6.67
export const WINDOW_HEIGHT_FT = 4

export function round2(n: number): number {
  return Math.round(n * 100) / 100
}

export function clamp(n: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, n))
}

export function nextStock(feet: number): number {
  const stocks = [8, 10, 12, 14, 16, 20]
  const found = stocks.find((stock) => stock >= feet - 0.05)
  return found ?? 20
}

export function defaultOpeningArea(
  projectType: ProjectType,
  length: number,
  width: number,
  height: number,
): number {
  const door = 3 * Math.min(DOOR_HEIGHT_FT, height)
  const window = 3 * Math.min(WINDOW_HEIGHT_FT, Math.max(2, height * 0.5))
  switch (projectType) {
    case "bathroom":
      return door
    case "kitchen":
      return door * 2 + window
    case "basement":
      return door + window
    case "painting":
    case "drywall": {
      const windows = Math.max(1, Math.round((length + width) / 16))
      return door + window * windows
    }
    default:
      return 0
  }
}

export interface WallSegment {
  roomId: string
  wall: WallSide
  x1: number
  y1: number
  x2: number
  y2: number
  length: number
}

export function wallSegment(room: SketchRoom, wall: WallSide): WallSegment {
  const x = room.x
  const y = room.y
  const right = room.x + room.length
  const bottom = room.y + room.width
  switch (wall) {
    case "n":
      return { roomId: room.id, wall, x1: x, y1: y, x2: right, y2: y, length: room.length }
    case "s":
      return { roomId: room.id, wall, x1: x, y1: bottom, x2: right, y2: bottom, length: room.length }
    case "w":
      return { roomId: room.id, wall, x1: x, y1: y, x2: x, y2: bottom, length: room.width }
    case "e":
      return { roomId: room.id, wall, x1: right, y1: y, x2: right, y2: bottom, length: room.width }
  }
}

function unionLength(intervals: [number, number][]): number {
  if (intervals.length === 0) return 0
  const sorted = [...intervals].sort((a, b) => a[0] - b[0] || a[1] - b[1])
  let total = 0
  let start = sorted[0][0]
  let end = sorted[0][1]
  for (let i = 1; i < sorted.length; i++) {
    const [nextStart, nextEnd] = sorted[i]
    if (nextStart <= end + 0.02) {
      end = Math.max(end, nextEnd)
    } else {
      total += end - start
      start = nextStart
      end = nextEnd
    }
  }
  total += end - start
  return total
}

function collectWalls(rooms: SketchRoom[]) {
  const horizontal = new Map<string, [number, number][]>()
  const vertical = new Map<string, [number, number][]>()
  for (const room of rooms) {
    if (room.length <= 0 || room.width <= 0) continue
    push(horizontal, `h:${round2(room.y)}`, room.x, room.x + room.length)
    push(horizontal, `h:${round2(room.y + room.width)}`, room.x, room.x + room.length)
    push(vertical, `v:${round2(room.x)}`, room.y, room.y + room.width)
    push(vertical, `v:${round2(room.x + room.length)}`, room.y, room.y + room.width)
  }
  return { horizontal, vertical }
}

export function uniqueWallLength(rooms: SketchRoom[]): number {
  const { horizontal, vertical } = collectWalls(rooms)
  let total = 0
  for (const intervals of horizontal.values()) total += unionLength(intervals)
  for (const intervals of vertical.values()) total += unionLength(intervals)
  return total
}

/** One face on an exterior edge, two faces where rooms share a wall. */
export function wallFaceLength(rooms: SketchRoom[]): number {
  const { horizontal, vertical } = collectWalls(rooms)
  let total = 0
  for (const intervals of horizontal.values()) total += faceLength(intervals)
  for (const intervals of vertical.values()) total += faceLength(intervals)
  return total
}

function faceLength(intervals: [number, number][]): number {
  if (intervals.length === 0) return 0
  const events: { x: number; delta: number }[] = []
  for (const [start, end] of intervals) {
    events.push({ x: start, delta: 1 })
    events.push({ x: end, delta: -1 })
  }
  events.sort((a, b) => a.x - b.x || b.delta - a.delta)
  let count = 0
  let last = events[0].x
  let faces = 0
  for (const event of events) {
    const span = event.x - last
    if (span > 0 && count > 0) faces += span * (count >= 2 ? 2 : 1)
    count += event.delta
    last = event.x
  }
  return faces
}

function push(map: Map<string, [number, number][]>, key: string, a: number, b: number) {
  const start = Math.min(a, b)
  const end = Math.max(a, b)
  if (end - start < 0.05) return
  const list = map.get(key) ?? []
  list.push([start, end])
  map.set(key, list)
}

export function roomMeasures(rooms: SketchRoom[]): RoomMeasure[] {
  return rooms
    .filter((room) => room.length > 0 && room.width > 0)
    .map((room) => ({
      id: room.id,
      name: room.name,
      x: room.x,
      y: room.y,
      length: room.length,
      width: room.width,
      area: room.length * room.width,
      perimeter: 2 * (room.length + room.width),
    }))
}

export function openingArea(sketch: SketchModel, heightFt: number): number {
  let total = 0
  for (const opening of sketch.openings) {
    const room = sketch.rooms.find((item) => item.id === opening.roomId)
    if (!room) continue
    const segment = wallSegment(room, opening.wall)
    const width = clamp(opening.widthFt, 0, segment.length)
    const fullHeight = opening.kind === "door" ? DOOR_HEIGHT_FT : WINDOW_HEIGHT_FT
    const height = Math.min(fullHeight, Math.max(0, heightFt))
    total += width * height
  }
  return total
}

function measuredFromRooms(
  rooms: RoomMeasure[],
  source: Measured["source"],
  heightFt: number,
  opening: number,
): Measured {
  const usable = rooms.filter((room) => room.area > 0)
  const fallback: RoomMeasure = {
    id: "room-1",
    name: "Room",
    x: 0,
    y: 0,
    length: 0,
    width: 0,
    area: 0,
    perimeter: 0,
  }
  const list = usable.length > 0 ? usable : [fallback]
  const primary = list.reduce((best, room) => (room.area > best.area ? room : best), list[0])
  const floorArea = list.reduce((sum, room) => sum + room.area, 0)
  const wallLength =
    source === "sketch"
      ? uniqueWallLength(
          list.map((room) => ({
            id: room.id,
            name: room.name,
            x: room.x,
            y: room.y,
            length: room.length,
            width: room.width,
          })),
        )
      : primary.perimeter
  const faceLength =
    source === "sketch"
      ? wallFaceLength(
          list.map((room) => ({
            id: room.id,
            name: room.name,
            x: room.x,
            y: room.y,
            length: room.length,
            width: room.width,
          })),
        )
      : primary.perimeter
  const height = Math.max(0, heightFt)
  const grossWallArea = faceLength * height
  const openingArea = Math.min(grossWallArea * 0.75, Math.max(0, opening))
  return {
    source,
    floorArea,
    wallLength,
    faceLength,
    grossWallArea,
    openingArea,
    netWallArea: Math.max(0, grossWallArea - openingArea),
    roomCount: usable.length,
    rooms: list,
    primary,
  }
}

export function measureBox(
  length: number,
  width: number,
  height: number,
  projectType: ProjectType,
): Measured {
  const safeLength = Math.max(0, length)
  const safeWidth = Math.max(0, width)
  const room: RoomMeasure = {
    id: "room-1",
    name: "Room",
    x: 0,
    y: 0,
    length: safeLength,
    width: safeWidth,
    area: safeLength * safeWidth,
    perimeter: 2 * (safeLength + safeWidth),
  }
  return measuredFromRooms(
    [room],
    "dimensions",
    height,
    defaultOpeningArea(projectType, safeLength, safeWidth, height),
  )
}

export function measureSketchModel(
  sketch: SketchModel,
  height: number,
  projectType: ProjectType,
): Measured {
  const rooms = roomMeasures(sketch.rooms)
  if (rooms.length === 0) return measureBox(0, 0, height, projectType)
  const primary = rooms.reduce((best, room) => (room.area > best.area ? room : best))
  const explicit = openingArea(sketch, height)
  const fallback = defaultOpeningArea(projectType, primary.length, primary.width, height)
  return measuredFromRooms(
    rooms,
    "sketch",
    height,
    sketch.openings.length > 0 ? explicit : fallback,
  )
}

export function starterSketch(
  projectType: ProjectType,
  length: number,
  width: number,
  name: string,
): SketchModel {
  const room: SketchRoom = {
    id: "room-1",
    name,
    x: 0,
    y: 0,
    length,
    width,
  }
  const openings: SketchModel["openings"] = []
  const exterior = new Set<ProjectType>([
    "deck",
    "roofing",
    "fence",
    "concrete",
    "patio",
    "decking",
    "gutters",
    "driveway",
    "retaining",
    "siding",
  ])
  if (length >= 4 && width >= 3 && !exterior.has(projectType)) {
    openings.push({
      id: "opening-door",
      roomId: room.id,
      wall: "s",
      kind: "door",
      offsetFt: clamp(length / 2 - 1.5, 0.5, Math.max(0.5, length - 3.5)),
      widthFt: Math.min(3, length - 1),
    })
  }
  if (projectType === "kitchen" && width >= 6) {
    openings.push({
      id: "opening-door-2",
      roomId: room.id,
      wall: "e",
      kind: "door",
      offsetFt: clamp(width / 2 - 1.5, 0.5, Math.max(0.5, width - 3.5)),
      widthFt: Math.min(3, width - 1),
    })
  }
  const windowWallLength = projectType === "bathroom" || projectType === "vanity" ? 0 : length
  if (windowWallLength >= 6 && width >= 4 && !exterior.has(projectType)) {
    const windowWidth = projectType === "kitchen" && length >= 8 ? 4 : 3
    openings.push({
      id: "opening-window",
      roomId: room.id,
      wall: "n",
      kind: "window",
      offsetFt: clamp(length / 2 - windowWidth / 2, 0.5, Math.max(0.5, length - windowWidth - 0.5)),
      widthFt: Math.min(windowWidth, length - 1),
    })
  }
  return { rooms: [room], openings }
}

export interface DeckSectionQty {
  area: number
  joistPieces: number
  joistStock: number
  joistLinFt: number
  rimLinFt: number
  beamLinFt: number
  beamRows: number
  posts: number
  postStock: number
  postLinFt: number
  cuFt: number
  bags: number
  cuYd: number
  railingLf: number
  balusters: number
  hangers: number
  fastenerBoxes: number
}

export function deckSection(
  length: number,
  width: number,
  heightFt: number,
  includeRailing: boolean,
): DeckSectionQty {
  const area = Math.max(0, length * width)
  const spacing = 16 / 12
  const joistCount = Math.ceil(length / spacing - 1e-9) + 1
  const joistStock = nextStock(width)
  const joistPieces = joistCount * Math.ceil(width / joistStock - 1e-9)
  const joistLinFt = joistPieces * joistStock
  const rimStock = nextStock(length)
  const rimPieces = 2 * Math.ceil(length / rimStock - 1e-9)
  const rimLinFt = rimPieces * rimStock
  const beamRows = width <= 8 ? 1 : 2
  const beamStock = nextStock(length)
  const beamPieces = beamRows * 2 * Math.ceil(length / beamStock - 1e-9)
  const beamLinFt = beamPieces * beamStock
  const postsPerRow = Math.ceil(length / 6 - 1e-9) + 1
  const posts = postsPerRow * beamRows
  const postStock = nextStock(heightFt + 3.5)
  const postLinFt = posts * postStock
  const pierDepth = Math.min(4, Math.max(2.5, heightFt * 0.5 + 2))
  const cuFt = posts * Math.PI * 0.5 ** 2 * pierDepth
  const bags = cuFt <= 0 ? 0 : Math.ceil(cuFt / 0.6 - 1e-9)
  const railingLf = includeRailing ? length + 2 * width : 0
  const balusters = includeRailing ? Math.ceil((railingLf * 12) / 5 - 1e-9) : 0
  const hangers = joistCount * 2
  const fastenerBoxes = Math.max(1, Math.ceil(area / 50 - 1e-9))
  return {
    area,
    joistPieces,
    joistStock,
    joistLinFt,
    rimLinFt,
    beamLinFt,
    beamRows,
    posts,
    postStock,
    postLinFt,
    cuFt,
    bags,
    cuYd: cuFt / 27,
    railingLf,
    balusters,
    hangers,
    fastenerBoxes,
  }
}

export interface RoofSectionQty {
  footprint: number
  factor: number
  area: number
  waste: number
  eaveLf: number
  rakeLf: number
  dripLf: number
  ridgeLf: number
  iceArea: number
}

export function pitchFactor(rise: number): number {
  const safe = Number.isFinite(rise) ? Math.min(18, Math.max(0, rise)) : 0
  return Math.sqrt(safe * safe + 144) / 12
}

export function roofSection(length: number, width: number, rise: number): RoofSectionQty {
  const footprint = Math.max(0, length * width)
  const factor = pitchFactor(rise)
  const area = footprint * factor
  const waste = 0.12 + Math.max(0, rise - 4) * 0.01
  const eaveLf = length * 2
  const rakeLf = width * factor * 2
  const iceArea = eaveLf * 3
  return {
    footprint,
    factor,
    area,
    waste,
    eaveLf,
    rakeLf,
    dripLf: eaveLf + rakeLf,
    ridgeLf: length,
    iceArea,
  }
}
