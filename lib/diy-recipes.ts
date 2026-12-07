import type { EstimateInput, Measured, ProjectType } from "@/lib/types"
import type { Tier } from "@/data/prices"
import { planConcretePour } from "@/lib/concrete-order"
import {
  asphaltTons,
  backsplashSquareFeet,
  cabinetRunFt,
  concreteBags,
  counterSquareFeet,
  cubicYards,
  fenceHeightFt,
  gutterLinearFeet,
  pierCount,
  primaryPerimeter,
  retainingHeightFt,
  roundHalf,
  sidingOpeningAllowance,
  sidingTakeoff,
  slabInches,
  variantOf,
  windowUnits,
} from "@/lib/job-metrics"

export interface RecipeLine {
  id: string
  category: string
  materialId: string
  net: number
  waste?: number
  note: string
  swaps?: string[]
  /** Prices this line from another tier's item. The vanity size rows use it. */
  tier?: Tier
}

function line(
  id: string,
  category: string,
  materialId: string,
  net: number,
  note: string,
  swaps?: string[],
  waste?: number,
  tier?: Tier,
): RecipeLine {
  return { id, category, materialId, net, note, swaps, waste, tier }
}

/**
 * The concrete lines for a pour of `yards`: the cheaper of 80 lb bags or a
 * ready-mix short load, with the HomeGuide adder and mixing fee on their own
 * lines. See lib/concrete-order.ts.
 */
function pourLines(input: EstimateInput, yards: number, area: number, inches: number, bagOnly: string): RecipeLine[] {
  const plan = planConcretePour(yards, input.tier)
  const pour = `${round1(area)} sq ft at ${inches} inches is ${round1(yards)} cubic yards.`
  if (plan.method === "bags") {
    return [
      line(
        "mix",
        "Concrete",
        "concrete-bag",
        concreteBags(yards),
        `80 lb bags. ${pour} An 80 lb bag yields about 0.6 cubic feet. ${bagOnly}`,
      ),
    ]
  }
  const lines: RecipeLine[] = [
    line(
      "mix",
      "Concrete",
      "ready-mix",
      plan.orderYards,
      plan.fullTruck
        ? `Ready-mix delivery. ${pour} With 8% waste that is close to a full truck, so a full 10 cubic yard truck is priced because it costs less than a short load this size.`
        : `Ready-mix delivery. ${pour} The order is ${round1(plan.orderYards)} cubic yards with 8% waste, rounded up to a quarter yard. It is cheaper than bagging this pour.`,
      undefined,
      0,
    ),
  ]
  if (plan.shortLoad) {
    lines.push(
      line("short-load", "Concrete", "short-load-adder", plan.orderYards, "HomeGuide adds $53 per cubic yard to a delivery under a full 10 yard truck.", undefined, 0),
    )
  }
  if (plan.mixFeeId) {
    lines.push(line("mix-fee", "Concrete", plan.mixFeeId, 1, "HomeGuide's on-site mixing fee for a short load, which falls as the order grows.", undefined, 0))
  }
  return lines
}

const DIY: ProjectType[] = [
  "fence",
  "concrete",
  "patio",
  "counters",
  "cabinets",
  "backsplash",
  "vanity",
  "decking",
  "gutters",
  "siding",
  "windows",
  "driveway",
  "retaining",
  "shed",
  "closet",
  "laundry",
  "office",
  "addition",
]

export function isDiyType(type: ProjectType): boolean {
  return DIY.includes(type)
}

export function diyRecipe(input: EstimateInput, measured: Measured): RecipeLine[] {
  switch (input.projectType) {
    case "fence":
      return fenceRecipe(input)
    case "concrete":
      return concreteRecipe(input, measured)
    case "patio":
      return patioRecipe(input, measured)
    case "counters":
      return counterRecipe(input, measured)
    case "cabinets":
      return cabinetRecipe(input, measured)
    case "backsplash":
      return backsplashRecipe(input, measured)
    case "vanity":
      return vanityRecipe(input)
    case "decking":
      return deckingRecipe(input, measured)
    case "gutters":
      return gutterRecipe(input)
    case "siding":
      return sidingRecipe(input, measured)
    case "windows":
      return windowRecipe(input)
    case "driveway":
      return drivewayRecipe(input, measured)
    case "retaining":
      return retainingRecipe(input)
    case "shed":
      return shedRecipe(input, measured)
    case "closet":
      return closetRecipe(input, measured)
    case "laundry":
      return laundryRecipe(input, measured)
    case "office":
      return officeRecipe(input, measured)
    case "addition":
      return additionRecipe(input, measured)
    default:
      return []
  }
}

export function drywallPatchRecipe(input: EstimateInput, measured: Measured): RecipeLine[] {
  const length = Math.max(input.lengthFt, measured.primary.length)
  const width = Math.max(input.widthFt, measured.primary.width)
  const height = Math.max(input.heightFt, 8)
  const wall = Math.max(length, width) * height
  const ceiling = input.includeCeiling ? measured.floorArea : 0
  const board = wall + ceiling
  const sheets = board / 32
  return [
    line(
      "patch-sheets",
      "Board",
      "drywall-sheet",
      sheets,
      `${Math.round(wall)} sq ft on the long wall${ceiling ? ` plus ${Math.round(ceiling)} sq ft of ceiling` : ""}. A 4×8 sheet covers 32 sq ft.`,
    ),
    line("patch-screws", "Finish", "drywall-screws", Math.max(1, board / 250), "About 1 lb of screws per 250 sq ft of new board."),
    line("patch-mud", "Finish", "joint-compound", Math.max(1, board / 80), "A patch uses more mud per foot than a full hang because the joints are short. One bucket covers about 80 sq ft here."),
    line("patch-tape", "Finish", "drywall-tape", Math.max(1, board / 200), "Paper or mesh tape on the new joints."),
    line("patch-bead", "Finish", "corner-bead", 2, "Two sticks for the corners the patch meets. Skip them if the repair is only in the field of the wall."),
    line("patch-primer", "Finish", "primer", Math.max(1, board / 300), "PVA or drywall primer on the new face before paint."),
    line("patch-paint", "Paint", "interior-paint", Math.max(1, (board * Math.max(1, input.coats || 2)) / 350), "Finish paint so the patch is not left as raw board."),
  ]
}

function fenceRecipe(input: EstimateInput): RecipeLine[] {
  const run = Math.max(0, input.lengthFt)
  const height = fenceHeightFt(input)
  const variant = variantOf(input)
  const cedar = variant.includes("cedar")
  const privacy = variant.includes("privacy") || height >= 5.5
  const bays = Math.max(1, Math.ceil(run / 8))
  const posts = bays + 1
  const railsPerBay = privacy ? 3 : 2
  const picketFace = privacy ? 5.5 : 5.5
  const gap = privacy ? 0 : 2
  const pickets = Math.ceil((run * 12) / (picketFace + gap))
  const gates = run >= 150 ? 2 : 1
  const bags = posts * (privacy ? 2 : 1)
  const tall = height >= 5.5
  const picketId = cedar
    ? tall
      ? "fence-picket-cedar-6"
      : "fence-picket-cedar-4"
    : tall
      ? "fence-picket-pt-6"
      : "fence-picket-pt-4"
  const picketSwap = cedar
    ? tall
      ? ["fence-picket-pt-6"]
      : ["fence-picket-pt-4"]
    : tall
      ? ["fence-picket-cedar-6"]
      : ["fence-picket-cedar-4"]
  return [
    line(
      "pickets",
      "Fence boards",
      picketId,
      pickets,
      privacy
        ? `${Math.round(run)} ft of privacy fence with pickets butted at 5.5 inches, ${height} ft tall.`
        : `${Math.round(run)} ft of picket fence. A 5.5 in board plus a 2 in gap is about one picket every 7.5 inches.`,
      picketSwap,
    ),
    line(
      "rails",
      "Rails",
      cedar ? "fence-rail-cedar" : "fence-rail-pt",
      railsPerBay * bays,
      `${bays} bays at 8 ft, ${railsPerBay} rails each. An 8 ft 2×4 covers one bay.`,
      cedar ? ["fence-rail-pt"] : ["fence-rail-cedar"],
    ),
    line(
      "posts",
      "Posts",
      cedar ? "fence-post-cedar" : "fence-post-pt",
      posts,
      `A post every 8 ft, plus the end post. ${posts} posts on a ${Math.round(run)} ft run.`,
      cedar ? ["fence-post-pt"] : ["fence-post-cedar"],
    ),
    line(
      "post-concrete",
      "Posts",
      "concrete-bag",
      bags,
      privacy
        ? "Two 80 lb bags per post hole for a 6 ft fence. A bag yields about 0.6 cubic feet."
        : "One 80 lb bag per post hole for a 4 ft picket fence.",
    ),
    line("gate", "Gate", "fence-gate", gates, run >= 150 ? "Two walk gates on a long run." : "One 4 ft walk gate with hinges and a latch."),
    line("screws", "Hardware", "fence-screws", Math.max(1, Math.ceil(run / 40)), "About one pound of exterior screws per 40 ft of fence."),
    line("caps", "Posts", "post-cap", posts, "One cap per post so the end grain does not sit open."),
  ]
}

function concreteRecipe(input: EstimateInput, measured: Measured): RecipeLine[] {
  if (variantOf(input) === "piers") return pierRecipe(input)
  const area = measured.floorArea
  const inches = slabInches(input)
  const yards = cubicYards(area, inches)
  const perimeter = measured.primary.perimeter || primaryPerimeter(input.lengthFt, input.widthFt)
  const gravelYards = cubicYards(area, 4)
  const lines: RecipeLine[] = pourLines(input, yards, area, inches, "A small pad is cheaper in bags than in a short ready-mix load.")
  lines.push(
    line("base", "Base", "gravel", gravelYards, "About 4 inches of compacted gravel under the slab."),
    line("mesh", "Reinforcing", "wire-mesh", area, "Welded wire in the slab. A roll is about 150 sq ft, and the order rounds up to a full roll."),
    line("vapor", "Base", "vapor-barrier", area, "Poly under the slab. Sold in a roll, so a small pad still buys one roll."),
    line("forms", "Forms", "form-board", perimeter, "Form boards around the perimeter."),
    line("stakes", "Forms", "form-stake", Math.max(4, Math.ceil(perimeter / 4)), "A stake about every 4 ft, plus the corners."),
    line("joint", "Forms", "expansion-joint", Math.max(lengthSide(input), 8), "An isolation joint where the new concrete meets a house, garage, or an existing slab."),
  )
  return lines
}

function pierRecipe(input: EstimateInput): RecipeLine[] {
  const count = pierCount(input.lengthFt, input.widthFt)
  const bagsEach = 6
  return [
    line("tubes", "Piers", "sonotube", count, `${count} form tubes for a ${Math.round(input.lengthFt)}×${Math.round(input.widthFt)} ft layout. Four piers is a small gazebo; larger footprints add piers.`),
    line("pier-bags", "Piers", "concrete-bag", count * bagsEach, `About ${bagsEach} bags per 12-inch tube, 4 ft deep. An 80 lb bag yields about 0.6 cubic feet.`),
    line("pins", "Piers", "rebar", count, "One vertical bar in each pier."),
    line("bases", "Hardware", "post-base", count, "A standoff base so the post is not buried in concrete."),
    line("pier-gravel", "Piers", "gravel", Math.max(0.15, count * 0.05), "A few inches of gravel in the bottom of each hole."),
  ]
}

function patioRecipe(input: EstimateInput, measured: Measured): RecipeLine[] {
  const area = measured.floorArea
  const perimeter = measured.primary.perimeter || primaryPerimeter(input.lengthFt, input.widthFt)
  const baseInches = variantOf(input) === "deep" || input.tier === "premium" ? 6 : 4
  return [
    line("pavers", "Pavers", "paver", area, `${round1(area)} sq ft of pavers, before waste. A bundle covers about 16 sq ft.`),
    line("base", "Base", "gravel", cubicYards(area, baseInches), `${baseInches} inches of compacted gravel under the bedding sand.`),
    line("sand", "Base", "bedding-sand", cubicYards(area, 1), "About 1 inch of concrete sand to screed under the pavers."),
    line("poly", "Joints", "poly-sand", Math.max(1, area / 60), "One 50 lb bag of polymeric sand covers about 60 sq ft of joints."),
    line("edge", "Edge", "edge-restraint", perimeter, "Edge restraint around the patio so the field does not creep."),
    line("spikes", "Edge", "fence-screws", Math.max(1, Math.ceil(perimeter / 80)), "Spikes or screws for the edge restraint, about one box per 80 ft."),
  ]
}

function counterRecipe(input: EstimateInput, measured: Measured): RecipeLine[] {
  const perimeter = measured.primary.perimeter || primaryPerimeter(input.lengthFt, input.widthFt)
  const run = cabinetRunFt(input, perimeter)
  const area = counterSquareFeet(input, perimeter)
  const variant = variantOf(input)
  const materialId = variant === "butcher" ? "counter-butcher" : variant === "quartz" ? "counter-quartz" : "counter-laminate"
  const swaps = ["counter-laminate", "counter-butcher", "counter-quartz"].filter((id) => id !== materialId)
  const note =
    materialId === "counter-quartz"
      ? `${round1(run)} lin ft of base, about 25 inches deep${input.includeIsland ? ", plus 18 sq ft for an island" : ""}. The quartz unit price includes a standard shop fabrication and a sink cutout. Install labor is separate.`
      : `${round1(run)} lin ft of base, about 25 inches deep${input.includeIsland ? ", plus 18 sq ft for an island" : ""}. This is the slab or sheet only.`
  const lines = [
    line("top", "Countertop", materialId, area, note, swaps),
    line("silicone", "Install", "silicone", input.includeIsland ? 3 : 2, "Sealant at the wall and the sink rim."),
    line("supply", "Sink", "supply-kit", 1, "Supply lines stay if the sink stays put. One kit covers a new faucet hookup."),
  ]
  if (materialId === "counter-butcher") {
    lines.push(line("oil", "Finish", "counter-seal", Math.max(1, Math.ceil(area / 25)), "Oil the butcher block before it sees water. One can covers about 25 sq ft."))
  } else if (materialId === "counter-laminate") {
    lines.push(line("endsplash", "Trim", "tile-edge", run, "A scribe or end cap along the exposed ends. Laminate sheets are ordered with the waste on the field line."))
  } else {
    lines.push(line("seam", "Countertop", "silicone", 1, "A color-matched seam kit if the run needs a joint. One extra tube."))
  }
  return lines
}

function cabinetRecipe(input: EstimateInput, measured: Measured): RecipeLine[] {
  const perimeter = measured.primary.perimeter || primaryPerimeter(input.lengthFt, input.widthFt)
  const run = cabinetRunFt(input, perimeter)
  const wall = roundHalf(run * 0.72)
  const doors = Math.max(2, Math.round(run * 0.65 + wall * 0.7))
  const drawers = Math.max(1, Math.round(run * 0.4))
  const reface = variantOf(input) === "reface"
  const lines: RecipeLine[] = [
    line(
      "doors",
      "Doors",
      "cabinet-door",
      doors,
      `${round1(run)} lin ft of base and ${round1(wall)} lin ft of wall cabinets. About 0.65 doors per base foot and 0.7 per wall foot.`,
    ),
    line("drawers", "Doors", "drawer-front", drawers, "About 0.4 drawer fronts per foot of base run."),
    line("hinges", "Hardware", "hinge-pair", doors, "One pair of hinges per door. Drawer fronts use the pulls, not these hinges."),
    line("pulls", "Hardware", "cabinet-hardware", doors + drawers, "One pull per door and drawer front."),
  ]
  if (reface) {
    const veneer = run * 1.6 + wall * 0.8
    lines.push(
      line("veneer", "Reface", "reface-veneer", veneer, "Face frames and exposed ends. Doors are the separate line, not this veneer."),
      line("end-panels", "Reface", "plywood-floor", Math.max(1, Math.ceil(run / 24)), "A plywood end panel where a run is open to the room. One sheet covers the usual pair of ends."),
    )
  } else {
    lines.push(
      line("bumpers", "Hardware", "cabinet-hardware", Math.max(4, Math.round(doors / 2)), "Extra bumpers and screws beyond the pulls. Counted as pieces."),
      line("filler", "Doors", "siding-trim", Math.max(4, run * 0.15), "Scribe and filler stock where the run meets a wall that is out of plumb."),
    )
  }
  return lines
}

function backsplashRecipe(input: EstimateInput, measured: Measured): RecipeLine[] {
  const perimeter = measured.primary.perimeter || primaryPerimeter(input.lengthFt, input.widthFt)
  const run = cabinetRunFt(input, perimeter)
  const area = backsplashSquareFeet(input, perimeter)
  const full = variantOf(input) === "full"
  return [
    line(
      "splash-tile",
      "Tile",
      "backsplash-tile",
      area,
      full
        ? `${round1(run)} lin ft from the counter up to about 6 inches below the ceiling.`
        : `${round1(run)} lin ft of backsplash, 18 inches tall, before waste.`,
      ["wall-tile"],
    ),
    line("splash-thinset", "Tile", "thinset", area / 50, "One 50 lb bag covers about 50 sq ft of backsplash."),
    line("splash-grout", "Tile", "grout", area / 100, "One bag covers about 100 sq ft of backsplash."),
    line("splash-edge", "Trim", "tile-edge", run * (full ? 2 : 1), full ? "Edge trim at the ends and along the top." : "Edge trim along the top of an 18 inch splash, or at the ends if the tile dies into a cabinet."),
    line("splash-seal", "Tile", "tile-sealer", Math.max(1, Math.ceil(area / 80)), "Sealer for the grout. One bottle covers about 80 sq ft."),
    line("splash-silicone", "Tile", "silicone", 1, "A bead where the tile meets the counter."),
  ]
}

function vanityRecipe(input: EstimateInput): RecipeLine[] {
  const variant = variantOf(input)
  const count = variant === "double" ? 2 : 1
  // "single-36" pins the 36 in cabinet, which is the budget tier's vanity item. Other single and double jobs follow the tier: 36, 48 or 60 in.
  const pinned: Tier | undefined = variant === "single-36" ? "budget" : undefined
  return [
    line(
      "vanity",
      "Vanity",
      "vanity",
      count,
      variant === "single-36"
        ? "One 36 inch vanity, the smallest cabinet in the price list."
        : count === 2
          ? "Two vanities. The tier changes the typical width."
          : "One vanity. The tier changes the typical width more than the count.",
      undefined,
      undefined,
      pinned,
    ),
    line("top", "Vanity", "vanity-top", count, count === 2 ? "Two tops." : "One top, with the faucet holes that match the faucet."),
    line("faucet", "Faucet", "faucet-bath", count, count === 2 ? "Two faucets." : "One lavatory faucet."),
    line("supply", "Plumbing", "supply-kit", count, "Supply lines and a trap per sink. The drain stays in the same wall in this list."),
    line("mirror", "Mirror", "mirror", count, count === 2 ? "Two mirrors, or one long mirror if you edit this to 1." : "One mirror."),
    line("silicone", "Install", "silicone", count, "Seal the top to the wall."),
    line("shutoff", "Plumbing", "supply-kit", count, "A second supply kit stands in for new angle stops if the old ones will not reseal."),
  ]
}

function deckingRecipe(input: EstimateInput, measured: Measured): RecipeLine[] {
  const area = measured.floorArea
  const variant = variantOf(input)
  const materialId = variant === "cedar" ? "deck-board-cedar" : variant === "composite" ? "deck-board-composite" : "deck-board-pt"
  const swaps = ["deck-board-pt", "deck-board-cedar", "deck-board-composite"].filter((id) => id !== materialId)
  const joistLf = (Math.ceil(input.lengthFt / (16 / 12)) + 1) * input.widthFt
  return [
    line("boards", "Decking", materialId, area, "New boards on the existing joists. A 12 ft 5/4×6 covers about 5.5 sq ft. The frame is not in this list.", swaps),
    line("tape", "Joists", "joist-tape", joistLf, "Tape the top of the old joists while the boards are off. Joist count assumes 16 inches on center across the length."),
    line("fasteners", "Fasteners", "deck-clip", area, variant === "composite" ? "Hidden clips for grooved composite." : "Face screws or hidden clips. One box covers about 50 sq ft."),
    line("sealer", "Finish", "end-sealer", Math.max(1, Math.ceil(area / 120)), "End-cut sealer on every fresh cut. One bottle covers about 120 sq ft of deck."),
    line("flashing", "Joists", "drip-edge", input.lengthFt, "A length of drip edge or ledger flashing where the deck meets the house, if that joint is open while the boards are up."),
  ]
}

function gutterRecipe(input: EstimateInput): RecipeLine[] {
  const eaves = gutterLinearFeet(input)
  const drops = Math.max(2, Math.ceil(eaves / 35))
  const dropHeight = input.heightFt >= 8 ? input.heightFt : 10
  const vinyl = variantOf(input) === "vinyl"
  return [
    line(
      "gutter",
      "Gutter",
      vinyl ? "gutter-vinyl" : "gutter-alum",
      eaves,
      `Both eaves. One side is ${round1(input.lengthFt)} ft, so the pair is ${round1(eaves)} ft. The house depth (${round1(input.widthFt)} ft) is the sketch, not extra gutter.`,
      vinyl ? ["gutter-alum"] : ["gutter-vinyl"],
    ),
    line("drops", "Downspouts", "downspout", drops * dropHeight, `${drops} downspouts, about ${round1(dropHeight)} ft from the eave to the ground.`),
    line("hangers", "Hardware", "gutter-hanger", Math.ceil(eaves / 2), "A hanger about every 2 ft."),
    line("elbows", "Downspouts", "gutter-elbow", drops * 3, "Three elbows per downspout: two at the top offset and one at the bottom."),
    line("caps", "Gutter", "gutter-cap", 4, "Two end caps on each eave run."),
    line("seal", "Hardware", "gutter-seal", Math.max(2, drops), "Sealant at corners, outlets, and end caps."),
  ]
}

function sidingRecipe(input: EstimateInput, measured: Measured): RecipeLine[] {
  const perimeter = measured.primary.perimeter || primaryPerimeter(input.lengthFt, input.widthFt)
  const height = input.heightFt >= 7 ? input.heightFt : 8
  const openings = sidingOpeningAllowance(perimeter)
  const take = sidingTakeoff(perimeter, height, openings, input.lengthFt * 2 + input.widthFt * 2)
  const net = take.net
  const fiber = variantOf(input) === "fiber" || input.tier === "premium"
  return [
    line(
      "siding",
      "Siding",
      fiber ? "siding-fiber" : "siding-vinyl",
      net,
      `${round1(perimeter)} ft of wall at ${round1(height)} ft, minus about ${openings} sq ft of doors and windows.`,
      fiber ? ["siding-vinyl"] : ["siding-fiber"],
    ),
    line("wrap", "Underlayment", "housewrap", take.wrap, "Housewrap on the gross wall, including behind the openings you will cut out."),
    line("trim", "Trim", "siding-trim", take.trim, "Corners, plus a rough allowance around openings."),
    line("starter", "Trim", "siding-starter", take.starter, "Starter along the bottom of each wall."),
    line("nails", "Fasteners", "siding-nails", take.nails, "About one 5 lb box per 400 sq ft of siding."),
  ]
}

function windowRecipe(input: EstimateInput): RecipeLine[] {
  const count = windowUnits(input)
  const slider = variantOf(input) === "slider"
  const width = slider ? 6 : 3
  const height = slider ? 6.7 : 5
  return [
    line(
      "units",
      "Windows",
      slider ? "window-slider" : "window-dh",
      count,
      slider
        ? `${count} patio doors on ${round1(input.lengthFt)} ft of wall, one about every 6 ft.`
        : `${count} double-hung windows on ${round1(input.lengthFt)} ft of wall, one about every 4 ft. Each unit is figured as ${width} ft wide.`,
      slider ? ["window-dh"] : ["window-slider"],
    ),
    line("casing", "Trim", "siding-trim", count * 2 * (width + height), "Interior casing around each unit, both sides of the opening counted once as the stick length."),
    line("foam", "Install", "window-foam", Math.max(1, count), "One can of low-expansion foam per window, or per pair of small units if you edit the count down."),
    line("drip", "Flashing", "drip-cap", count * (width + 0.5), "A drip cap a little wider than each unit."),
    line("seal", "Install", "gutter-seal", Math.max(1, Math.ceil(count / 2)), "Exterior sealant. One tube covers about two windows."),
    line("shims", "Install", "form-stake", count * 4, "Shims, counted like stakes: four packs of work per unit is represented as four pieces."),
  ]
}

function drivewayRecipe(input: EstimateInput, measured: Measured): RecipeLine[] {
  const area = measured.floorArea
  const perimeter = measured.primary.perimeter || primaryPerimeter(input.lengthFt, input.widthFt)
  if (variantOf(input) === "asphalt") {
    const tons = asphaltTons(area, 2)
    return [
      line("asphalt", "Asphalt", "asphalt", tons, `About 2 inches of asphalt over ${round1(area)} sq ft. A ton is roughly 145 lb per cubic foot.`),
      line("base", "Base", "gravel", cubicYards(area, 6), "About 6 inches of compacted gravel under a residential drive."),
      line("edge", "Forms", "form-board", perimeter, "Edge boards or a staked edge so the gravel and asphalt stay in the rectangle."),
      line("stakes", "Forms", "form-stake", Math.max(4, Math.ceil(perimeter / 4)), "A stake about every 4 ft."),
    ]
  }
  const yards = cubicYards(area, 4)
  const lines: RecipeLine[] = pourLines(input, yards, area, 4, "A small drive is cheaper in bags than in a short ready-mix load.")
  lines.push(
    line("base", "Base", "gravel", cubicYards(area, 6), "About 6 inches of compacted gravel under a driveway, which is thicker than a patio pad."),
    line("mesh", "Reinforcing", "wire-mesh", area, "Wire mesh in the slab."),
    line("forms", "Forms", "form-board", perimeter, "Form boards on both edges and the apron."),
    line("joint", "Forms", "expansion-joint", input.widthFt, "A joint where the drive meets the garage slab or the sidewalk."),
  )
  return lines
}

function retainingRecipe(input: EstimateInput): RecipeLine[] {
  const length = Math.max(0, input.lengthFt)
  const height = retainingHeightFt(input)
  const courses = Math.max(1, Math.round((height * 12) / 4))
  const blocks = length * courses
  const caps = length
  return [
    line("blocks", "Wall", "wall-block", blocks, `${round1(length)} ft long and ${round1(height)} ft tall. A 4 inch course means ${courses} courses, one block per foot of length.`),
    line("caps", "Wall", "wall-cap", caps, "One cap per foot along the top."),
    line("drain", "Drainage", "drain-pipe", length, "Perforated pipe at the heel of the wall, the full length."),
    line("gravel", "Drainage", "gravel", cubicYards(length * 1.5, height * 12), "A gravel chimney about 1.5 ft wide behind the blocks, for the height of the wall. This is not engineered backfill."),
    line("fabric", "Drainage", "filter-fabric", length * (height + 1), "Fabric between the gravel and the native soil."),
    line("glue", "Wall", "cap-adhesive", Math.max(1, Math.ceil(caps / 12)), "Adhesive for the cap course. One tube covers about 12 caps."),
  ]
}

function shedRecipe(input: EstimateInput, measured: Measured): RecipeLine[] {
  const area = measured.floorArea
  const length = input.lengthFt
  const width = input.widthFt
  const height = input.heightFt >= 7 ? input.heightFt : 8
  const perimeter = primaryPerimeter(length, width)
  const studs = Math.ceil(perimeter / (16 / 12)) + 8
  const wallSheets = (perimeter * height) / 32
  const floorSheets = area / 32
  const roof = area * 1.15
  return [
    line("skids", "Floor", "framing-2x8", length * 3, "Three skids under the floor, the length of the shed. A separate concrete pad is not in this list."),
    line("joists", "Floor", "framing-2x8", (Math.ceil(length / (16 / 12)) + 1) * width, "Floor joists at 16 inches on center, spanning the width."),
    line("floor", "Floor", "plywood-floor", floorSheets, "3/4 in floor sheathing. A sheet covers 32 sq ft."),
    line("studs", "Walls", "framing-2x4", studs * height, `${studs} studs and extras at corners and the door, at ${round1(height)} ft.`),
    line("plates", "Walls", "framing-2x4", perimeter * 3, "Double bottom plate and a single top plate."),
    line("siding", "Walls", "t111", wallSheets, "T1-11 on the walls. One sheet covers 32 sq ft."),
    line("roof-sheathing", "Roof", "osb-sheet", roof / 32, "Roof sheathing with a little extra for the overhangs."),
    line("shingles", "Roof", "shingle-field", roof, "A simple gable over the floor area, with a small overhang baked into the 15% added above the floor."),
    line("door", "Door", "exterior-door", 1, "One prehung door. A shed-style barn door would replace this line."),
    line("hardware", "Door", "fence-screws", 1, "Screws and hinges beyond what comes in the door box."),
  ]
}

function closetRecipe(input: EstimateInput, measured: Measured): RecipeLine[] {
  const length = Math.max(input.lengthFt, 4)
  const walk = variantOf(input) === "walk-in" || input.widthFt >= 6
  const shelves = walk ? 3 : 2
  const brackets = Math.max(2, Math.ceil(length / 3) + 1) * shelves
  const wallArea = measured.netWallArea || primaryPerimeter(input.lengthFt, input.widthFt) * (input.heightFt || 8)
  return [
    line("rod", "Storage", "closet-rod", walk ? length * 2 : length, walk ? "Two rods: a long wall and a return." : "One rod the length of the closet."),
    line("shelf", "Storage", "closet-shelf", length * shelves, `${shelves} shelves along ${round1(length)} ft.`),
    line("brackets", "Storage", "closet-bracket", brackets, "A bracket about every 3 ft, plus the ends, on each shelf."),
    line("drawers", "Storage", "closet-drawer", walk ? 3 : 1, walk ? "A three-drawer stack in a walk-in." : "One drawer or a bin pull-out in a reach-in."),
    line("paint", "Paint", "interior-paint", Math.max(1, (wallArea * 2) / 350), "Two coats on the closet walls after the system is planned, so you are not painting behind a full rod later."),
    line("primer", "Paint", "primer", Math.max(1, wallArea / 300), "Primer if the walls were patched."),
  ]
}

function laundryRecipe(input: EstimateInput, measured: Measured): RecipeLine[] {
  const area = measured.floorArea
  const perimeter = measured.primary.perimeter || primaryPerimeter(input.lengthFt, input.widthFt)
  return [
    line("sink", "Fixtures", "utility-sink", 1, "One laundry sink. The washer and dryer are not in this material list."),
    line("faucet", "Fixtures", "faucet-bath", 1, "A faucet on the laundry sink."),
    line("supply", "Plumbing", "supply-kit", 2, "One kit for the sink and one for washer hoses and valves if they are being replaced."),
    line("cab", "Cabinets", "cabinet-base", Math.min(8, Math.max(3, roundHalf(input.lengthFt * 0.6))), "A short base run, usually just the sink cabinet and one neighbor."),
    line("floor", "Floor", "floor-lvp", area, "Waterproof-style floor in the laundry. Swap the line if you want tile.", ["floor-tile", "floor-laminate"]),
    line("underlayment", "Floor", "underlayment", area, "Underlayment under a floating floor."),
    line("base", "Trim", "baseboard", perimeter, "Baseboard after the floor."),
    line("paint", "Paint", "interior-paint", Math.max(1, (measured.netWallArea * 2) / 350), "Two coats on the walls."),
  ]
}

function officeRecipe(input: EstimateInput, measured: Measured): RecipeLine[] {
  const area = measured.floorArea
  const perimeter = measured.primary.perimeter || primaryPerimeter(input.lengthFt, input.widthFt)
  const desk = Math.min(24, Math.max(8, input.lengthFt * 1.5))
  return [
    line("floor", "Floor", "floor-lvp", area, "A floating floor for the office. Swap it if the room is getting hardwood.", ["floor-engineered", "floor-laminate"]),
    line("underlayment", "Floor", "underlayment", area, "Underlayment under the floating floor."),
    line("base", "Trim", "baseboard", perimeter, "Baseboard around the room."),
    line("paint", "Paint", "interior-paint", Math.max(1, (measured.netWallArea * 2) / 360), "Two coats on the walls."),
    line("primer", "Paint", "primer", Math.max(1, measured.netWallArea / 300), "Primer on the walls."),
    line("desk", "Desk", "counter-butcher", desk, `A wall-mounted desktop about 25 inches deep along part of the ${round1(input.lengthFt)} ft wall.`),
    line("brackets", "Desk", "desk-bracket", Math.max(2, Math.ceil(input.lengthFt / 3)), "A bracket about every 3 ft under the desktop."),
  ]
}

function additionRecipe(input: EstimateInput, measured: Measured): RecipeLine[] {
  const length = input.lengthFt
  const width = input.widthFt
  const height = input.heightFt >= 7 ? input.heightFt : 8
  const area = measured.floorArea
  const perimeter = primaryPerimeter(length, width)
  const studs = Math.ceil(perimeter / (16 / 12)) + 12
  const wallFace = perimeter * height
  const roof = area * 1.2
  const windows = Math.max(2, Math.round(perimeter / 16))
  return [
    line("plates", "Framing", "framing-2x4", perimeter * 3, "Double bottom plate and a single top plate on the new walls."),
    line("studs", "Framing", "framing-2x4", studs * height, `${studs} studs at 16 inches on center, including corners and the rough openings.`),
    line("sheathing", "Sheathing", "osb-sheet", wallFace / 32, "Wall sheathing. A sheet covers 32 sq ft."),
    line("wrap", "Sheathing", "housewrap", wallFace, "Housewrap over the sheathing."),
    line("siding", "Siding", "siding-fiber", wallFace * 0.85, "Siding on the new walls, with openings taken out as a rough 15 percent."),
    line("windows", "Openings", "window-dh", windows, `About one window per 16 ft of wall, ${windows} units on this footprint.`),
    line("door", "Openings", "exterior-door", 1, "One exterior door into the addition."),
    line("roof-deck", "Roof", "osb-sheet", roof / 32, "Roof sheathing for a simple gable a little larger than the floor."),
    line("shingles", "Roof", "shingle-field", roof, "Shingles on that roof area. Pitch waste for a cut-up roof is not included."),
    line("insulation", "Insulation", "insulation", wallFace / 40, "Wall batts. This tier's bag coverage is about 40 sq ft."),
    line("drywall", "Drywall", "drywall-sheet", (wallFace + area) / 32, "Drywall on the new walls and the ceiling."),
    line("floor", "Floor", "floor-lvp", area, "A floor in the new room.", ["floor-engineered", "floor-tile"]),
  ]
}

function lengthSide(input: EstimateInput): number {
  return Math.max(input.lengthFt, input.widthFt)
}

function round1(n: number): string {
  const rounded = Math.round(n * 10) / 10
  return Number.isInteger(rounded) ? String(rounded) : rounded.toFixed(1)
}
