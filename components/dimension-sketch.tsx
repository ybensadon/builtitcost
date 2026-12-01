import { fenceHeightFt, gutterLinearFeet, retainingHeightFt, slabInches, variantOf, windowUnits } from "@/lib/job-metrics"
import type { EstimateInput, ProjectType } from "@/lib/types"

export interface SketchSubject {
  projectType: ProjectType
  lengthFt: number
  widthFt: number
  heightFt: number
  variant: string
  floorArea?: number
}

const INK = "#234036"
const MARK = "#6e2e1a"
const PAPER = "#ffffff"

export function sketchAlt(subject: SketchSubject): string {
  const length = num(subject.lengthFt)
  const width = num(subject.widthFt)
  const variant = variantOf(subject as EstimateInput)
  switch (subject.projectType) {
    case "fence":
      return `Dimensioned elevation of a ${length} foot ${num(fenceHeightFt(subject as EstimateInput))} foot ${variant.includes("cedar") ? "cedar" : "wood"} fence with posts about 8 feet apart`
    case "retaining":
      return `Dimensioned elevation of a ${length} foot long, ${num(retainingHeightFt(subject as EstimateInput))} foot tall retaining wall`
    case "concrete":
      return variant === "piers"
        ? `Plan of pier footings inside a ${length} by ${width} foot footprint`
        : `Plan of a ${length} by ${width} foot concrete slab, ${slabInches(subject as EstimateInput)} inches thick`
    case "patio":
      return `Plan of a ${length} by ${width} foot paver patio`
    case "driveway":
      return `Plan of a ${length} by ${width} foot ${variant === "asphalt" ? "asphalt" : "concrete"} driveway`
    case "deck":
    case "decking":
      return `Framing plan of a ${length} by ${width} foot deck`
    case "gutters":
      return `Roof footprint ${length} by ${width} feet with ${num(gutterLinearFeet(subject as EstimateInput))} feet of gutter along both eaves`
    case "counters":
    case "cabinets":
    case "backsplash":
    case "kitchen":
      return `Kitchen layout ${length} by ${width} feet with the counter run called out`
    case "windows":
      return `Wall elevation ${length} feet long with ${windowUnits(subject as EstimateInput)} window or door units`
    case "shed":
      return `Plan of an ${length} by ${width} foot shed floor`
    default:
      return `Dimensioned plan, ${length} feet by ${width} feet`
  }
}

export function DimensionSketch({
  subject,
  compact = false,
}: {
  subject: SketchSubject
  compact?: boolean
}) {
  const alt = sketchAlt(subject)
  return (
    <figure className={compact ? "sketch-frame bg-[#f8f4ec]" : "sketch-frame rounded-xl border border-border bg-[#f8f4ec] p-2"}>
      <svg viewBox="0 0 800 460" role="img" aria-label={alt} className="h-auto w-full max-w-full">
        <rect width="800" height="460" fill="#f8f4ec" />
        {scene(subject)}
      </svg>
      {compact ? null : <figcaption className="px-1 pt-1 text-xs leading-5 text-muted-foreground">{alt}. Planning sketch, not a survey.</figcaption>}
    </figure>
  )
}

function scene(subject: SketchSubject) {
  switch (subject.projectType) {
    case "fence":
      return fenceScene(subject)
    case "retaining":
      return wallScene(subject)
    case "concrete":
      return variantOf(subject as EstimateInput) === "piers" ? pierScene(subject) : slabScene(subject, "Concrete slab")
    case "patio":
      return paverScene(subject)
    case "driveway":
      return slabScene(subject, variantOf(subject as EstimateInput) === "asphalt" ? "Asphalt drive" : "Concrete drive")
    case "deck":
    case "decking":
      return deckScene(subject)
    case "gutters":
    case "roofing":
      return roofScene(subject)
    case "siding":
    case "windows":
      return wallFaceScene(subject)
    case "counters":
    case "cabinets":
    case "backsplash":
    case "kitchen":
      return kitchenScene(subject)
    case "vanity":
    case "bathroom":
      return vanityScene(subject)
    case "shed":
      return shedScene(subject)
    default:
      return roomScene(subject)
  }
}

function fenceScene(subject: SketchSubject) {
  const variant = variantOf(subject as EstimateInput)
  const privacy = variant.includes("privacy")
  const cedar = variant.includes("cedar")
  const height = fenceHeightFt(subject as EstimateInput)
  const bays = Math.max(1, Math.round(subject.lengthFt / 8))
  const shown = Math.min(Math.max(bays, 3), 7)
  const x0 = 90
  const x1 = 730
  const ground = 340
  const top = privacy ? 90 : 150
  const postW = 18
  const fill = cedar ? "#a56b3c" : "#c6a56a"
  const board = cedar ? "#c4895a" : "#e4d2a8"
  const posts = shown + 1
  const step = (x1 - x0) / shown
  const boards = []
  for (let bay = 0; bay < shown; bay++) {
    const left = x0 + bay * step + postW
    const right = x0 + (bay + 1) * step
    const count = privacy ? 7 : 5
    for (let i = 0; i < count; i++) {
      const w = (right - left - 8) / count
      const gap = privacy ? 1 : 8
      boards.push(
        <rect key={`${bay}-${i}`} x={left + i * (w + gap)} y={top + 16} width={w} height={ground - top - 28} fill={privacy ? fill : board} stroke={INK} strokeWidth="1.2" />,
      )
    }
  }
  return (
    <g>
      <rect x="40" y={ground} width="720" height="16" fill="#d5d0c4" />
      {boards}
      {Array.from({ length: shown }, (_, bay) => (
        <g key={`rail-${bay}`}>
          <rect x={x0 + bay * step + postW} y={top + 36} width={step - postW} height="10" fill={fill} stroke={INK} strokeWidth="1" />
          <rect x={x0 + bay * step + postW} y={ground - 36} width={step - postW} height="10" fill={fill} stroke={INK} strokeWidth="1" />
          {privacy ? <rect x={x0 + bay * step + postW} y={(top + ground) / 2} width={step - postW} height="10" fill={fill} stroke={INK} strokeWidth="1" /> : null}
        </g>
      ))}
      {Array.from({ length: posts }, (_, index) => (
        <rect key={`post-${index}`} x={x0 + index * step} y={top} width={postW} height={ground - top + 18} fill={cedar ? "#8d5a32" : "#b8956a"} stroke={INK} strokeWidth="1.5" />
      ))}
      {hDim(x0, x1, 390, `${num(subject.lengthFt)} ft run`)}
      {vDim(top, ground, 48, `${num(height)} ft`)}
      <text x="400" y="40" textAnchor="middle" fontSize="22" fill={INK} fontFamily="Georgia, serif">
        {posts} posts · about 8 ft apart · {privacy ? "privacy boards" : "picket boards"}
      </text>
    </g>
  )
}

function wallScene(subject: SketchSubject) {
  const height = retainingHeightFt(subject as EstimateInput)
  const courses = Math.max(3, Math.min(8, Math.round(height * 2)))
  const x0 = 120
  const x1 = 700
  const y1 = 360
  const courseH = 200 / courses
  return (
    <g>
      {Array.from({ length: courses }, (_, row) => {
        const y = y1 - (row + 1) * courseH
        const blocks = 8
        const w = (x1 - x0) / blocks
        const offset = row % 2 ? w / 2 : 0
        return Array.from({ length: blocks }, (_, col) => (
          <rect key={`${row}-${col}`} x={x0 + col * w + (col === 0 ? 0 : 0) + (row % 2 && col === 0 ? 0 : offset * 0)} y={y} width={w - 3} height={courseH - 3} fill={row % 2 ? "#b7b1a4" : "#cfc8ba"} stroke={INK} strokeWidth="1.2" />
        ))
      })}
      {hDim(x0, x1, 410, `${num(subject.lengthFt)} ft`)}
      {vDim(y1 - courses * courseH, y1, 60, `${num(height)} ft`)}
      <text x="400" y="44" textAnchor="middle" fontSize="22" fill={INK} fontFamily="Georgia, serif">{courses} courses of block</text>
    </g>
  )
}

function slabScene(subject: SketchSubject, label: string) {
  const inches = subject.projectType === "concrete" ? slabInches(subject as EstimateInput) : subject.projectType === "driveway" && variantOf(subject as EstimateInput) !== "asphalt" ? 4 : 0
  return (
    <g>
      <rect x="140" y="90" width="500" height="240" fill="#d5d2cb" stroke={INK} strokeWidth="3" />
      <path d="M150 100 H630 M150 140 H630 M150 180 H630 M150 220 H630 M150 260 H630 M150 300 H630" stroke="#c4c0b6" strokeWidth="1" />
      {hDim(140, 640, 380, `${num(subject.lengthFt)} ft`)}
      {vDim(90, 330, 78, `${num(subject.widthFt)} ft`)}
      <text x="390" y="200" textAnchor="middle" fontSize="28" fill={INK} fontFamily="Georgia, serif">{Math.round(subject.lengthFt * subject.widthFt)} sq ft</text>
      <text x="390" y="232" textAnchor="middle" fontSize="20" fill={MARK} fontFamily="Georgia, serif">
        {label}{inches ? ` · ${inches} in thick` : ""}
      </text>
    </g>
  )
}

function paverScene(subject: SketchSubject) {
  const cols = 8
  const rows = 5
  const x0 = 150
  const y0 = 80
  const w = 500 / cols
  const h = 230 / rows
  return (
    <g>
      <clipPath id="paver-field">
        <rect x={x0} y={y0} width="500" height="230" />
      </clipPath>
      <g clipPath="url(#paver-field)">
        {Array.from({ length: rows }, (_, row) =>
          Array.from({ length: cols + 1 }, (_, col) => (
            <rect key={`${row}-${col}`} x={x0 + col * w + (row % 2 ? -w / 2 : 0)} y={y0 + row * h} width={w - 4} height={h - 4} fill={((row + col) % 2) ? "#c3b7a4" : "#d7cbb8"} stroke={INK} strokeWidth="1" />
          )),
        )}
      </g>
      {hDim(x0, x0 + 500, 380, `${num(subject.lengthFt)} ft`)}
      {vDim(y0, y0 + 230, 80, `${num(subject.widthFt)} ft`)}
      <text x="400" y="48" textAnchor="middle" fontSize="22" fill={INK} fontFamily="Georgia, serif">Paver field · {Math.round(subject.lengthFt * subject.widthFt)} sq ft</text>
    </g>
  )
}

function pierScene(subject: SketchSubject) {
  const spots = [
    [220, 140],
    [580, 140],
    [220, 320],
    [580, 320],
  ]
  return (
    <g>
      <rect x="180" y="100" width="440" height="260" fill="none" stroke={INK} strokeWidth="2" strokeDasharray="8 6" />
      {spots.map(([x, y]) => (
        <g key={`${x}-${y}`}>
          <circle cx={x} cy={y} r="28" fill="#c8c4bc" stroke={INK} strokeWidth="2" />
          <circle cx={x} cy={y} r="8" fill={MARK} />
        </g>
      ))}
      {hDim(180, 620, 400, `${num(subject.lengthFt)} ft`)}
      {vDim(100, 360, 90, `${num(subject.widthFt)} ft`)}
      <text x="400" y="230" textAnchor="middle" fontSize="22" fill={INK} fontFamily="Georgia, serif">4 pier footings</text>
    </g>
  )
}

function deckScene(subject: SketchSubject) {
  const x0 = 150
  const y0 = 80
  const w = 500
  const h = 250
  const joists = 8
  return (
    <g>
      <rect x={x0} y={y0} width={w} height={h} fill="#e6d3b0" stroke={INK} strokeWidth="3" />
      {Array.from({ length: joists }, (_, index) => (
        <line key={index} x1={x0 + ((index + 1) * w) / (joists + 1)} y1={y0} x2={x0 + ((index + 1) * w) / (joists + 1)} y2={y0 + h} stroke="#8d6a43" strokeWidth="6" />
      ))}
      <rect x={x0} y={y0 + h / 2 - 6} width={w} height="12" fill="#6e4b2a" />
      {hDim(x0, x0 + w, 390, `${num(subject.lengthFt)} ft`)}
      {vDim(y0, y0 + h, 80, `${num(subject.widthFt)} ft`)}
      <text x="400" y="48" textAnchor="middle" fontSize="22" fill={INK} fontFamily="Georgia, serif">
        Joists about 16 in apart · {Math.round(subject.lengthFt * subject.widthFt)} sq ft
      </text>
    </g>
  )
}

function roofScene(subject: SketchSubject) {
  const eaves = subject.projectType === "gutters" ? gutterLinearFeet(subject as EstimateInput) : subject.lengthFt
  return (
    <g>
      <rect x="160" y="110" width="480" height="220" fill="#d9c7a6" stroke={INK} strokeWidth="3" />
      <line x1="160" y1="220" x2="640" y2="220" stroke={MARK} strokeWidth="4" />
      <rect x="150" y="100" width="500" height="12" fill="#f4f1ea" stroke={INK} strokeWidth="2" />
      <rect x="150" y="328" width="500" height="12" fill="#f4f1ea" stroke={INK} strokeWidth="2" />
      {hDim(160, 640, 390, `${num(subject.lengthFt)} ft eave`)}
      {vDim(110, 330, 80, `${num(subject.widthFt)} ft`)}
      <text x="400" y="200" textAnchor="middle" fontSize="22" fill={INK} fontFamily="Georgia, serif">
        {subject.projectType === "gutters" ? `${num(eaves)} ft of gutter` : `${subject.heightFt || 6}/12 pitch`}
      </text>
    </g>
  )
}

function wallFaceScene(subject: SketchSubject) {
  const count = subject.projectType === "windows" ? windowUnits(subject as EstimateInput) : 4
  const x0 = 120
  const y0 = 70
  const w = 560
  const h = 280
  return (
    <g>
      <rect x={x0} y={y0} width={w} height={h} fill="#e7e1d6" stroke={INK} strokeWidth="3" />
      {Array.from({ length: 6 }, (_, row) => (
        <line key={row} x1={x0} y1={y0 + row * (h / 6)} x2={x0 + w} y2={y0 + row * (h / 6)} stroke="#d4cdc0" strokeWidth="2" />
      ))}
      {Array.from({ length: count }, (_, index) => {
        const gap = w / count
        return (
          <g key={index}>
            <rect x={x0 + index * gap + 18} y={y0 + 50} width={gap - 36} height={140} fill="#d5e4ea" stroke={INK} strokeWidth="2" />
            <line x1={x0 + index * gap + 18} y1={y0 + 120} x2={x0 + index * gap + gap - 18} y2={y0 + 120} stroke={INK} strokeWidth="2" />
          </g>
        )
      })}
      {hDim(x0, x0 + w, 400, `${num(subject.lengthFt)} ft`)}
      <text x="400" y="48" textAnchor="middle" fontSize="22" fill={INK} fontFamily="Georgia, serif">
        {subject.projectType === "windows" ? `${count} units on this wall` : "Lap siding courses"}
      </text>
    </g>
  )
}

function kitchenScene(subject: SketchSubject) {
  const run = Math.min(36, Math.max(6, Math.round(2 * (subject.lengthFt + subject.widthFt) * 0.42 * 2) / 2))
  const counter = Math.round(run * 2.1 + (subject.floorArea && subject.floorArea > 180 ? 18 : 0))
  return (
    <g>
      <rect x="160" y="80" width="480" height="260" fill={PAPER} stroke={INK} strokeWidth="3" />
      <rect x="160" y="280" width="480" height="60" fill="#d7c4a4" stroke={INK} strokeWidth="2" />
      <rect x="160" y="80" width="70" height="260" fill="#d7c4a4" stroke={INK} strokeWidth="2" />
      {subject.projectType !== "backsplash" ? <rect x="360" y="150" width="140" height="70" fill="#c4b092" stroke={INK} strokeWidth="2" /> : null}
      {hDim(160, 640, 400, `${num(subject.lengthFt)} ft`)}
      {vDim(80, 340, 80, `${num(subject.widthFt)} ft`)}
      <text x="430" y="210" textAnchor="middle" fontSize="22" fill={INK} fontFamily="Georgia, serif">
        {subject.projectType === "backsplash" ? "Backsplash along the run" : subject.projectType === "cabinets" ? "Door fronts on this run" : `${counter} sq ft of counter`}
      </text>
      <text x="400" y="48" textAnchor="middle" fontSize="20" fill={MARK} fontFamily="Georgia, serif">About {num(run)} linear ft of cabinets</text>
    </g>
  )
}

function vanityScene(subject: SketchSubject) {
  const doubles = variantOf(subject as EstimateInput) === "double" || subject.projectType === "bathroom" && subject.lengthFt >= 9
  return (
    <g>
      <rect x="140" y="70" width="520" height="280" fill={PAPER} stroke={INK} strokeWidth="3" />
      <rect x="180" y="200" width={doubles ? 200 : 220} height="110" fill="#f4efe6" stroke={INK} strokeWidth="2" />
      {doubles ? <rect x="420" y="200" width="200" height="110" fill="#f4efe6" stroke={INK} strokeWidth="2" /> : null}
      <ellipse cx={doubles ? 280 : 290} cy="230" rx="36" ry="16" fill="#d5e4ea" stroke={INK} />
      {doubles ? <ellipse cx="520" cy="230" rx="36" ry="16" fill="#d5e4ea" stroke={INK} /> : null}
      {hDim(140, 660, 400, `${num(subject.lengthFt)} ft room`)}
      <text x="400" y="130" textAnchor="middle" fontSize="22" fill={INK} fontFamily="Georgia, serif">{doubles ? "Double vanity" : "Single vanity"}</text>
    </g>
  )
}

function shedScene(subject: SketchSubject) {
  const length = Math.max(subject.lengthFt, 1)
  const width = Math.max(subject.widthFt, 1)
  const scale = Math.min(480 / length, 280 / width)
  const w = length * scale
  const h = width * scale
  const x = (800 - w) / 2
  const y = 70 + (280 - h) / 2
  return (
    <g>
      <rect x={x} y={y} width={w} height={h} fill="#e6d3b0" stroke={INK} strokeWidth="3" />
      {hDim(x, x + w, y + h + 48, `${num(subject.lengthFt)} ft`)}
      {vDim(y, y + h, x - 56, `${num(subject.widthFt)} ft`)}
      <text x={x + w / 2} y={y + h / 2 - 8} textAnchor="middle" fontSize="22" fill={INK} fontFamily="Georgia, serif">Shed floor</text>
      <text x={x + w / 2} y={y + h / 2 + 22} textAnchor="middle" fontSize="18" fill={MARK} fontFamily="Georgia, serif">{num(subject.lengthFt)}×{num(subject.widthFt)} ft plan</text>
    </g>
  )
}

function roomScene(subject: SketchSubject) {
  const ratio = Math.max(subject.lengthFt, 1) / Math.max(subject.widthFt, 1)
  const capped = Math.min(Math.max(ratio, 0.45), 2.2)
  const w = 460
  const h = w / capped
  const x = 170
  const y = 70 + (260 - Math.min(h, 260)) / 2
  const drawH = Math.min(h, 260)
  return (
    <g>
      <rect x={x} y={y} width={w} height={drawH} fill={PAPER} stroke={INK} strokeWidth="3" />
      <rect x={x + w / 2 - 24} y={y + drawH - 8} width="48" height="16" fill="#f8f4ec" stroke={MARK} strokeWidth="2" />
      {hDim(x, x + w, 400, `${num(subject.lengthFt)} ft`)}
      {vDim(y, y + drawH, 90, `${num(subject.widthFt)} ft`)}
      <text x={x + w / 2} y={y + drawH / 2} textAnchor="middle" fontSize="26" fill={INK} fontFamily="Georgia, serif">
        {Math.round(subject.floorArea || subject.lengthFt * subject.widthFt)} sq ft
      </text>
    </g>
  )
}

function hDim(x1: number, x2: number, y: number, label: string) {
  return (
    <g>
      <line x1={x1} y1={y} x2={x2} y2={y} stroke={MARK} strokeWidth="2" />
      <line x1={x1} y1={y - 8} x2={x1} y2={y + 8} stroke={MARK} strokeWidth="2" />
      <line x1={x2} y1={y - 8} x2={x2} y2={y + 8} stroke={MARK} strokeWidth="2" />
      <text x={(x1 + x2) / 2} y={y - 10} textAnchor="middle" fontSize="20" fill={MARK} fontFamily="Georgia, serif">{label}</text>
    </g>
  )
}

function vDim(y1: number, y2: number, x: number, label: string) {
  return (
    <g>
      <line x1={x} y1={y1} x2={x} y2={y2} stroke={MARK} strokeWidth="2" />
      <line x1={x - 8} y1={y1} x2={x + 8} y2={y1} stroke={MARK} strokeWidth="2" />
      <line x1={x - 8} y1={y2} x2={x + 8} y2={y2} stroke={MARK} strokeWidth="2" />
      <text x={x - 14} y={(y1 + y2) / 2} textAnchor="middle" fontSize="20" fill={MARK} fontFamily="Georgia, serif" transform={`rotate(-90 ${x - 14} ${(y1 + y2) / 2})`}>{label}</text>
    </g>
  )
}

function num(value: number): string {
  const rounded = Math.round(value * 10) / 10
  return Number.isInteger(rounded) ? String(rounded) : rounded.toFixed(1)
}
