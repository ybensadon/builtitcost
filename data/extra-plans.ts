import type { Tier } from "@/data/prices"
import type { ProjectPlan } from "@/data/plans"
import type { ProjectType } from "@/lib/types"

function weeks(area: number, bands: [number, string][], extra: string): { label: string; detail: string } {
  const match = bands.find(([max]) => area <= max) ?? bands[bands.length - 1]
  return { label: match[1], detail: extra }
}

function plan(
  permits: [string, string, string][],
  tools: string[],
  steps: [string, string, string][],
  watchouts: string[],
  timeline: ProjectPlan["timeline"],
): ProjectPlan {
  return {
    permits: permits.map(([id, title, detail]) => ({ id, title, detail })),
    tools,
    steps: steps.map(([id, title, detail]) => ({ id, title, detail })),
    watchouts,
    timeline,
  }
}

const day = (area: number, bands: [number, string][], extra: string) => weeks(area, bands, extra)

export const extraPlans: Pick<Record<ProjectType, ProjectPlan>,
  | "fence"
  | "concrete"
  | "patio"
  | "counters"
  | "cabinets"
  | "backsplash"
  | "vanity"
  | "decking"
  | "gutters"
  | "siding"
  | "windows"
  | "driveway"
  | "retaining"
  | "shed"
  | "closet"
  | "laundry"
  | "office"
  | "addition"
> = {
  fence: plan(
    [
      ["fn-p", "Fence rules", "Many cities allow a 6 ft side-yard fence and want a permit, or a shorter limit, once you go higher or into the front yard. Ask before you set the corner posts."],
      ["fn-u", "Utility locate", "Call 811 before you dig. The concrete in this list assumes the holes are clear of gas, electric, and irrigation."],
      ["fn-h", "HOA", "A homeowners association can restrict height, color, and which face of the picket points out. That is not in the material price."],
    ],
    ["Post-hole digger or auger", "Level and string line", "Circular saw", "Drill", "Wheelbarrow", "Tape measure"],
    [
      ["fn1", "Mark the run", "String the line at the height you priced. Measure the real length before you buy pickets, and keep the gate out of a slope if you can."],
      ["fn2", "Set posts", "Dig below the frost line your area actually uses. Brace each post, check plumb, and let the concrete cure before you hang rails."],
      ["fn3", "Rails", "Two rails on a 4 ft picket fence, three on a 6 ft privacy fence. Crown the bow up."],
      ["fn4", "Pickets and the gate", "Start the pickets at the gate so the spacing does not end on a sliver. Hang the gate after the posts on either side are solid."],
    ],
    [
      "A privacy fence catches wind. Posts at 8 ft are a common spacing, not a guarantee on a gusty lot.",
      "Ground-contact lumber is for the posts and the bottom of the pickets, not a reason to bury the rails.",
    ],
    (area) => day(area, [[300, "2–4 days"], [700, "4–7 days"], [9999, "1–2 weeks"]], "Add a day if the auger hits roots or rock. Concrete needs a day to cure before the rails carry the pickets."),
  ),
  concrete: plan(
    [
      ["co-p", "Flatwork permit", "A patio pad on grade is often allowed without a permit. A slab that will carry a structure, or a pier that holds a roof, often is not. Ask the building department."],
      ["co-u", "Utility locate", "Call 811. A 4 inch pad is still an excavation once you add the gravel."],
      ["co-d", "Drainage", "Do not trap water against the house. Slope the forms about 1/8 inch per foot away from the foundation."],
    ],
    ["Tape measure", "Hand tamper or plate compactor", "Wheelbarrow", "Screed board", "Magnesium float", "Edger", "Level"],
    [
      ["co1", "Excavate and gravel", "Strip the sod, place the gravel, and compact it. The concrete line assumes that base is already the thickness in the note."],
      ["co2", "Forms and mesh", "Set the forms to the thickness you priced. Chair the mesh so it sits in the concrete, not under it."],
      ["co3", "Pour", "Bags are realistic for small pads, and the list switches to a ready-mix short load when that costs less, around 2 cubic yards. Have help the same day."],
      ["co4", "Finish and cure", "Screed, float, and edge. Keep the slab damp for several days. Do not set a gazebo on it the next morning."],
    ],
    [
      "A short ready-mix load can cost more in fees than the concrete itself. When the list uses ready-mix, it includes HomeGuide’s $53 per yard short-load adder and on-site mixing fee. Pump, Saturday delivery, and distance past 20 miles are not included.",
      "Pier counts are a layout, not a soil report. A roofed structure needs a local footing depth.",
    ],
    (area) => day(area, [[120, "1–2 days"], [250, "2–3 days"], [9999, "3–5 days"]], "Cure time is extra. Wait several days before you point-load the slab."),
  ),
  patio: plan(
    [
      ["pa-p", "Patio permit", "A paver patio on grade is often exempt. A covered patio or a patio that changes drainage toward a neighbor is a different question."],
      ["pa-d", "Drainage", "Pitch the base away from the house. Polymeric sand does not fix a patio that holds water."],
    ],
    ["Plate compactor", "Screed pipes", "Rubber mallet", "Diamond blade or paver splitter", "Broom", "Tape measure"],
    [
      ["pa1", "Base", "Excavate for the gravel plus the inch of sand plus the paver. Compact the gravel in lifts."],
      ["pa2", "Edge", "Set the restraint before the field creeps. The spikes go into compacted base, not loose sand."],
      ["pa3", "Screed and lay", "Screed the sand and do not walk it. Lay from a corner and keep the lines straight."],
      ["pa4", "Sand the joints", "Sweep polymeric sand in dry weather and compact. Wet it the way the bag says, once."],
    ],
    [
      "Cutting pavers is where the waste factor earns its keep. A border pattern needs more than the field waste.",
      "Do not polymeric-sand a patio that is still damp. It hazes.",
    ],
    (area) => day(area, [[150, "2–3 days"], [300, "3–5 days"], [9999, "1–2 weeks"]], "Rent the compactor for the base and again after the sand. That rental is not in the material subtotal."),
  ),
  counters: plan(
    [
      ["ct-p", "Permit", "Swapping a top in place usually does not need a permit. Moving the sink to an island often pulls a plumbing permit."],
      ["ct-f", "Fabrication", "Quartz in this list includes a standard shop fabrication allowance. Laminate and butcher block are material you can cut on site."],
    ],
    ["Tape measure", "Oscillating tool", "Pry bar", "Caulk gun", "Suction cups for stone", "Circular saw with a fine blade for laminate"],
    [
      ["ct1", "Measure the run", "Confirm the cabinet run and the sink centerline. Stone is templated after the bases are solid, not from this sketch."],
      ["ct2", "Disconnect", "Shut the water off. Pull the sink and the faucet before the old top comes up."],
      ["ct3", "Set the top", "Dry-fit, then seal the wall joint. Butcher block gets oil before the sink goes back."],
      ["ct4", "Reconnect", "Reset the sink and the supplies. Check the trap alignment before you caulk yourself into a leak."],
    ],
    [
      "An island top is the extra 18 sq ft only when that box is checked. It is not a second full run.",
      "Seams in quartz are a shop decision. The square footage does not choose where they fall.",
    ],
    (area) => day(area, [[40, "1 day on site"], [80, "1–2 days on site"], [9999, "2–3 days on site"]], "Quartz lead time is often 1–3 weeks after template. Laminate can be a weekend if the sink stays put."),
  ),
  cabinets: plan(
    [
      ["cb-p", "Permit", "New doors on existing boxes are cosmetic. Refacing is still cosmetic unless you move the layout or the electrical."],
    ],
    ["Screwdriver", "Drill", "Clamps", "Hinge jig", "Sander", "Tape measure"],
    [
      ["cb1", "Count the openings", "Number every door and drawer. The materials list is an average per foot, and your range cabinet will not match that average."],
      ["cb2", "Order the fronts", "Doors and drawer fronts should be one batch so the finish matches."],
      ["cb3", "Hinges", "Drill the new doors with a jig. Soft-close hinges are the mid-range and premium lines."],
      ["cb4", "Reface, if that is the job", "Veneer the frames before the doors go back on. End panels are the plywood line."],
    ],
    [
      "Hinge overlay has to match the old boxes. A full-overlay door on a face-frame cabinet needs the right hinge, not just a pretty door.",
      "Fillers at the wall are in the door-swap list because out-of-plumb walls are normal.",
    ],
    (area) => day(area, [[140, "2–4 days"], [220, "4–6 days"], [9999, "1–2 weeks"]], "Shop lead time for paint-grade doors is often 2–4 weeks. The on-site work is shorter than a full kitchen."),
  ),
  backsplash: plan(
    [
      ["bs-p", "Permit", "A tile backsplash does not usually need a permit. Moving an outlet in that wall does."],
    ],
    ["Notched trowel", "Tile saw or snap cutter", "Spacers", "Grout float", "Sponges", "Level"],
    [
      ["bs1", "Kill the power to the outlets", "Pull the cover plates. Tile goes behind them, and the plates go back on after."],
      ["bs2", "Layout", "Dry-lay a row so you are not left with a sliver at the window. The 18 inch height is a choice you can edit."],
      ["bs3", "Set and grout", "Thinset, then tile, then grout after the thinset has set. Seal the grout if the product asks for it."],
      ["bs4", "Caulk the counter", "The joint at the counter is silicone, not grout. Grout cracks there."],
    ],
    [
      "Outlets and switches eat tile and add cuts. The waste factor covers a normal kitchen, not a tile pattern with a lot of picture framing.",
      "A full-height splash stops about 6 inches below the ceiling so the last row can be cut to the real height.",
    ],
    (area) => day(area, [[30, "1–2 days"], [60, "2–3 days"], [9999, "3–4 days"]], "Add a day if the wall needs repair before the tile. That patch is a drywall estimate, not this one."),
  ),
  vanity: plan(
    [
      ["va-p", "Plumbing", "Replacing a vanity in the same spot is often allowed without a permit. Moving the drain is not the same job."],
    ],
    ["Adjustable wrench", "Basin wrench", "Oscillating tool", "Level", "Caulk gun", "Stud finder"],
    [
      ["va1", "Shut the water off", "Open the faucet and drain the lines. Have a pan ready for the trap."],
      ["va2", "Pull the old vanity", "Score the caulk. Do not yank a top that is still screwed to the wall."],
      ["va3", "Set the new one", "Level the cabinet, then the top, then the faucet. A double means two of each."],
      ["va4", "Test", "Supply lines on, trap tight, then a paper towel under the valves while you run the water."],
    ],
    [
      "The tier changes the typical vanity width. Measure the real alcove before you order a 60 inch cabinet into a 48 inch opening.",
      "A new top with a different faucet spread needs the holes drilled to match. That is a top question, not a caulk question.",
    ],
    () => ({ label: "1 day for a single, 1–2 days for a double", detail: "If the shutoffs will not close, the second supply kit in the list is the stand-in for new stops. A plumber is the real answer if the valve is seized." }),
  ),
  decking: plan(
    [
      ["dk-p", "Deck boards", "Replacing boards on an existing frame usually does not need a permit. New posts, a new ledger, or a guard that is being rebuilt often does."],
      ["dk-l", "Ledger", "If the ledger flashing is open while the boards are up, look at it. The drip-edge line is a reminder, not a structural fix."],
    ],
    ["Pry bar", "Circular saw", "Drill", "Chalk line", "Spacers", "End-cut preservative"],
    [
      ["dk1", "Pull a few boards", "Look at the joists before you buy the field. Rotted joists are a deck rebuild, not a board swap."],
      ["dk2", "Tape the joists", "The tape line is the length of joist you uncover. It keeps the next set of boards from wicking water into the old wood."],
      ["dk3", "Lay the field", "Start square. Composite wants the gapping the manufacturer prints, not the gap you used on the old pine."],
      ["dk4", "Cut ends and seal", "Seal every fresh cut on wood. Picture-frame borders add waste; edit the board quantity if you add one."],
    ],
    [
      "Hidden clips need grooved boards. The composite line assumes that. Face-screwed pressure-treated does not.",
      "This list does not include joists, beams, posts, or railing.",
    ],
    (area) => day(area, [[150, "1–2 days"], [280, "2–4 days"], [9999, "4–6 days"]], "A helper matters once the boards are long. Disposal of the old boards is not in the material total."),
  ),
  gutters: plan(
    [
      ["gu-p", "Gutters", "Replacing gutters is rarely a building-permit job. Tying the downspouts into a storm drain can be."],
      ["gu-r", "Roof edge", "Work from the roof or a stable ladder. The eave height in the estimate is for the downspout length."],
    ],
    ["Ladder", "Tin snips", "Drill", "Pop rivet tool or screws", "Chalk line", "Hacksaw"],
    [
      ["gu1", "Pull the old run", "See what the fascia looks like. Soft fascia will not hold a hanger every 2 ft."],
      ["gu2", "Slope", "A slight fall toward each outlet. The material count does not invent the slope; you set it with the hangers."],
      ["gu3", "Outlets and elbows", "One downspout about every 35 ft, three elbows each, so the drop can leave the wall."],
      ["gu4", "Water test", "Run a hose at the high end. Water that stands in the gutter means a hanger is proud."],
    ],
    [
      "Length is one eave, and the materials list doubles it. A hip roof has more gutter than this simple gable.",
      "Seamless gutter is often formed on the truck. The aluminum line is a material price, not a mobile-shop quote.",
    ],
    (area) => day(area, [[80, "1 day"], [140, "1–2 days"], [9999, "2 days"]], "Two people and solid ladders. Fascia repair is extra and is not in this list."),
  ),
  siding: plan(
    [
      ["sd-p", "Siding permit", "Re-siding is often a permit, because it is the weather barrier. Ask. Some cities want the housewrap inspected before the siding covers it."],
      ["sd-w", "Windows", "Flashing at windows is the part that leaks later. This list has trim, not a full window-flashing kit."],
    ],
    ["Scaffold or pump jacks", "Level", "Tin snips or a fiber-cement shear", "Chalk line", "Circular saw", "Housewrap tape"],
    [
      ["sd1", "Strip and look", "If the sheathing is soft, stop. New siding over rot is a short-lived paint job."],
      ["sd2", "Housewrap", "Lap it the way the roll says. Tape the seams. The roll count rounds up."],
      ["sd3", "Starter and corners", "Starter has to be level or every course above it will show the error."],
      ["sd4", "Courses", "Work from the bottom. Cut around openings and leave the trim line for the J-channel or the fiber-cement trim."],
    ],
    [
      "The opening deduction is a planning allowance, about one door and a window every so many feet of wall. A window schedule will change it.",
      "Fiber cement is dusty to cut. The price does not include the saw or the mask.",
    ],
    (area) => day(area, [[800, "1–2 weeks"], [1400, "2–3 weeks"], [9999, "3–4 weeks"]], "A one-story rectangle is the fast case. Gables and a second story add ladder time the square footage only hints at."),
  ),
  windows: plan(
    [
      ["wi-p", "Window permit", "A like-for-like window swap is sometimes exempt and sometimes not, especially if the size changes. Egress in a bedroom is the question to ask."],
      ["wi-e", "Egress", "Do not replace a bedroom window with a smaller unit. The count in this list does not know which room it is."],
    ],
    ["Pry bar", "Level", "Shims", "Low-expansion foam", "Caulk gun", "Oscillating tool"],
    [
      ["wi1", "Measure the rough opening", "The unit count comes from wall length. Order from the rough opening, not from the old sash size."],
      ["wi2", "Pull the sash", "Leave the opening weather-tight the same day. Do not open more units than you can close."],
      ["wi3", "Set and shim", "Level, plumb, and square. Foam is the low-expansion can in the list, not gap-and-crack foam that bows the frame."],
      ["wi4", "Cap the opening", "Drip cap is in the list. Interior casing and shims are not, because the price file has no cited price for them."],
    ],
    [
      "Patio doors are the slider variant. Do not read a double-hung count as a door count.",
      "Lead paint on old stops is a real issue in pre-1978 houses. This list does not include abatement.",
    ],
    (area, tier: Tier) => day(area, [[40, "1–2 days"], [80, "2–4 days"], [9999, "4–6 days"]], tier === "premium" ? "Clad-wood units often have a longer lead time than vinyl." : "Vinyl inserts can be a unit a morning once the openings are known."),
  ),
  driveway: plan(
    [
      ["dr-p", "Driveway", "Replacing a driveway in the same footprint is often allowed. Widening into a setback or a sidewalk often is not."],
      ["dr-a", "Apron", "The city usually owns the apron at the street. Do not form into the street without asking."],
    ],
    ["Plate compactor", "Forms", "Wheelbarrow", "Screed", "Float", "Edger"],
    [
      ["dr1", "Demo and base", "Break out the old surface. The gravel line is a new base, which you need if the old one is mud."],
      ["dr2", "Forms and slope", "Pitch away from the garage. A birdbath in the middle is a forming error."],
      ["dr3", "Place the surface", "Concrete gets mesh and a joint at the garage. Asphalt is a machine job once the tonnage is real."],
      ["dr4", "Cure or roll", "Keep cars off a new concrete drive for several days. Asphalt can look ready before it is."],
    ],
    [
      "Asphalt tonnage assumes about 2 inches. A failing base needs more gravel than this list, not more asphalt on top of mud.",
      "Concrete under 2 cubic yards is bagged. A real driveway is a truck.",
    ],
    (area) => day(area, [[300, "2–3 days"], [600, "3–5 days"], [9999, "about a week"]], "Cure time for concrete is longer than the pour. The labor range is the install, not the week you wait."),
  ),
  retaining: plan(
    [
      ["rw-p", "Wall height", "Many cities want a permit and an engineer once a retaining wall passes about 4 ft, measured from the bottom of the footing. This materials list is a garden wall."],
      ["rw-d", "Drainage", "The pipe and the gravel are the difference between a wall and a dam. Do not skip them to save a line."],
    ],
    ["Shovel", "Level", "Hand tamper", "Rubber mallet", "Diamond blade", "String line"],
    [
      ["rw1", "Base", "A level, compacted gravel base. The first course is buried a little. The height in the estimate is the exposed face plus that set."],
      ["rw2", "Courses", "Stagger the joints. Step the wall if the grade rises, instead of letting one end float."],
      ["rw3", "Drain", "Pipe at the heel, gravel behind, fabric so the soil does not fill the gravel."],
      ["rw4", "Cap", "Glue the cap. A cap that is only set in place walks off."],
    ],
    [
      "This is not a design for a wall holding a driveway or a house. Tall walls need engineering the block count cannot replace.",
      "Curves and steps add cuts. The waste factor is for a straight run.",
    ],
    (area) => day(area, [[80, "2–3 days"], [160, "3–5 days"], [9999, "1–2 weeks"]], "The area here is the face of the wall. A buried course takes extra block beyond a pure height times length if you edit the grade."),
  ),
  shed: plan(
    [
      ["sh-p", "Shed permit", "Many cities allow a small shed without a permit under a size limit, and want one above it. The limit is local. A shed on a permanent foundation is more likely to be reviewed."],
      ["sh-z", "Setbacks", "Do not put the skids on the property line. The sketch does not know your setback."],
    ],
    ["Circular saw", "Drill", "Level", "Framing square", "Hammer or nailer", "Chalk line"],
    [
      ["sh1", "Skids and floor", "Level the skids. The floor joists and the plywood assume the ground under them is already prepared. The concrete pad is a separate project."],
      ["sh2", "Walls", "Frame walls on the floor and stand them. The stud count includes corners and the door."],
      ["sh3", "Roof", "A simple gable. Shingles in this list cover a little more than the floor for the overhangs."],
      ["sh4", "Siding and door", "T1-11 and one prehung door. Paint or stain is not a full finish schedule."],
    ],
    [
      "Skids on bare dirt sink. Gravel under them is wise and is not the slab estimate.",
      "A loft or a window is an edit. The default list is a single room with a door.",
    ],
    (area) => day(area, [[100, "2–4 days"], [160, "4–6 days"], [9999, "1–2 weeks"]], "Two people can stand the walls. Roofing on a ladder is the slow part."),
  ),
  closet: plan(
    [
      ["cl-p", "Closet", "A closet system does not need a permit. Moving the closet wall does, and that is a drywall project."],
    ],
    ["Stud finder", "Level", "Drill", "Hacksaw", "Tape measure", "Paint supplies"],
    [
      ["cl1", "Find the studs", "Rods and shelves fail when they are only in drywall. The bracket count assumes studs about every 16 inches, with extra at the ends."],
      ["cl2", "Paint first", "Paint the closet before the system goes up if you can. The paint line is there so the walls are not an afterthought."],
      ["cl3", "Hang the shelf and rod", "A reach-in gets two shelves. A walk-in, or a closet 6 ft deep, gets three and a second rod."],
      ["cl4", "Drawers", "A walk-in gets a three-drawer stack. A reach-in gets one. Edit the count if you want open shelves only."],
    ],
    [
      "A wire system and a lumber system do not share brackets. The tier changes the shelf, not the wall.",
      "Measure the hanging length you actually need. The rod follows the closet length, not the clothes you own.",
    ],
    (area) => day(area, [[40, "1 day"], [80, "1–2 days"], [9999, "2–3 days"]], "Paint dry time is the long part. The system itself is usually a day."),
  ),
  laundry: plan(
    [
      ["la-p", "Plumbing", "A sink in the same rough-in is simpler than a new drain. A washer valve that is being moved can need a permit."],
      ["la-e", "Electrical", "A new dryer circuit is not in this material list."],
    ],
    ["Basin wrench", "Level", "Drill", "Hole saw", "Caulk gun", "Flooring kit"],
    [
      ["la1", "Floor first or last", "Floating floor usually goes in before the base cabinets if the cabinets will sit on it. Decide that before you order the cabinet length."],
      ["la2", "Sink base", "The cabinet run is short, sized from the room length. Confirm the washer doors still open."],
      ["la3", "Set the sink", "Faucet and supplies. The second supply kit is for the washer valves if you are replacing them."],
      ["la4", "Paint and base", "Paint, then baseboard. The appliances are not priced here."],
    ],
    [
      "Washer pans and drain pans are a good edit if the room is above a finished space. They are not in the default list.",
      "A tile floor swaps in for the vinyl. The thinset and grout show up when you change that line.",
    ],
    (area) => day(area, [[60, "2–4 days"], [100, "4–6 days"], [9999, "about a week"]], "The long pole is often the sink cabinet, not the paint."),
  ),
  office: plan(
    [
      ["of-p", "Office", "Paint, floor, and a desktop do not need a permit. A new circuit for a heater does."],
    ],
    ["Flooring kit", "Paint supplies", "Stud finder", "Level", "Drill", "Circular saw"],
    [
      ["of1", "Empty and paint", "Paint before the floor if you are messy, or after if you can protect the floor. The list has both."],
      ["of2", "Floor", "Acclimate the floor. Underlayment is its own line."],
      ["of3", "Desktop", "Find studs. The butcher-block line is about 25 inches deep along the length of the room."],
      ["of4", "Baseboard", "After the floor, before you load the desk."],
    ],
    [
      "The desktop is a material line, not a desk you buy at an office store. Brackets are separate.",
      "Closet work in the same room is the closet estimate, not extra shelves invented here.",
    ],
    (area) => day(area, [[120, "2–4 days"], [200, "4–6 days"], [9999, "about a week"]], "Floor acclimation can add a day before you start. Paint dry time sits in the middle."),
  ),
  addition: plan(
    [
      ["ad-p", "Building permit", "A room addition needs a permit. The drawings, the foundation design, and the inspections are not in this material list."],
      ["ad-f", "Foundation", "This materials list starts at the walls. Piers or a slab are the concrete estimate, and they need a local design."],
      ["ad-e", "Energy and egress", "Window area, insulation, and a bedroom egress window are code questions. The window count here is a spacing rule, not a compliance check."],
    ],
    ["Circular saw", "Level", "Framing nailer", "Housewrap tape", "Scaffold", "Chalk line"],
    [
      ["ad1", "Foundation first", "Do not order the wall package against a sketch until the foundation elevation is real."],
      ["ad2", "Frame and sheath", "Plates, studs, openings, sheathing, then housewrap. The stud count includes corners and rough openings."],
      ["ad3", "Roof and skin", "A simple gable a bit larger than the floor, then siding. A cut-up roof needs more waste than this."],
      ["ad4", "Inside", "Insulation, drywall, and a floor. Mechanical and electrical rough-in is not itemized."],
    ],
    [
      "This is a quantity list for a rectangle, not a structural plan. Headers, hold-downs, and the foundation are where a local design changes the order.",
      "Labor for an addition is a wide band because the inspections and the trades dominate the calendar.",
    ],
    (area, tier: Tier) =>
      day(
        area,
        [[160, "4–8 weeks on site"], [280, "6–10 weeks on site"], [9999, "8–14 weeks on site"]],
        tier === "premium"
          ? "Permit review and inspections often add weeks before the first stud. Premium windows add lead time on top of that."
          : "Permit review often adds weeks before anyone frames. The on-site range assumes the foundation is already in.",
      ),
  ),
}
