export function ToolDiagram({ kind }: { kind: string }) {
  return (
    <figure className="sketch-frame flex flex-col gap-3 rounded-2xl border border-border bg-card p-4 sm:flex-row sm:items-center sm:gap-6">
      <svg viewBox="0 0 320 200" role="img" aria-label={labelFor(kind)} className="h-auto w-full max-w-[20rem] shrink-0">
        <rect width="320" height="200" fill="#ffffff" />
        {body(kind)}
      </svg>
      <figcaption className="text-base leading-7 text-muted-foreground">{labelFor(kind)}</figcaption>
    </figure>
  )
}

function labelFor(kind: string): string {
  switch (kind) {
    case "slab":
      return "A rectangular slab: length, width, and thickness."
    case "footing":
      return "A continuous footing: run length and a rectangular section."
    case "column":
      return "Round piers. Square piers use the side length instead of a diameter."
    case "post":
      return "A post hole: diameter and depth, then concrete around the post."
    case "gravel":
      return "A gravel section: area times depth."
    case "bed":
      return "A mulch or topsoil bed at a set depth."
    case "volume":
      return "One cubic yard is 27 cubic feet."
    case "paver":
      return "Pavers over bedding sand and a gravel base."
    case "fence":
      return "Posts, rails, and pickets on one straight run."
    case "deck":
      return "Joists across the deck width, boards across the top."
    case "tile":
      return "Tile, a mortar bed, and a grout joint."
    case "wall":
      return "Wall area is the perimeter times the height."
    case "paint":
      return "Paint covers net wall area after doors and windows."
    case "counter":
      return "Counter area is the cabinet run times the depth."
    case "board":
      return "Board feet use the nominal size. The dressed size is smaller."
    case "roof":
      return "A simple gable: rise per 12 inches of run sets the pitch factor."
    case "stair":
      return "Equal risers and treads, with the stringer along the slope."
    case "asphalt":
      return "Compacted asphalt over a gravel base."
    default:
      return "A simple section of the quantity being counted."
  }
}

function SlabBox() {
  const ink = "#234036"
  const ax = 108
  const ay = 108
  const bx = 228
  const by = 108
  const cx = 276
  const cy = 70
  const dx = 156
  const dy = 70
  const drop = 32
  return (
    <>
      <polygon points={`${bx},${by} ${cx},${cy} ${cx},${cy + drop} ${bx},${by + drop}`} fill="#c9b089" stroke={ink} strokeWidth="2" />
      <polygon points={`${ax},${ay} ${bx},${by} ${bx},${by + drop} ${ax},${ay + drop}`} fill="#d9c4a2" stroke={ink} strokeWidth="2" />
      <polygon points={`${ax},${ay} ${bx},${by} ${cx},${cy} ${dx},${dy}`} fill="#ead7b8" stroke={ink} strokeWidth="2" />
      <Dimension x1={ax} y1={ay + drop + 32} x2={bx} y2={by + drop + 32} label="length" />
      <Dimension x1={bx + 22} y1={by - 18} x2={cx + 22} y2={cy - 18} label="width" />
      <Dimension x1={ax - 18} y1={ay} x2={ax - 18} y2={ay + drop} label="thickness" vertical />
    </>
  )
}

function LayerSection() {
  const ink = "#234036"
  return (
    <>
      <rect x="36" y="118" width="200" height="28" fill="#cfc6b8" stroke={ink} strokeWidth="2" />
      <rect x="36" y="78" width="200" height="40" fill="#d7b48a" stroke={ink} strokeWidth="2" />
      <Dimension x1={36} y1={62} x2={236} y2={62} label="width" />
      <Dimension x1={250} y1={78} x2={250} y2={118} label="depth" vertical labelSide="right" />
    </>
  )
}

function CubeBox() {
  const ink = "#234036"
  const clay = "#6e2e1a"
  return (
    <>
      <polygon points="168,78 248,48 168,18 88,48" fill="#ead7b8" stroke={ink} strokeWidth="2" />
      <polygon points="88,48 168,78 168,148 88,118" fill="#d9c4a2" stroke={ink} strokeWidth="2" />
      <polygon points="168,78 248,48 248,118 168,148" fill="#c9b089" stroke={ink} strokeWidth="2" />
      <text x="70" y="178" fill={clay} fontSize="14">27 cubic feet = 1 yard</text>
    </>
  )
}

function Dimension({
  x1,
  y1,
  x2,
  y2,
  label,
  vertical = false,
  labelSide = "left",
}: {
  x1: number
  y1: number
  x2: number
  y2: number
  label: string
  vertical?: boolean
  labelSide?: "left" | "right"
}) {
  const clay = "#6e2e1a"
  const tick = 5
  const mx = (x1 + x2) / 2
  const my = (y1 + y2) / 2
  return (
    <g>
      <line x1={x1} y1={y1} x2={x2} y2={y2} stroke={clay} strokeWidth="1.5" />
      {vertical ? (
        <>
          <line x1={x1 - tick} y1={y1} x2={x1 + tick} y2={y1} stroke={clay} strokeWidth="1.5" />
          <line x1={x2 - tick} y1={y2} x2={x2 + tick} y2={y2} stroke={clay} strokeWidth="1.5" />
          <text
            x={labelSide === "right" ? x1 + 8 : x1 - 8}
            y={my + 4}
            textAnchor={labelSide === "right" ? "start" : "end"}
            fill={clay}
            fontSize="13"
          >
            {label}
          </text>
        </>
      ) : (
        <>
          <line x1={x1} y1={y1 - tick} x2={x1} y2={y1 + tick} stroke={clay} strokeWidth="1.5" />
          <line x1={x2} y1={y2 - tick} x2={x2} y2={y2 + tick} stroke={clay} strokeWidth="1.5" />
          <text x={mx} y={my - 16} textAnchor="middle" fill={clay} fontSize="13">{label}</text>
        </>
      )}
    </g>
  )
}

function body(kind: string) {
  const ink = "#234036"
  const clay = "#6e2e1a"
  const sand = "#d7b48a"
  switch (kind) {
    case "slab":
      return <SlabBox />
    case "gravel":
    case "bed":
      return <LayerSection />
    case "footing":
      return (
        <>
          <rect x="40" y="70" width="240" height="36" fill={sand} stroke={ink} strokeWidth="2" />
          <text x="130" y="58" fill={clay} fontSize="14">length</text>
          <text x="40" y="130" fill={clay} fontSize="14">width × depth</text>
        </>
      )
    case "column":
      return (
        <>
          {[40, 110, 180, 250].map((x) => (
            <g key={x}>
              <ellipse cx={x + 24} cy="150" rx="22" ry="8" fill="#ddd4c6" />
              <rect x={x + 10} y="50" width="28" height="100" fill={sand} stroke={ink} strokeWidth="2" />
              <ellipse cx={x + 24} cy="50" rx="14" ry="6" fill="#f3e6cf" stroke={ink} strokeWidth="2" />
            </g>
          ))}
        </>
      )
    case "post":
      return (
        <>
          <rect x="140" y="28" width="16" height="128" fill="#c4a574" stroke={ink} strokeWidth="2" />
          <path d="M100 96 H220 L202 168 H118 Z" fill={sand} stroke={ink} strokeWidth="2" />
          <Dimension x1={100} y1={82} x2={220} y2={82} label="diameter" />
          <Dimension x1={232} y1={96} x2={232} y2={168} label="depth" vertical labelSide="right" />
        </>
      )
    case "volume":
      return <CubeBox />
    case "paver":
      return (
        <>
          <rect x="50" y="120" width="220" height="28" fill="#b9b1a4" stroke={ink} strokeWidth="2" />
          <rect x="50" y="100" width="220" height="20" fill={sand} stroke={ink} strokeWidth="2" />
          {Array.from({ length: 6 }).map((_, i) => (
            <rect key={i} x={54 + i * 36} y="58" width="32" height="40" fill="#c46a45" stroke={ink} strokeWidth="2" />
          ))}
        </>
      )
    case "fence":
      return (
        <>
          {[40, 150, 260].map((x) => (
            <rect key={x} x={x} y="40" width="12" height="130" fill="#8d6a43" stroke={ink} strokeWidth="2" />
          ))}
          <rect x="46" y="70" width="220" height="8" fill="#c4a574" />
          <rect x="46" y="110" width="220" height="8" fill="#c4a574" />
          <rect x="46" y="145" width="220" height="8" fill="#c4a574" />
          {Array.from({ length: 9 }).map((_, i) => (
            <rect key={i} x={58 + i * 22} y="60" width="10" height="100" fill="#d7c4a3" stroke={ink} />
          ))}
        </>
      )
    case "deck":
      return (
        <>
          {Array.from({ length: 8 }).map((_, i) => (
            <rect key={i} x={40 + i * 30} y="70" width="8" height="90" fill="#8d6a43" />
          ))}
          {Array.from({ length: 7 }).map((_, i) => (
            <rect key={i} x="36" y={48 + i * 16} width="248" height="10" fill="#c4a574" stroke={ink} />
          ))}
        </>
      )
    case "tile":
      return (
        <>
          <rect x="46" y="164" width="228" height="16" fill="#cfc6b8" stroke={ink} strokeWidth="2" />
          {[0, 1, 2].map((row) =>
            [0, 1, 2, 3].map((col) => (
              <rect key={`${row}-${col}`} x={50 + col * 56} y={24 + row * 46} width="50" height="40" fill="#d7e3ea" stroke={ink} strokeWidth="3" />
            )),
          )}
        </>
      )
    case "wall":
    case "paint":
      return (
        <>
          <rect x="40" y="46" width="240" height="130" fill="#ffffff" stroke={ink} strokeWidth="2" />
          <rect x="70" y="90" width="50" height="86" fill={sand} stroke={ink} strokeWidth="2" />
          <rect x="180" y="70" width="60" height="40" fill="#d7e3ea" stroke={ink} strokeWidth="2" />
          <text x="48" y="34" fill={clay} fontSize="14">perimeter × height</text>
        </>
      )
    case "counter":
      return (
        <>
          <rect x="30" y="70" width="200" height="46" fill={sand} stroke={ink} strokeWidth="2" />
          <rect x="240" y="90" width="70" height="70" fill="#efe4cf" stroke={ink} strokeWidth="2" />
          <text x="70" y="60" fill={clay} fontSize="14">run × depth</text>
          <text x="275" y="82" textAnchor="middle" fill={clay} fontSize="14">island</text>
        </>
      )
    case "board":
      return (
        <>
          <rect x="40" y="92" width="240" height="30" fill="#c4a574" stroke={ink} strokeWidth="2" />
          <rect x="40" y="92" width="240" height="22" fill="#d7c4a3" stroke={ink} strokeWidth="1" strokeDasharray="4 3" />
          <Dimension x1={40} y1={76} x2={280} y2={76} label="length (ft)" />
          <Dimension x1={292} y1={92} x2={292} y2={122} label="nominal" vertical labelSide="right" />
          <text x="40" y="150" fill={clay} fontSize="13">dashed: dressed size, for fit only</text>
        </>
      )
    case "roof":
      return (
        <>
          <polygon points="40,150 160,90 280,150" fill="#8d8478" stroke={ink} strokeWidth="2" />
          <rect x="60" y="150" width="200" height="30" fill="#ead7b8" stroke={ink} strokeWidth="2" />
          <line x1="160" y1="150" x2="160" y2="90" stroke={clay} strokeWidth="1.5" strokeDasharray="4 3" />
          <text x="166" y="126" fill={clay} fontSize="13">rise</text>
          <Dimension x1={160} y1={170} x2={280} y2={170} label="run (per 12 in)" />
        </>
      )
    case "stair":
      return (
        <>
          <path d="M40 170 V146 H80 V122 H120 V98 H160 V74 H200 V50 H280 V170 Z" fill={sand} stroke={ink} strokeWidth="2" />
          <line x1="40" y1="170" x2="200" y2="50" stroke={clay} strokeWidth="2" strokeDasharray="5 4" />
          <text x="84" y="142" fill={clay} fontSize="13">tread</text>
          <text x="20" y="162" fill={clay} fontSize="13">riser</text>
          <text x="116" y="160" fill={clay} fontSize="13">stringer</text>
        </>
      )
    case "asphalt":
      return (
        <>
          <rect x="36" y="118" width="200" height="34" fill="#cfc6b8" stroke={ink} strokeWidth="2" />
          <rect x="36" y="94" width="200" height="24" fill="#4a4a48" stroke={ink} strokeWidth="2" />
          <Dimension x1={36} y1={78} x2={236} y2={78} label="width" />
          <Dimension x1={250} y1={94} x2={250} y2={118} label="asphalt" vertical labelSide="right" />
          <Dimension x1={250} y1={118} x2={250} y2={152} label="base" vertical labelSide="right" />
        </>
      )
    default:
      return <rect x="60" y="50" width="200" height="100" fill={sand} stroke={ink} strokeWidth="2" />
  }
}
