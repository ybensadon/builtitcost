/**
 * Material prices for BuildItCost.
 *
 * These are planning averages for the United States as of November 2026,
 * in USD, before any regional multiplier. They are not quotes.
 *
 * How to update a price:
 * 1. Find the material id (the object key).
 * 2. Edit `prices.budget`, `prices.midrange`, and/or `prices.premium`.
 * 3. Prices are per `unit` (square foot, linear foot, each, gallon, …).
 * 4. `waste` is the extra fraction ordered on top of the net quantity.
 *    0.1 means 10 percent. Packaging round-up is separate: set
 *    `packageCoverage` to how many units one box, sheet, or bundle contains.
 * 5. Restart the dev server. Published pages keep the numbers they were
 *    saved with; new estimates and "customize" copies use this file.
 *
 * Recipes in lib/estimate.ts reference these ids. Renaming an id means
 * updating that file too.
 */

export type Tier = "budget" | "midrange" | "premium"

export interface MaterialPrice {
  label: string
  unit: string
  names: Record<Tier, string>
  /** USD per `unit`, before regional adjustment. */
  prices: Record<Tier, number>
  /** Extra fraction added to the net quantity. 0.1 = 10%. */
  waste: number
  /** Units in one purchased package. Omit to bill the exact order quantity. */
  packageCoverage?: number
  packageLabel?: string
}

export const PRICE_AS_OF = "November 2026"

export const PAINT_COVERAGE_SQFT: Record<Tier, number> = {
  budget: 320,
  midrange: 370,
  premium: 400,
}

export const PRIMER_COVERAGE_SQFT = 300

export const materials: Record<string, MaterialPrice> = {
  "cabinet-base": {
    label: "Base cabinets",
    unit: "lin ft",
    names: {
      budget: "Stock base cabinets, flat-panel melamine",
      midrange: "Semi-custom base cabinets, shaker",
      premium: "Custom base cabinets, inset or slab",
    },
    prices: { budget: 185, midrange: 345, premium: 690 },
    waste: 0,
  },
  "cabinet-wall": {
    label: "Wall cabinets",
    unit: "lin ft",
    names: {
      budget: "Stock wall cabinets, flat-panel",
      midrange: "Semi-custom wall cabinets, shaker",
      premium: "Custom wall cabinets",
    },
    prices: { budget: 145, midrange: 255, premium: 490 },
    waste: 0,
  },
  "cabinet-hardware": {
    label: "Cabinet hardware",
    unit: "each",
    names: {
      budget: "Basic bar pulls",
      midrange: "Solid-brass or matte-black pulls",
      premium: "Designer knobs and pulls",
    },
    prices: { budget: 4, midrange: 9, premium: 22 },
    waste: 0.05,
    packageCoverage: 1,
    packageLabel: "pieces",
  },
  countertop: {
    label: "Countertop",
    unit: "sq ft",
    names: {
      budget: "Laminate countertop",
      midrange: "Quartz countertop, standard color",
      premium: "Quartzite or high-end quartz countertop",
    },
    prices: { budget: 32, midrange: 78, premium: 145 },
    waste: 0.08,
  },
  "backsplash-tile": {
    label: "Backsplash tile",
    unit: "sq ft",
    names: {
      budget: "Glazed ceramic field tile",
      midrange: "Porcelain subway tile",
      premium: "Handmade or large-format porcelain tile",
    },
    prices: { budget: 4.5, midrange: 11, premium: 24 },
    waste: 0.15,
    packageCoverage: 10,
    packageLabel: "boxes",
  },
  thinset: {
    label: "Thinset mortar",
    unit: "bag",
    names: {
      budget: "Standard modified thinset, 50 lb",
      midrange: "Modified thinset, 50 lb",
      premium: "Large-format polymer thinset, 50 lb",
    },
    prices: { budget: 16, midrange: 22, premium: 34 },
    waste: 0.1,
    packageCoverage: 1,
    packageLabel: "bags",
  },
  grout: {
    label: "Grout",
    unit: "bag",
    names: {
      budget: "Sanded grout, 25 lb",
      midrange: "Sanded grout with sealer, 25 lb",
      premium: "High-performance or epoxy grout",
    },
    prices: { budget: 18, midrange: 28, premium: 62 },
    waste: 0.1,
    packageCoverage: 1,
    packageLabel: "bags",
  },
  "floor-lvp": {
    label: "Luxury vinyl plank",
    unit: "sq ft",
    names: {
      budget: "LVP, 12 mil wear layer",
      midrange: "LVP, 20 mil wear layer",
      premium: "Rigid-core LVP, 28 mil wear layer",
    },
    prices: { budget: 2.4, midrange: 4.1, premium: 6.75 },
    waste: 0.08,
    packageCoverage: 24,
    packageLabel: "boxes",
  },
  "floor-laminate": {
    label: "Laminate flooring",
    unit: "sq ft",
    names: {
      budget: "AC3 laminate",
      midrange: "AC4 laminate, water-resistant",
      premium: "AC5 laminate, textured",
    },
    prices: { budget: 1.9, midrange: 3.4, premium: 5.6 },
    waste: 0.08,
    packageCoverage: 20,
    packageLabel: "boxes",
  },
  "floor-engineered": {
    label: "Engineered hardwood",
    unit: "sq ft",
    names: {
      budget: "Engineered hardwood, thin wear layer",
      midrange: "Engineered white oak, 3–4 mm wear layer",
      premium: "Wide-plank engineered white oak",
    },
    prices: { budget: 4.75, midrange: 8.5, premium: 14.5 },
    waste: 0.1,
    packageCoverage: 22,
    packageLabel: "boxes",
  },
  "floor-tile": {
    label: "Floor tile",
    unit: "sq ft",
    names: {
      budget: "Ceramic floor tile",
      midrange: "Porcelain floor tile",
      premium: "Large-format or stone-look porcelain",
    },
    prices: { budget: 3.25, midrange: 8, premium: 16 },
    waste: 0.12,
    packageCoverage: 15,
    packageLabel: "boxes",
  },
  "floor-carpet": {
    label: "Carpet",
    unit: "sq ft",
    names: {
      budget: "Polyester carpet, builder grade",
      midrange: "Nylon carpet, 25–35 oz",
      premium: "Wool-blend or solution-dyed nylon",
    },
    prices: { budget: 2.1, midrange: 4.25, premium: 8.5 },
    waste: 0.08,
  },
  underlayment: {
    label: "Floor underlayment",
    unit: "sq ft",
    names: {
      budget: "Foam underlayment",
      midrange: "2-in-1 foam underlayment with vapor barrier",
      premium: "Cork or premium acoustic underlayment",
    },
    prices: { budget: 0.35, midrange: 0.65, premium: 1.4 },
    waste: 0.08,
    packageCoverage: 100,
    packageLabel: "rolls",
  },
  "carpet-pad": {
    label: "Carpet pad",
    unit: "sq ft",
    names: {
      budget: "6 lb rebond pad",
      midrange: "8 lb rebond pad",
      premium: "Memory or rubber carpet cushion",
    },
    prices: { budget: 0.55, midrange: 0.85, premium: 1.6 },
    waste: 0.05,
    packageCoverage: 1,
    packageLabel: "sq ft",
  },
  transition: {
    label: "Transition molding",
    unit: "each",
    names: {
      budget: "Vinyl reducer",
      midrange: "Matching T-molding or reducer",
      premium: "Hardwood or metal transition",
    },
    prices: { budget: 12, midrange: 28, premium: 55 },
    waste: 0,
    packageCoverage: 1,
    packageLabel: "pieces",
  },
  baseboard: {
    label: "Baseboard",
    unit: "lin ft",
    names: {
      budget: "MDF baseboard, 3-1/4 in",
      midrange: "Primed pine or MDF baseboard, 4-1/4 in",
      premium: "Solid wood baseboard, 5-1/4 in",
    },
    prices: { budget: 1.15, midrange: 2.1, premium: 4.4 },
    waste: 0.1,
    packageCoverage: 16,
    packageLabel: "sticks",
  },
  "shoe-mold": {
    label: "Shoe molding",
    unit: "lin ft",
    names: {
      budget: "MDF shoe molding",
      midrange: "Primed pine shoe molding",
      premium: "Solid wood shoe molding",
    },
    prices: { budget: 0.55, midrange: 0.95, premium: 1.8 },
    waste: 0.1,
    packageCoverage: 8,
    packageLabel: "sticks",
  },
  "floor-fasteners": {
    label: "Flooring fasteners",
    unit: "box",
    names: {
      budget: "Staples or click-floor spacers kit",
      midrange: "Flooring nails or adhesive",
      premium: "Cleats or premium flooring adhesive",
    },
    prices: { budget: 18, midrange: 32, premium: 48 },
    waste: 0,
    packageCoverage: 1,
    packageLabel: "boxes",
  },
  "sink-kitchen": {
    label: "Kitchen sink",
    unit: "each",
    names: {
      budget: "Drop-in stainless single bowl",
      midrange: "Undermount stainless single bowl",
      premium: "Apron-front or workstation sink",
    },
    prices: { budget: 120, midrange: 320, premium: 780 },
    waste: 0,
    packageCoverage: 1,
    packageLabel: "sinks",
  },
  "faucet-kitchen": {
    label: "Kitchen faucet",
    unit: "each",
    names: {
      budget: "Chrome pull-down faucet",
      midrange: "Mid-grade pull-down faucet",
      premium: "Brass pull-down faucet",
    },
    prices: { budget: 90, midrange: 240, premium: 560 },
    waste: 0,
    packageCoverage: 1,
    packageLabel: "faucets",
  },
  "supply-kit": {
    label: "Supply lines and trap",
    unit: "set",
    names: {
      budget: "Braided supplies and plastic P-trap",
      midrange: "Braided supplies and metal trap",
      premium: "Decorative trap and shutoff set",
    },
    prices: { budget: 28, midrange: 48, premium: 120 },
    waste: 0,
    packageCoverage: 1,
    packageLabel: "sets",
  },
  "interior-paint": {
    label: "Interior wall paint",
    unit: "gallon",
    names: {
      budget: "Builder-grade interior latex",
      midrange: "Mid-grade scrubbable interior latex",
      premium: "Premium scrubbable enamel",
    },
    prices: { budget: 28, midrange: 58, premium: 88 },
    waste: 0,
    packageCoverage: 1,
    packageLabel: "gallons",
  },
  "ceiling-paint": {
    label: "Ceiling paint",
    unit: "gallon",
    names: {
      budget: "Flat ceiling white",
      midrange: "Ceiling paint, stain-hiding",
      premium: "Premium ceiling paint",
    },
    prices: { budget: 24, midrange: 42, premium: 64 },
    waste: 0,
    packageCoverage: 1,
    packageLabel: "gallons",
  },
  primer: {
    label: "Primer",
    unit: "gallon",
    names: {
      budget: "PVA or basic drywall primer",
      midrange: "High-hide interior primer",
      premium: "Bonding or stain-blocking primer",
    },
    prices: { budget: 18, midrange: 32, premium: 48 },
    waste: 0,
    packageCoverage: 1,
    packageLabel: "gallons",
  },
  "trim-paint": {
    label: "Trim paint",
    unit: "gallon",
    names: {
      budget: "Interior semi-gloss",
      midrange: "Urethane-fortified trim enamel",
      premium: "Cabinet and trim enamel",
    },
    prices: { budget: 32, midrange: 62, premium: 92 },
    waste: 0,
    packageCoverage: 1,
    packageLabel: "gallons",
  },
  "painters-tape": {
    label: "Painter's tape",
    unit: "roll",
    names: {
      budget: "General-purpose painter's tape",
      midrange: "14-day painter's tape",
      premium: "Delicate-surface painter's tape",
    },
    prices: { budget: 5, midrange: 8, premium: 12 },
    waste: 0,
    packageCoverage: 1,
    packageLabel: "rolls",
  },
  caulk: {
    label: "Paintable caulk",
    unit: "tube",
    names: {
      budget: "Acrylic latex caulk",
      midrange: "Siliconized acrylic caulk",
      premium: "Flexible siliconized acrylic caulk",
    },
    prices: { budget: 4, midrange: 7, premium: 11 },
    waste: 0,
    packageCoverage: 1,
    packageLabel: "tubes",
  },
  "drop-cloth": {
    label: "Drop cloths and plastic",
    unit: "each",
    names: {
      budget: "Canvas drop cloth",
      midrange: "Canvas drop cloth and plastic",
      premium: "Heavy canvas drop cloths",
    },
    prices: { budget: 14, midrange: 24, premium: 36 },
    waste: 0,
    packageCoverage: 1,
    packageLabel: "cloths",
  },
  "roller-kit": {
    label: "Rollers, brushes, and trays",
    unit: "kit",
    names: {
      budget: "Basic roller and brush kit",
      midrange: "Roller, angled brush, and tray kit",
      premium: "Woven roller and quality brush kit",
    },
    prices: { budget: 18, midrange: 36, premium: 58 },
    waste: 0,
    packageCoverage: 1,
    packageLabel: "kits",
  },
  "drywall-sheet": {
    label: "Drywall",
    unit: "sheet",
    names: {
      budget: "1/2 in drywall, 4×8",
      midrange: "1/2 in lightweight drywall, 4×8",
      premium: "5/8 in drywall, 4×8",
    },
    prices: { budget: 14, midrange: 18, premium: 24 },
    waste: 0.1,
    packageCoverage: 1,
    packageLabel: "sheets",
  },
  "drywall-screws": {
    label: "Drywall screws",
    unit: "lb",
    names: {
      budget: "Coarse-thread drywall screws",
      midrange: "Coarse-thread drywall screws",
      premium: "Coarse-thread drywall screws",
    },
    prices: { budget: 8, midrange: 8, premium: 9 },
    waste: 0.05,
    packageCoverage: 1,
    packageLabel: "lb",
  },
  "joint-compound": {
    label: "Joint compound",
    unit: "bucket",
    names: {
      budget: "All-purpose joint compound, 4.5 gal",
      midrange: "All-purpose joint compound, 4.5 gal",
      premium: "Lightweight joint compound, 4.5 gal",
    },
    prices: { budget: 16, midrange: 18, premium: 24 },
    waste: 0.05,
    packageCoverage: 1,
    packageLabel: "buckets",
  },
  "drywall-tape": {
    label: "Drywall tape",
    unit: "roll",
    names: {
      budget: "Paper drywall tape, 500 ft",
      midrange: "Paper drywall tape, 500 ft",
      premium: "Fiberglass mesh tape, 300 ft",
    },
    prices: { budget: 7, midrange: 8, premium: 14 },
    waste: 0,
    packageCoverage: 1,
    packageLabel: "rolls",
  },
  "corner-bead": {
    label: "Corner bead",
    unit: "stick",
    names: {
      budget: "Metal corner bead, 8 ft",
      midrange: "Metal corner bead, 8 ft",
      premium: "Vinyl corner bead, 8 ft",
    },
    prices: { budget: 4, midrange: 5, premium: 8 },
    waste: 0.1,
    packageCoverage: 1,
    packageLabel: "sticks",
  },
  "wall-tile": {
    label: "Wall tile",
    unit: "sq ft",
    names: {
      budget: "Ceramic wall tile",
      midrange: "Porcelain wall tile",
      premium: "Handmade or stone wall tile",
    },
    prices: { budget: 4.25, midrange: 12, premium: 26 },
    waste: 0.12,
    packageCoverage: 10,
    packageLabel: "boxes",
  },
  "cement-board": {
    label: "Cement board",
    unit: "sq ft",
    names: {
      budget: "1/2 in cement board",
      midrange: "1/2 in cement board",
      premium: "1/2 in cement board",
    },
    prices: { budget: 1.35, midrange: 1.45, premium: 1.55 },
    waste: 0.1,
    packageCoverage: 15,
    packageLabel: "sheets",
  },
  membrane: {
    label: "Waterproofing membrane",
    unit: "sq ft",
    names: {
      budget: "Sheet waterproofing membrane",
      midrange: "Sheet waterproofing membrane",
      premium: "Bonded sheet waterproofing membrane",
    },
    prices: { budget: 1.5, midrange: 1.9, premium: 2.8 },
    waste: 0.1,
  },
  silicone: {
    label: "Kitchen and bath silicone",
    unit: "tube",
    names: {
      budget: "100% silicone",
      midrange: "100% silicone, color-matched",
      premium: "100% silicone, color-matched",
    },
    prices: { budget: 8, midrange: 11, premium: 14 },
    waste: 0,
    packageCoverage: 1,
    packageLabel: "tubes",
  },
  vanity: {
    label: "Vanity",
    unit: "each",
    names: {
      budget: "36 in stock vanity",
      midrange: "48 in semi-custom vanity",
      premium: "60 in custom vanity",
    },
    prices: { budget: 280, midrange: 720, premium: 1900 },
    waste: 0,
    packageCoverage: 1,
    packageLabel: "vanities",
  },
  "vanity-top": {
    label: "Vanity top",
    unit: "each",
    names: {
      budget: "Cultured marble vanity top",
      midrange: "Quartz vanity top",
      premium: "Quartz or stone vanity top",
    },
    prices: { budget: 90, midrange: 280, premium: 640 },
    waste: 0,
    packageCoverage: 1,
    packageLabel: "tops",
  },
  "faucet-bath": {
    label: "Bath faucet",
    unit: "each",
    names: {
      budget: "Chrome widespread faucet",
      midrange: "Mid-grade widespread faucet",
      premium: "Brass widespread faucet",
    },
    prices: { budget: 70, midrange: 190, premium: 460 },
    waste: 0,
    packageCoverage: 1,
    packageLabel: "faucets",
  },
  toilet: {
    label: "Toilet",
    unit: "each",
    names: {
      budget: "Two-piece comfort-height toilet",
      midrange: "Elongated skirted toilet",
      premium: "One-piece or wall-hung toilet",
    },
    prices: { budget: 160, midrange: 340, premium: 780 },
    waste: 0,
    packageCoverage: 1,
    packageLabel: "toilets",
  },
  "shower-trim": {
    label: "Shower valve and trim",
    unit: "kit",
    names: {
      budget: "Pressure-balance valve and trim",
      midrange: "Pressure-balance valve, trim, and head",
      premium: "Thermostatic valve and trim kit",
    },
    prices: { budget: 130, midrange: 310, premium: 820 },
    waste: 0,
    packageCoverage: 1,
    packageLabel: "kits",
  },
  "shower-glass": {
    label: "Shower enclosure",
    unit: "each",
    names: {
      budget: "Curved rod and fabric curtain",
      midrange: "Semi-frameless sliding door",
      premium: "Frameless glass enclosure",
    },
    prices: { budget: 45, midrange: 520, premium: 1400 },
    waste: 0,
    packageCoverage: 1,
    packageLabel: "enclosures",
  },
  mirror: {
    label: "Mirror",
    unit: "each",
    names: {
      budget: "Frameless plate mirror",
      midrange: "Framed or beveled mirror",
      premium: "Lighted or custom mirror",
    },
    prices: { budget: 45, midrange: 140, premium: 380 },
    waste: 0,
    packageCoverage: 1,
    packageLabel: "mirrors",
  },
  "exhaust-fan": {
    label: "Exhaust fan",
    unit: "each",
    names: {
      budget: "50–80 cfm bath fan",
      midrange: "Quiet 80–110 cfm fan",
      premium: "Quiet fan with light and humidity sensor",
    },
    prices: { budget: 35, midrange: 110, premium: 280 },
    waste: 0,
    packageCoverage: 1,
    packageLabel: "fans",
  },
  "bath-accessories": {
    label: "Towel bars and tissue holder",
    unit: "set",
    names: {
      budget: "Basic accessory set",
      midrange: "Matching accessory set",
      premium: "Solid-brass accessory set",
    },
    prices: { budget: 35, midrange: 90, premium: 240 },
    waste: 0,
    packageCoverage: 1,
    packageLabel: "sets",
  },
  decking: {
    label: "Decking",
    unit: "sq ft",
    names: {
      budget: "Pressure-treated 5/4×6 decking",
      midrange: "Capped composite decking",
      premium: "Premium capped composite or hardwood decking",
    },
    prices: { budget: 3.4, midrange: 11, premium: 16.5 },
    waste: 0.1,
    packageCoverage: 5.5,
    packageLabel: "12-ft boards",
  },
  "framing-2x4": {
    label: "2×4 framing",
    unit: "lin ft",
    names: {
      budget: "SPF 2×4",
      midrange: "Kiln-dried SPF 2×4",
      premium: "Kiln-dried Douglas fir 2×4",
    },
    prices: { budget: 0.72, midrange: 0.95, premium: 1.35 },
    waste: 0,
  },
  "framing-2x8": {
    label: "2×8 joists",
    unit: "lin ft",
    names: {
      budget: "Pressure-treated 2×8",
      midrange: "Pressure-treated 2×8, No. 2",
      premium: "Cedar or ground-contact 2×8",
    },
    prices: { budget: 1.45, midrange: 1.9, premium: 3.2 },
    waste: 0,
  },
  "framing-2x10": {
    label: "2×10 beams",
    unit: "lin ft",
    names: {
      budget: "Pressure-treated 2×10",
      midrange: "Pressure-treated 2×10, No. 2",
      premium: "Cedar or ground-contact 2×10",
    },
    prices: { budget: 1.95, midrange: 2.5, premium: 4.1 },
    waste: 0,
  },
  "post-4x4": {
    label: "4×4 posts",
    unit: "lin ft",
    names: {
      budget: "Pressure-treated 4×4",
      midrange: "Pressure-treated 4×4",
      premium: "Cedar 4×4",
    },
    prices: { budget: 1.7, midrange: 2.15, premium: 3.8 },
    waste: 0,
  },
  "concrete-bag": {
    label: "Concrete",
    unit: "bag",
    names: {
      budget: "80 lb concrete mix",
      midrange: "80 lb concrete mix",
      premium: "80 lb high-strength concrete mix",
    },
    prices: { budget: 6.5, midrange: 6.75, premium: 8 },
    waste: 0.05,
    packageCoverage: 1,
    packageLabel: "bags",
  },
  "joist-hanger": {
    label: "Joist hangers",
    unit: "each",
    names: {
      budget: "Face-mount joist hanger",
      midrange: "Face-mount joist hanger",
      premium: "Concealed-flange joist hanger",
    },
    prices: { budget: 2.4, midrange: 3.1, premium: 5.5 },
    waste: 0.05,
    packageCoverage: 1,
    packageLabel: "hangers",
  },
  "structural-screws": {
    label: "Structural screws and hidden fasteners",
    unit: "box",
    names: {
      budget: "Deck screws, 5 lb",
      midrange: "Hidden fastener clips or coated screws",
      premium: "Hidden fastener system",
    },
    prices: { budget: 28, midrange: 48, premium: 72 },
    waste: 0,
    packageCoverage: 1,
    packageLabel: "boxes",
  },
  railing: {
    label: "Deck railing",
    unit: "lin ft",
    names: {
      budget: "Pressure-treated wood railing",
      midrange: "Aluminum or composite railing",
      premium: "Cable or premium composite railing",
    },
    prices: { budget: 18, midrange: 48, premium: 78 },
    waste: 0.05,
  },
  baluster: {
    label: "Balusters",
    unit: "each",
    names: {
      budget: "Pressure-treated 2×2 baluster",
      midrange: "Composite or aluminum baluster",
      premium: "Metal or cable infill kit piece",
    },
    prices: { budget: 2.2, midrange: 6.5, premium: 11 },
    waste: 0.05,
    packageCoverage: 1,
    packageLabel: "balusters",
  },
  "shingle-field": {
    label: "Architectural shingles",
    unit: "sq ft",
    names: {
      budget: "3-tab or basic architectural shingles",
      midrange: "Architectural shingles, 30-year",
      premium: "Designer or impact-rated shingles",
    },
    prices: { budget: 1.15, midrange: 1.75, premium: 2.9 },
    waste: 0.12,
    packageCoverage: 100 / 3,
    packageLabel: "bundles",
  },
  "underlayment-roll": {
    label: "Roofing underlayment",
    unit: "sq ft",
    names: {
      budget: "15 lb felt",
      midrange: "Synthetic underlayment",
      premium: "Premium synthetic underlayment",
    },
    prices: { budget: 0.12, midrange: 0.22, premium: 0.34 },
    waste: 0.1,
    packageCoverage: 1000,
    packageLabel: "rolls",
  },
  "ice-water": {
    label: "Ice-and-water shield",
    unit: "sq ft",
    names: {
      budget: "Ice-and-water barrier",
      midrange: "Ice-and-water barrier",
      premium: "High-temp ice-and-water barrier",
    },
    prices: { budget: 0.7, midrange: 0.85, premium: 1.15 },
    waste: 0.05,
    packageCoverage: 200,
    packageLabel: "rolls",
  },
  "drip-edge": {
    label: "Drip edge",
    unit: "lin ft",
    names: {
      budget: "Steel drip edge",
      midrange: "Steel drip edge",
      premium: "Aluminum drip edge",
    },
    prices: { budget: 0.85, midrange: 1.05, premium: 1.6 },
    waste: 0.08,
    packageCoverage: 10,
    packageLabel: "sticks",
  },
  "ridge-cap": {
    label: "Ridge cap shingles",
    unit: "lin ft",
    names: {
      budget: "Cut ridge cap",
      midrange: "Hip-and-ridge cap shingles",
      premium: "High-profile hip-and-ridge cap",
    },
    prices: { budget: 2.2, midrange: 3.4, premium: 5.5 },
    waste: 0,
    packageCoverage: 25,
    packageLabel: "bundles",
  },
  "starter-strip": {
    label: "Starter shingles",
    unit: "lin ft",
    names: {
      budget: "Starter strip",
      midrange: "Starter strip",
      premium: "Starter strip",
    },
    prices: { budget: 1.1, midrange: 1.4, premium: 1.9 },
    waste: 0,
    packageCoverage: 100,
    packageLabel: "bundles",
  },
  "roofing-nails": {
    label: "Roofing nails",
    unit: "box",
    names: {
      budget: "Coil roofing nails",
      midrange: "Coil roofing nails",
      premium: "Coil roofing nails",
    },
    prices: { budget: 42, midrange: 48, premium: 55 },
    waste: 0,
    packageCoverage: 1,
    packageLabel: "boxes",
  },
  "pipe-boot": {
    label: "Pipe boot",
    unit: "each",
    names: {
      budget: "Neoprene pipe boot",
      midrange: "Neoprene pipe boot",
      premium: "Lead or premium pipe boot",
    },
    prices: { budget: 12, midrange: 18, premium: 42 },
    waste: 0,
    packageCoverage: 1,
    packageLabel: "boots",
  },
  "ridge-vent": {
    label: "Ridge vent",
    unit: "lin ft",
    names: {
      budget: "Shingle-over ridge vent",
      midrange: "Shingle-over ridge vent",
      premium: "External baffle ridge vent",
    },
    prices: { budget: 3.5, midrange: 5, premium: 8 },
    waste: 0.05,
    packageCoverage: 4,
    packageLabel: "pieces",
  },
  insulation: {
    label: "Wall insulation",
    unit: "bag",
    names: {
      budget: "R-13 fiberglass batts",
      midrange: "R-15 mineral wool or fiberglass batts",
      premium: "R-21 mineral wool batts",
    },
    prices: { budget: 28, midrange: 52, premium: 78 },
    waste: 0.05,
    packageCoverage: 1,
    packageLabel: "bags",
  },
  receptacle: {
    label: "Receptacles",
    unit: "each",
    names: {
      budget: "15A tamper-resistant receptacle",
      midrange: "15A tamper-resistant receptacle",
      premium: "Spec-grade receptacle",
    },
    prices: { budget: 3, midrange: 5, premium: 12 },
    waste: 0.05,
    packageCoverage: 1,
    packageLabel: "devices",
  },
  switch: {
    label: "Switches",
    unit: "each",
    names: {
      budget: "Single-pole switch",
      midrange: "Single-pole switch",
      premium: "Spec-grade switch",
    },
    prices: { budget: 3, midrange: 6, premium: 14 },
    waste: 0,
    packageCoverage: 1,
    packageLabel: "switches",
  },
  "light-fixture": {
    label: "Light fixtures",
    unit: "each",
    names: {
      budget: "LED surface fixture",
      midrange: "LED flush or recessed kit",
      premium: "Decorative or architectural LED",
    },
    prices: { budget: 22, midrange: 55, premium: 140 },
    waste: 0,
    packageCoverage: 1,
    packageLabel: "fixtures",
  },
  romex: {
    label: "NM-B cable",
    unit: "roll",
    names: {
      budget: "14/2 NM-B, 250 ft",
      midrange: "14/2 NM-B, 250 ft",
      premium: "12/2 NM-B, 250 ft",
    },
    prices: { budget: 85, midrange: 95, premium: 145 },
    waste: 0,
    packageCoverage: 1,
    packageLabel: "rolls",
  },
  "device-box": {
    label: "Device boxes",
    unit: "each",
    names: {
      budget: "Plastic new-work box",
      midrange: "Plastic new-work box",
      premium: "Adjustable new-work box",
    },
    prices: { budget: 1.4, midrange: 1.8, premium: 3.5 },
    waste: 0.05,
    packageCoverage: 1,
    packageLabel: "boxes",
  },
  "interior-door": {
    label: "Prehung interior door",
    unit: "each",
    names: {
      budget: "Hollow-core prehung door",
      midrange: "Molded solid-core prehung door",
      premium: "Solid wood prehung door",
    },
    prices: { budget: 120, midrange: 240, premium: 520 },
    waste: 0,
    packageCoverage: 1,
    packageLabel: "doors",
  },
  "egress-window": {
    label: "Egress window unit",
    unit: "each",
    names: {
      budget: "Vinyl egress slider",
      midrange: "Vinyl egress casement",
      premium: "Clad-wood egress casement",
    },
    prices: { budget: 380, midrange: 680, premium: 1100 },
    waste: 0,
    packageCoverage: 1,
    packageLabel: "windows",
  },
}

export const PRICING_ASSUMPTIONS: string[] = [
  "Prices are national retail-style material averages for November 2026, before sales tax, delivery, and the regional multiplier.",
  "Kitchen cabinets are priced per linear foot of box and door only. Installation, fillers, and panels are not itemized.",
  "Countertops assume about 25 inches of depth. An island, when included, adds 18 square feet.",
  "Tile, flooring, shingles, and drywall include a typical waste factor, then round up to full boxes, bundles, or sheets.",
  "Deck framing assumes joists at 16 inches on center, a double beam, and 12-inch sonotube footings. It is not an engineered design.",
  "Roofing assumes a simple gable: ridge along the long side, ice-and-water at the eaves, and waste that grows slightly with steeper pitch.",
  "Paint quantities use coverage of 320, 370, or 400 square feet per gallon depending on tier, at two coats unless you change that.",
  "Basement electrical lines are a device and cable count for planning, not a load calculation or a permit drawing.",
  "Labor is a separate range. It is never added into the material subtotal.",
]

export function getMaterial(id: string): MaterialPrice {
  const material = materials[id]
  if (!material) {
    throw new Error(`Unknown material id "${id}" in data/prices.ts`)
  }
  return material
}
