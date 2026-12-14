/**
 * Static estimator copy per job (DESIGN sections 5 and 8, G1). Words only: no prices, stats or claims here.
 * Every dollar figure on the page comes from the engine result or the catalog.
 */
import type { JobId } from "@/lib/estimator/ui"

export interface JobCopy {
  h1: string
  lead: string
  formTitle: string
  sizeLabel: string
  sizeHint: string
  sizePlaceholder: string
  helperLink: string
  optionLegend: string
  /** Options shown before "Show N more". */
  visible: string[]
  optionNote: (publisher: string, date: string) => string
  emptyTile: string
  emptyHeading: string
  emptySteps: string[]
  notIncluded: string[]
  fine: string
  trade: string
}

export const OPTION_DESCRIPTIONS: Record<string, string> = {
  "asphalt-architectural": "Thicker, layered look",
  "asphalt-3-tab": "Flat, single-layer shingles",
  "asphalt-luxury": "Heavier designer shingles",
  "metal-standing-seam": "Long panels with raised seams",
  "metal-corrugated": "Corrugated or ribbed sheets",
  "metal-shingles": "Metal shaped like shingles",
  "stone-coated-steel": "Steel with a stone-chip finish",
  "tile-concrete": "Heavy; roofer checks the framing",
  "tile-clay": "Heavy; roofer checks the framing",
  "slate-natural": "Heavy; roofer checks the framing",
  "slate-synthetic": "Slate look, lighter weight",
  "flat-tpo": "White single-ply membrane",
  "flat-epdm": "Black rubber membrane",
  "flat-pvc": "Single-ply PVC membrane",
  "flat-built-up": "Layers of tar and gravel",
  "flat-modified-bitumen": "Rolled asphalt membrane",
  lvp: "Waterproof planks with a wood look",
  laminate: "Wood look on a fiberboard core",
  carpet: "Soft, warm, installed over pad",
  "engineered-wood": "Real wood top layer",
  hardwood: "Solid boards, can be refinished",
  tile: "Ceramic or porcelain",
  "vinyl-plank": "Thinner vinyl planks",
  "vinyl-sheet": "One-piece sheet vinyl",
  "vinyl-tile": "Vinyl squares",
  lvt: "Waterproof tiles with a stone look",
  linoleum: "Natural sheet or tile",
  bamboo: "Hard, grass-based planks",
  cork: "Soft and quiet underfoot",
  marble: "Natural stone tile",
  bedroom: "A typical bedroom",
  "primary-bedroom": "A larger main bedroom",
  "living-room": "Living or family room",
  kitchen: "Walls only, around cabinets",
  bathroom: "A typical bathroom",
  "primary-bathroom": "A larger main bathroom",
  "dining-hallway": "Dining room or a hallway",
  "basement-open": "One open basement space",
}

export const JOB_COPY: Record<JobId, JobCopy> = {
  roofing: {
    h1: "Roof replacement cost estimator",
    lead: "Type your roof size, pick a material and add your ZIP code. You'll see the installed price range and the price per square foot.",
    formTitle: "Your roof",
    sizeLabel: "Roof size",
    sizeHint: "The roof surface, not the floor area. 100 to 10,000 sq ft.",
    sizePlaceholder: "e.g. 1,800",
    helperLink: "Not sure of my size?",
    optionLegend: "Roofing material",
    visible: ["asphalt-architectural", "asphalt-3-tab", "metal-standing-seam", "metal-corrugated", "tile-concrete", "tile-clay"],
    optionNote: (publisher, date) => "Ranges are national installed cost per sq ft from " + publisher + "'s roof replacement cost guide (read " + date + "). Your estimate adjusts labor for your area where the source publishes a labor share.",
    emptyTile: "Your roof estimate will appear here",
    emptyHeading: "See what your roof replacement could cost installed",
    emptySteps: ["Type your roof size (or use the size helper).", "Pick a roofing material.", "Add your ZIP code for local labor rates."],
    notIncluded: ["Gutters (separate estimate)", "Permit fees (vary by city)", "Structural framing repair", "Attic insulation or ventilation upgrades"],
    fine: "Contractor bids vary with your roof, access and season.",
    trade: "roofers",
  },
  painting: {
    h1: "Interior painting cost estimator",
    lead: "Count the rooms, pick the kind of room and add your ZIP code. You'll see the installed price range and the price per room.",
    formTitle: "Your rooms",
    sizeLabel: "Rooms to paint",
    sizeHint: "Count each room once. Hallways count as a room.",
    sizePlaceholder: "0",
    helperLink: "Different rooms or sizes? List your rooms",
    optionLegend: "Type of rooms",
    visible: ["bedroom", "primary-bedroom", "living-room", "bathroom"],
    optionNote: (publisher, date) => "National cost to paint one room, labor and paint, from " + publisher + "'s cost to paint a room guide (read " + date + "). Pick the type most of your rooms are, or list your rooms for a mix.",
    emptyTile: "Your painting estimate will appear here",
    emptyHeading: "See what interior painting could cost",
    emptySteps: ["Enter how many rooms you want painted.", "Pick the type of room, or list a mix of rooms.", "Add your ZIP code for local labor rates."],
    notIncluded: ["Large drywall repairs", "Moving furniture and wall hangings", "Wallpaper removal", "Exterior painting (separate job)"],
    fine: "Painter bids vary with wall condition, colors and access.",
    trade: "painters",
  },
  flooring: {
    h1: "Flooring installation cost estimator",
    lead: "Type the floor area, pick a flooring material and add your ZIP code. You'll see the installed price range and the price per square foot.",
    formTitle: "Your floor",
    sizeLabel: "Floor area",
    sizeHint: "Add up the rooms getting new flooring. 20 to 10,000 sq ft.",
    sizePlaceholder: "e.g. 400",
    helperLink: "Not sure? Add room sizes",
    optionLegend: "Flooring material",
    visible: ["lvp", "laminate", "carpet", "engineered-wood", "hardwood", "tile"],
    optionNote: (publisher, date) => "National installed cost per sq ft from " + publisher + "'s flooring installation cost guide (read " + date + "). Your estimate adjusts labor for your area.",
    emptyTile: "Your flooring estimate will appear here",
    emptyHeading: "See what new flooring could cost installed",
    emptySteps: ["Type the floor area (or add room sizes).", "Pick a flooring material.", "Add your ZIP code for local labor rates."],
    notIncluded: ["Moving furniture and appliances", "Stairs", "New baseboards and trim", "Moisture or structural repairs"],
    fine: "Installer bids vary with the subfloor, layout and season.",
    trade: "floor installers",
  },
}

export const JOB_BY_PATH: Record<string, JobId> = {
  "/roofing-cost": "roofing",
  "/interior-painting-cost": "painting",
  "/flooring-cost": "flooring",
}
