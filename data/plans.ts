import type { Tier } from "@/data/prices"
import type { ProjectType } from "@/lib/types"
import { extraPlans } from "@/data/extra-plans"

export interface PlanItem {
  id: string
  title: string
  detail: string
}

export interface ProjectPlan {
  permits: PlanItem[]
  tools: string[]
  steps: PlanItem[]
  watchouts: string[]
  timeline: (area: number, tier: Tier) => { label: string; detail: string }
}

function weeks(area: number, bands: [number, string][], extra: string): { label: string; detail: string } {
  const match = bands.find(([max]) => area <= max) ?? bands[bands.length - 1]
  return { label: match[1], detail: extra }
}

export const plans: Record<ProjectType, ProjectPlan> = {
  kitchen: {
    permits: [
      { id: "k-permit-build", title: "Building permit", detail: "Ask the building department if cabinet, layout, or wall changes need a permit. A cosmetic swap often does not; moving walls does." },
      { id: "k-permit-elec", title: "Electrical", detail: "New circuits for a microwave, dishwasher, or small-appliance layout are usually a licensed-electrician item, not a material allowance." },
      { id: "k-permit-plumb", title: "Plumbing", detail: "A sink that stays on the same wall is simpler than moving the drain. Confirm before you order an island sink." },
    ],
    tools: ["Tape measure and laser", "Stud finder", "Level", "Oscillating tool", "Drill and driver", "Hole saw", "Pry bar", "Shop vacuum"],
    steps: [
      { id: "k1", title: "Measure twice", detail: "Confirm the sketch, ceiling height, and the real cabinet run. Note windows, doors, and the range location." },
      { id: "k2", title: "Order long-lead items", detail: "Cabinets and stone counters set the schedule. Semi-custom is often a few weeks; custom can be a couple of months." },
      { id: "k3", title: "Protect and demo finishes", detail: "Shut off water. Remove the sink, counters, and old floor only after the new materials have a delivery date." },
      { id: "k4", title: "Rough repairs", detail: "Patch drywall and level the floor before the new cabinets are scribed to it." },
      { id: "k5", title: "Set cabinets", detail: "Base cabinets, then the counter template, then wall cabinets if the shop wants them after the top." },
      { id: "k6", title: "Counters, tile, and floor", detail: "Backsplash usually follows the counter. Flooring often goes in after the bases so you are not trapped under the toe kick, unless you chose to run it under." },
      { id: "k7", title: "Paint and fixtures", detail: "Paint before the backsplash if the wall color is new. Set the sink and faucet last." },
    ],
    watchouts: [
      "Dishwashers and ranges need real clearances. A linear-foot cabinet allowance does not know your appliance widths.",
      "Stone seams and sink cutouts are decided at template, after the bases are in.",
    ],
    timeline: (area, tier) =>
      weeks(
        area,
        [
          [120, "3–6 weeks on site"],
          [200, "5–8 weeks on site"],
          [9999, "7–12 weeks on site"],
        ],
        tier === "premium"
          ? "Custom cabinets often need 8–14 weeks before anyone starts. Permit review, where required, can add 2–6 weeks in front of that."
          : "Stock cabinets can arrive in 1–3 weeks. Semi-custom is often 3–6. Permit review, where required, can add 2–6 weeks before work.",
      ),
  },
  bathroom: {
    permits: [
      { id: "b-permit", title: "Building and plumbing", detail: "Replacing a toilet in the same spot is different from moving a shower. Ask before you open the wet wall." },
      { id: "b-fan", title: "Ventilation", detail: "Many departments want the fan ducted outside, not into the attic. The fan in this list is the unit only." },
    ],
    tools: ["Tape measure", "Level", "Notched trowel", "Tile cutter or wet saw", "Mixing paddle", "Hole saw", "Adjustable wrench", "Moisture meter"],
    steps: [
      { id: "b1", title: "Confirm the fixture layout", detail: "Tub, shower, and toilet locations drive the tile quantity. Change the fixture set in the estimate if you switch." },
      { id: "b2", title: "Order tile and the vanity", detail: "Tile dye lots matter. Buy the waste allowance in one batch." },
      { id: "b3", title: "Demo to the studs in the wet area", detail: "Stop when you can see sound framing. Do not guess at what is behind a soft wall." },
      { id: "b4", title: "Backer and membrane", detail: "Cement board, then the waterproofing, then a flood test if you are building a shower pan." },
      { id: "b5", title: "Tile, then fixtures", detail: "Wall tile, floor tile, grout, then the toilet, vanity, and glass." },
      { id: "b6", title: "Paint the dry walls", detail: "Paint what is not tiled, then hang the mirror and accessories." },
    ],
    watchouts: [
      "A membrane is not optional in a shower just because the tile is pretty.",
      "Glass is measured after the tile is up. The enclosure price here is a placeholder unit, not a field measure.",
    ],
    timeline: (area, tier) =>
      weeks(
        area,
        [
          [50, "1–2 weeks on site"],
          [90, "2–3 weeks on site"],
          [9999, "3–5 weeks on site"],
        ],
        tier === "premium"
          ? "Custom glass and a stone top can add 2–4 weeks of lead time."
          : "Common vanities and tile are often in stock or a week out. Permit questions are worth a call before demo.",
      ),
  },
  flooring: {
    permits: [
      { id: "f-permit", title: "Usually none", detail: "A finish floor in an existing room rarely needs a permit. Confirm if you are also changing structure or a stair." },
    ],
    tools: ["Tape measure", "Spacers", "Tapping block", "Pull bar", "Miter saw", "Underlayment knife", "Knee pads", "Moisture meter"],
    steps: [
      { id: "f1", title: "Acclimate", detail: "Read the box. Many wood and laminate products want to sit in the room before install." },
      { id: "f2", title: "Flatten the subfloor", detail: "No underlayment forgives a hump. Fix that before you count the last box as enough." },
      { id: "f3", title: "Underlayment or mortar", detail: "Floating floors get underlayment. Tile gets a flat substrate and thinset." },
      { id: "f4", title: "Lay the field", detail: "Keep the waste allowance. Rips along the last row are where people run short." },
      { id: "f5", title: "Transitions and base", detail: "Set reducers where the height changes, then baseboard and shoe." },
    ],
    watchouts: [
      "Tile waste goes up with a diagonal layout or a lot of niches. The default is a straight layout.",
      "Do not install wood over a wet slab without the product's vapor rules.",
    ],
    timeline: (area) =>
      weeks(
        area,
        [
          [200, "1–2 days"],
          [500, "2–4 days"],
          [9999, "4–8 days"],
        ],
        "A tile floor with mortar and grout cure time is slower than a click-together floor of the same size.",
      ),
  },
  painting: {
    permits: [
      { id: "p-permit", title: "Usually none", detail: "Interior painting rarely needs a permit. Lead rules are a separate question in pre-1978 housing." },
    ],
    tools: ["Extension pole", "Angled brush", "Roller frames", "Trays or a bucket", "Spackle knife", "Caulk gun", "Sanding sponge", "Drop cloths"],
    steps: [
      { id: "p1", title: "Repair first", detail: "Fill holes and caulk the trim. Paint will not hide a crack you can feel." },
      { id: "p2", title: "Prime the stains", detail: "Water stains and fresh drywall need primer, which is why it is a separate line." },
      { id: "p3", title: "Cut and roll", detail: "Ceilings, then walls, then trim. Respect the coat count you priced." },
      { id: "p4", title: "Second coat", detail: "The gallon count assumes the coats in the form. One coat will leave the room short of the look and long on leftover paint." },
    ],
    watchouts: [
      "Dark colors over light walls can need an extra coat the coverage number does not assume.",
      "Pre-1978 paint may contain lead. Do not sand it as a weekend experiment.",
    ],
    timeline: (area) =>
      weeks(
        area,
        [
          [200, "2–3 days"],
          [600, "3–5 days"],
          [9999, "1–2 weeks"],
        ],
        "Dry time between coats matters more than the rolling itself. Add a day if you are also painting all the trim.",
      ),
  },
  drywall: {
    permits: [
      { id: "d-permit", title: "Depends on the work behind it", detail: "Hanging board in an existing room often does not need a permit. New partitions, electrical, and a basement finish might." },
    ],
    tools: ["Screw gun", "T-square", "Utility knife", "Rasp", "Mud pan", "6, 10, and 12 inch knives", "Pole sander", "Stilts or a bench"],
    steps: [
      { id: "d1", title: "Hang ceilings first", detail: "Then walls. The sheet count already includes the ceiling if you left that on." },
      { id: "d2", title: "Screws", detail: "The pound estimate is a planning number. Do not sink the screw through the paper." },
      { id: "d3", title: "Tape and mud", detail: "Three coats is normal, with dry time between them. The bucket count assumes that, not a single swipe." },
      { id: "d4", title: "Sand and prime", detail: "PVA primer is in the list because raw joint compound flashes through paint." },
    ],
    watchouts: [
      "Moisture-prone rooms want the right board. The premium tier prices 5/8 inch board, not cement board.",
      "Corner count assumes a simple rectangle per room. A bay window needs more bead.",
    ],
    timeline: (area) =>
      weeks(
        area,
        [
          [250, "3–5 days"],
          [700, "1–2 weeks"],
          [9999, "2–3 weeks"],
        ],
        "Most of the calendar is drying between coats of compound, not hanging the sheets.",
      ),
  },
  deck: {
    permits: [
      { id: "deck-permit", title: "Deck permit", detail: "Most cities permit a new deck, especially if it is attached or more than a step off the ground. Bring this installed plan to the permit desk; do not treat it as the drawing." },
      { id: "deck-hoa", title: "HOA or historic review", detail: "Height, color, and railing style are common review items and can outlast the lumber order." },
    ],
    tools: ["Tape measure", "String line", "Post-hole digger or auger", "Circular saw", "Speed square", "Level", "Impact driver", "Clamps"],
    steps: [
      { id: "deck1", title: "Call for locates", detail: "Utility locates before any footing. The bag count is useless if you cannot dig." },
      { id: "deck2", title: "Footings and posts", detail: "The sonotube volume is a rule of thumb. Frost depth is local and may be deeper than the 2.5–4 ft assumed here." },
      { id: "deck3", title: "Beam, ledger, and joists", detail: "Ledger flashing keeps the house dry. The material list does not include the flashing coil; add it if you are attaching to the house." },
      { id: "deck4", title: "Decking", detail: "Follow the board's gapping rules. The 10% waste is for cuts, not for a herringbone layout." },
      { id: "deck5", title: "Railing", detail: "Guard height and baluster spacing are code items. The 5 inch spacing here is a count, not a code citation." },
    ],
    watchouts: [
      "This is not an engineered joist or beam span. Long spans and hot tubs need a designer.",
      "Composite boards often require their own hidden fasteners. The screw box is a stand-in.",
    ],
    timeline: (area) =>
      weeks(
        area,
        [
          [150, "3–5 days on site"],
          [280, "1–2 weeks on site"],
          [9999, "2–3 weeks on site"],
        ],
        "Concrete cure and permit review sit outside the build days. A simple permit can take a couple of weeks.",
      ),
  },
  roofing: {
    permits: [
      { id: "roof-permit", title: "Roofing permit", detail: "Many cities want a permit for a tear-off. Ask about underlayment and ice-barrier rules for your climate. This list is a simple gable, not their detail sheet." },
    ],
    tools: ["Harness and anchor", "Roofing shovel", "Coil nailer", "Utility knife", "Chalk line", "Tin snips", "Magnetic nail sweep"],
    steps: [
      { id: "r1", title: "Measure the footprint and pitch", detail: "The pitch factor is doing real work. A 6/12 and a 10/12 are not the same roof." },
      { id: "r2", title: "Tear off, if that is the plan", detail: "Disposal is labor and fees, not a shingle line. Do not cover a tired roof just to skip the dumpster." },
      { id: "r3", title: "Dry-in", detail: "Ice-and-water at the eaves, then underlayment, drip edge, and flashings." },
      { id: "r4", title: "Shingles, ridge, and vent", detail: "Starter, field, then ridge cap over the ridge vent." },
      { id: "r5", title: "Walk the site", detail: "Nails in the grass are part of the job. The nail-box count does not include the magnet." },
    ],
    watchouts: [
      "Valleys, dormers, and hips need more waste than this gable assumption.",
      "Decking replacement is not in the list. If the plywood is soft, the job changes.",
    ],
    timeline: (area) =>
      weeks(
        area,
        [
          [1200, "1–2 days on site"],
          [2200, "2–3 days on site"],
          [9999, "3–5 days on site"],
        ],
        "Weather decides the week more than the bundle count. A permit, where required, can add one to three weeks before anyone is on the roof.",
      ),
  },
  basement: {
    permits: [
      { id: "base-permit", title: "Finish permit", detail: "Finished basements are commonly permitted: egress, smoke alarms, ceiling height, and insulation all come up." },
      { id: "base-egress", title: "Egress", detail: "A bedroom down there usually needs a legal egress window. The optional line in the estimate is the window unit, not the well or the header." },
      { id: "base-elec", title: "Electrical permit", detail: "The device and cable counts are a planning list. The circuit design is an electrician's, or yours if you are qualified and the city allows it." },
    ],
    tools: ["Tape measure", "Framing nailer or screws", "Level", "Drywall tools", "Fish tape", "Miter saw", "Moisture meter", "Shop vacuum"],
    steps: [
      { id: "bs1", title: "Fix water first", detail: "Do not frame a damp wall. A finish over a leak is a demolition in waiting." },
      { id: "bs2", title: "Layout and framing", detail: "Studs at 16 inches, plates, and a straight line. The count includes corner extras." },
      { id: "bs3", title: "Mechanical and electrical rough", detail: "This is the moment for cable, boxes, and any duct changes, before the board goes up." },
      { id: "bs4", title: "Insulation and drywall", detail: "Batts, then the sheet, tape, and mud sequence from the drywall lines." },
      { id: "bs5", title: "Floor, paint, and trim", detail: "Flooring after the muddy phase. Then paint, baseboard, and the door." },
    ],
    watchouts: [
      "Ceiling height and duct chases eat area the rectangle does not show. Sketch the real rooms if the basement is broken up.",
      "Insulation type is a climate and code question. The bag coverage changes with the tier and is labeled in the line note.",
    ],
    timeline: (area, tier) =>
      weeks(
        area,
        [
          [350, "2–4 weeks on site"],
          [700, "4–7 weeks on site"],
          [9999, "6–10 weeks on site"],
        ],
        tier === "premium"
          ? "Inspections between rough-in and drywall add calendar days a material list cannot compress."
          : "Inspections, if the city requires them, usually sit between framing, rough-in, and the finished board.",
      ),
  },
  ...extraPlans,
}

export function planFor(type: ProjectType): ProjectPlan {
  return plans[type]
}
