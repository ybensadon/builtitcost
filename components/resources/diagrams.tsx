export function ToolDiagram({ kind }: { kind: string }) {
  return (
    <figure className="sketch-frame rounded-2xl border border-border bg-card p-4">
      <svg viewBox="0 0 320 200" role="img" aria-label={labelFor(kind)} className="h-auto w-full">
        <rect width="320" height="200" fill="#ffffff" />
        {body(kind)}
      </svg>
      <figcaption className="mt-2 text-base text-muted-foreground">{labelFor(kind)}</figcaption>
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
    default:
      return "A simple section of the quantity being counted."
  }
}

function body(kind: string) {
  const ink = "#234036"
  const clay = "#6e2e1a"
  const sand = "#d7b48a"
  switch (kind) {
    case "slab":
    case "gravel":
    case "bed":
      return (
        <>
          <polygon points="70,70 230,70 270,110 110,110" fill={sand} stroke={ink} strokeWidth="2" />
          <polygon points="70,70 110,110 110,140 70,100" fill="#efe4cf" stroke={ink} strokeWidth="2" />
          <polygon points="230,70 270,110 270,140 230,100" fill="#e5d3b4" stroke={ink} strokeWidth="2" />
          <text x="130" y="58" fill={clay} fontSize="14">length</text>
          <text x="276" y="128" fill={clay} fontSize="14">width</text>
          <text x="40" y="92" fill={clay} fontSize="14">depth</text>
        </>
      )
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
          <rect x="120" y="30" width="18" height="150" fill="#c4a574" stroke={ink} strokeWidth="2" />
          <path d="M90 90 H230 L210 170 H110 Z" fill={sand} stroke={ink} strokeWidth="2" />
          <text x="40" y="140" fill={clay} fontSize="14">diameter</text>
          <text x="236" y="140" fill={clay} fontSize="14">depth</text>
        </>
      )
    case "volume":
      return (
        <>
          <polygon points="80,60 200,60 240,90 120,90" fill={sand} stroke={ink} strokeWidth="2" />
          <polygon points="80,60 120,90 120,160 80,130" fill="#efe4cf" stroke={ink} strokeWidth="2" />
          <polygon points="200,60 240,90 240,160 200,130" fill="#e5d3b4" stroke={ink} strokeWidth="2" />
          <text x="100" y="180" fill={clay} fontSize="14">27 cubic feet = 1 yard</text>
        </>
      )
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
          {[0, 1, 2].map((row) =>
            [0, 1, 2, 3].map((col) => (
              <rect key={`${row}-${col}`} x={50 + col * 56} y={40 + row * 48} width="50" height="42" fill="#d7e3ea" stroke={ink} strokeWidth="3" />
            )),
          )}
        </>
      )
    case "wall":
    case "paint":
      return (
        <>
          <rect x="40" y="30" width="240" height="140" fill="#ffffff" stroke={ink} strokeWidth="2" />
          <rect x="70" y="80" width="50" height="90" fill={sand} stroke={ink} strokeWidth="2" />
          <rect x="180" y="60" width="60" height="40" fill="#d7e3ea" stroke={ink} strokeWidth="2" />
          <text x="48" y="24" fill={clay} fontSize="14">perimeter × height</text>
        </>
      )
    case "counter":
      return (
        <>
          <rect x="30" y="70" width="200" height="46" fill={sand} stroke={ink} strokeWidth="2" />
          <rect x="210" y="90" width="80" height="70" fill="#efe4cf" stroke={ink} strokeWidth="2" />
          <text x="70" y="60" fill={clay} fontSize="14">run × depth</text>
          <text x="214" y="84" fill={clay} fontSize="14">island</text>
        </>
      )
    default:
      return <rect x="60" y="50" width="200" height="100" fill={sand} stroke={ink} strokeWidth="2" />
  }
}
