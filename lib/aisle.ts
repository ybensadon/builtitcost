/** Generic store departments. Mapped from the recipe category, then the material name. No store brands. */

const byCategory: Record<string, string> = {
  Paint: "Paint",
  Plumbing: "Plumbing",
  Faucet: "Plumbing",
  Sink: "Plumbing",
  Fixtures: "Plumbing",
  Tile: "Tile",
  Pavers: "Tile",
  Concrete: "Concrete",
  Forms: "Concrete",
  Reinforcing: "Concrete",
  Piers: "Concrete",
  Asphalt: "Concrete",
  Fasteners: "Fasteners",
  Hardware: "Fasteners",
  Joints: "Fasteners",
  Roof: "Roofing",
  Flashing: "Roofing",
  Gutter: "Roofing",
  Downspouts: "Roofing",
  Floor: "Lumber",
  Framing: "Lumber",
  Walls: "Lumber",
  Wall: "Lumber",
  Joists: "Lumber",
  Posts: "Lumber",
  Decking: "Lumber",
  Sheathing: "Lumber",
  Siding: "Lumber",
  Trim: "Lumber",
  Base: "Lumber",
  Edge: "Lumber",
  Door: "Doors and windows",
  Doors: "Doors and windows",
  Openings: "Doors and windows",
  Gate: "Doors and windows",
  Drywall: "Drywall",
  Finish: "Drywall",
  Insulation: "Insulation",
  Cabinets: "Cabinets",
  Countertop: "Counters",
  Vanity: "Cabinets",
  Reface: "Cabinets",
  Mirror: "Bath",
  Storage: "Storage",
  Desk: "Storage",
  Drainage: "Drainage",
  Install: "Finish supplies",
  Underlayment: "Roofing",
}

export function aisleFor(line: { category: string; name: string }): string {
  const name = line.name.toLowerCase()
  if (/vinyl|hardwood|laminate|carpet|engineered wood|lvp/.test(name)) return "Flooring"
  if (/paint|primer/.test(name)) return "Paint"
  if (/screw|nail|hanger|clip|bolt/.test(name)) return "Fasteners"
  if (/concrete|cement|mortar/.test(name)) return "Concrete"
  if (/shingle|underlayment|ice-and-water|drip edge/.test(name)) return "Roofing"
  if (/tile|grout|thinset/.test(name)) return "Tile"
  if (/wire|outlet|switch|breaker|cable/.test(name)) return "Electrical"
  return byCategory[line.category] ?? line.category
}
