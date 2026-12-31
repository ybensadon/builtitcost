import { planFor } from "@/data/plans"
import { tierLabel } from "@/data/projects"
import { formatMoney, formatPercent, formatQty, formatUnitPrice, lowerName } from "@/lib/format"
import { pickVariant } from "@/lib/hash"
import type { ComputedEstimate, EstimateInput, FaqItem } from "@/lib/types"
import { projectJobLabel, projectSizeLabel } from "@/lib/size-label"
import { buyPackages } from "@/lib/waste-copy"

const CLASSIC = new Set<EstimateInput["projectType"]>([
  "kitchen",
  "bathroom",
  "flooring",
  "painting",
  "drywall",
  "deck",
  "roofing",
  "basement",
])

export function composeNarrative(input: EstimateInput, estimate: ComputedEstimate, shortId: string): string {
  const salt = shortId || `${input.projectType}-${input.lengthFt}-${input.widthFt}-${input.variant}`
  const job = projectJobLabel(input)
  const size = projectSizeLabel(input, estimate.floorArea)
  const where = placeName(input, estimate.regionLabel)
  const tier = tierLabel[input.tier].toLowerCase()
  const paragraphs = [
    scopeParagraph(input, estimate, job, size, where, tier, salt),
    takeoffParagraph(estimate, salt),
    moneyParagraph(input, estimate, job, where, salt),
    stepsParagraph(input, estimate, job, salt),
    toolsParagraph(input, salt),
    permitParagraph(input, where, salt),
    timelineParagraph(input, estimate, salt),
    pitfallParagraph(input, estimate, salt),
    closeParagraph(input, estimate, job, salt),
  ]
  return paragraphs.filter(Boolean).join("\n\n")
}

export function extraExcluded(input: EstimateInput): string {
  switch (input.projectType) {
    case "fence":
      return "Old-fence removal, hauling, and a utility locate are not priced. Post spacing at 8 feet is a common layout, not an engineered wind design."
    case "concrete":
      return input.variant === "piers"
        ? "Pier counts and depths are a planning layout, not a soil report or a frost-depth design."
        : "When the list uses ready-mix, the short-load adder and mixing fee are included. Pump, Saturday delivery, and distance past 20 miles are not. Cure time is not labor."
    case "patio":
      return "Excavation spoils, the compactor rental, and a complicated border pattern are not in the paver quantity."
    case "counters":
      return input.variant === "quartz"
        ? "Quartz unit prices include a standard shop fabrication allowance. Install labor, plumbing moves, and a second sink are not included."
        : "Install labor, plumbing moves, and a new sink bowl are not in the countertop material."
    case "cabinets":
      return "The boxes stay. This list is doors, drawer fronts, and hardware, plus veneer when the job is a reface."
    case "backsplash":
      return "Moving outlets and repairing the wall behind the tile are not in the tile quantity."
    case "vanity":
      return "The shower, tub, and toilet stay. Moving the drain to a new wall is outside this swap."
    case "decking":
      return "Joists, beams, posts, and railing are not in a board-replacement list. Rotted framing turns this into a deck rebuild."
    case "gutters":
      return "This is both eaves of a simple gable. A hip roof needs more length than two times one eave. Fascia repair is not included."
    case "siding":
      return "Window flashing kits and sheathing replacement are not in the siding square footage. The opening deduction is an allowance, not a window schedule."
    case "windows":
      return "Lead-paint handling on pre-1978 trim, and a change in rough-opening size, are not in the unit price."
    case "driveway":
      return "Breaking out the old driveway, dump fees, and the public street apron are not in the new surface."
    case "retaining":
      return "This is a garden-wall materials list. A wall holding a drive or a house, or anything over about 4 feet, needs an engineer this block count does not replace."
    case "shed":
      return "The concrete pad is a separate estimate. Skids in this list assume the ground under them is already prepared."
    case "closet":
      return "Moving the closet wall is a drywall project. This list is the rod, shelves, brackets, a drawer, and paint."
    case "laundry":
      return "The washer and dryer, and a new dryer circuit, are not in this refresh."
    case "office":
      return "Desks you buy as furniture, monitors, and a new circuit are not in this room list."
    case "addition":
      return "The foundation design, mechanical rough-in, electrical service, and permit drawings are not in this material list. It is a rectangular shell and a basic interior."
    default:
      return ""
  }
}

export function extraFaq(input: EstimateInput, estimate: ComputedEstimate, shortId: string): FaqItem[] {
  const job = projectJobLabel(input)
  const size = projectSizeLabel(input, estimate.floorArea)
  const plan = planFor(input.projectType)
  const timeline = plan.timeline(estimate.floorArea, input.tier)
  const where = placeName(input, estimate.regionLabel)
  return [
    {
      question: `What is the scope of this ${job}?`,
      answer: `The page is a ${size} ${job} in ${where} at the ${tierLabel[input.tier].toLowerCase()} tier. ${extraExcluded(input)} The material subtotal is ${formatMoney(estimate.materialTotal)}.`,
    },
    {
      question: "How long should this take?",
      answer: `${timeline.label}. ${timeline.detail} That calendar is planning guidance for ${where}, not a contractor's schedule.`,
    },
    {
      question: "Which tools does the plan assume?",
      answer: `${plan.tools.join(", ")}. Specialty rentals such as an auger, a compactor, or scaffolding are not inside the material subtotal.`,
    },
    {
      question: pickVariant(
        [
          `What should I double-check before ordering for this ${job}?`,
          `Where do these ${job} quantities usually go wrong?`,
          `What is the first measurement to confirm on this ${job}?`,
        ],
        `${shortId}-faq`,
      ),
      answer: plan.watchouts.join(" "),
    },
  ]
}

function scopeParagraph(
  input: EstimateInput,
  estimate: ComputedEstimate,
  job: string,
  size: string,
  where: string,
  tier: string,
  salt: string,
): string {
  const names = estimate.lines.slice(0, 4).map((line) => lowerName(line.name))
  const lead = names.length ? `The ordering list starts with ${names.join(", ")}.` : ""
  const openers = [
    `Scope of work. This page is a materials list for a ${tier} ${job}, ${size}, planned in ${where}. Every quantity is computed from those dimensions by the same estimator the workspace uses, so the dollar totals match the line quantities.`,
    `Scope of work. A homeowner planning a ${tier} ${job} in ${where} can read this as the shopping list for ${size}. It is not a bid and it is not a generic cost-per-foot article. The sketch, the quantities, and the subtotal are the same project.`,
    `Scope of work. Use this ${tier} ${job} in ${where} when your job is close to ${size}. Change a dimension in the workspace and the quantities move with it. The numbers below are the ones for this exact size.`,
  ]
  const areaNote = CLASSIC.has(input.projectType)
    ? `The floor area is ${Math.round(estimate.floorArea).toLocaleString("en-US")} sq ft.`
    : `The saved sketch uses the dimensions above, so the drawing is this project and not a stock illustration.`
  return `${pickVariant(openers, `${salt}-scope`)} ${areaNote} ${lead} ${extraExcluded(input)}`
}

function takeoffParagraph(estimate: ComputedEstimate, salt: string): string {
  const lines = [...estimate.lines]
  const start = hashStringMod(salt + "-order", lines.length)
  const ordered = lines.slice(start).concat(lines.slice(0, start))
  const intro = pickVariant(
    [
      "Materials list. Read each line as net quantity, then waste, then the package you actually buy.",
      "Materials list. The notes under each material are the measuring rule. The amounts here are that rule applied to this project.",
      "Materials list. Nothing in the subtotal is a round allowance typed in after the fact. Each line is a quantity times a unit price.",
    ],
    `${salt}-take`,
  )
  const body = ordered
    .map((line) => {
      const pack =
        line.packages && line.packageLabel
          ? ` Buy ${buyPackages(line.packages, line.packageLabel)} (${formatQty(line.billedQuantity)} ${line.unit} billed).`
          : ""
      return `${line.name} is ${formatQty(line.netQuantity)} ${line.unit} net, plus ${formatPercent(line.wasteFactor)} waste, at ${formatUnitPrice(line.unitPrice)} per ${line.unit}, which comes to ${formatMoney(line.lineTotal)}.${pack} ${line.notes}`
    })
    .join(" ")
  return `${intro} ${body}`
}

function moneyParagraph(
  input: EstimateInput,
  estimate: ComputedEstimate,
  job: string,
  where: string,
  salt: string,
): string {
  const top = estimate.categories[0]
  const region =
    estimate.multiplier === 1
      ? `Prices sit on the national average, with a regional factor of 1.00, even though the project is described in ${where}.`
      : `Unit prices include a ${estimate.multiplier}× ${estimate.regionLabel.toLowerCase()} factor, an AI-assisted planning figure, for ${where}. The same list at the national file price would land near ${formatMoney(estimate.materialTotal / estimate.multiplier)} before cents rounding.`
  const group = top ? `${top.name} is the largest group at ${formatMoney(top.total)}.` : ""
  const labor = estimate.laborSource
    ? `Labor is not in that subtotal. The labor range for this ${job} is ${formatMoney(estimate.laborLow)} to ${formatMoney(estimate.laborHigh)}, from ${estimate.laborSource.label}, figured per ${estimate.laborBasis}. Adding labor to materials is a planning band of about ${formatMoney(estimate.materialTotal + estimate.laborLow)} to ${formatMoney(estimate.materialTotal + estimate.laborHigh)}, and it is still not a quote.`
    : `Labor is not in that subtotal. A separate typical range for this ${job} is ${formatMoney(estimate.laborLow)} to ${formatMoney(estimate.laborHigh)}, figured per ${estimate.laborBasis}. Adding labor to materials is a planning band of about ${formatMoney(estimate.materialTotal + estimate.laborLow)} to ${formatMoney(estimate.materialTotal + estimate.laborHigh)}, and it is still not a quote.`
  const tierNote = pickVariant(
    [
      `The ${tierLabel[input.tier].toLowerCase()} tier picks the product name and the unit price on every line. Swapping one line to another tier in the workspace does not rewrite the rest of the page.`,
      `Product names follow the ${tierLabel[input.tier].toLowerCase()} column of the price file. A premium name on a budget job means someone edited that line.`,
      `Stay on the ${tierLabel[input.tier].toLowerCase()} column unless a single line should jump. Mixing a premium counter into a budget kitchen is an edit, and this published page is the mix that was saved.`,
    ],
    `${salt}-money`,
  )
  return `Cost. Materials come to ${formatMoney(estimate.materialTotal)}. ${group} ${region} ${labor} ${tierNote}`
}

function stepsParagraph(input: EstimateInput, estimate: ComputedEstimate, job: string, salt: string): string {
  const plan = planFor(input.projectType)
  const steps = plan.steps
    .map((step, index) => `${index + 1}. ${step.title}. ${step.detail}`)
    .join(" ")
  const first = estimate.lines[0]
  const hook = first
    ? `On this ${job}, step one is only useful after you trust the ${lowerName(first.name)} quantity of ${formatQty(first.orderQuantity)} ${first.unit}.`
    : ""
  const lead = pickVariant(
    [
      "Order of work. The checklist on this page is the sequence. Here it is tied to the quantities above.",
      "Order of work. Do not buy the finish material and then discover the substrate is wrong. The sequence below is the one that matches this materials list.",
      "Order of work. A material list fails when the steps run backwards. This is the order that keeps the quantities meaningful.",
    ],
    `${salt}-steps`,
  )
  return `${lead} ${hook} ${steps}`
}

function toolsParagraph(input: EstimateInput, salt: string): string {
  const tools = planFor(input.projectType).tools
  const lead = pickVariant(
    [
      "Tools. The work assumes you already have, or will borrow, the short list that follows. None of those tools are in the material subtotal.",
      "Tools. Rentals and hand tools are called out so the material total is not mistaken for the whole Saturday.",
      "Tools. If a tool on this list is a rental, budget it beside the materials. It is not hiding inside a line item.",
    ],
    `${salt}-tools`,
  )
  return `${lead} For this job: ${tools.join(", ")}. A helper is assumed anywhere a sheet, a post, or a counter is larger than one person should carry.`
}

function permitParagraph(input: EstimateInput, where: string, salt: string): string {
  const items = planFor(input.projectType).permits
  const body = items.map((item) => `${item.title}: ${item.detail}`).join(" ")
  const lead = pickVariant(
    [
      `Permits. Rules in ${where} are local. This note says what to ask, not what a clerk will stamp.`,
      `Permits. Before you order, spend one call on ${where}. The answers below are the questions, not a permit.`,
      `Permits. Nothing on this page is a code determination for ${where}. It is the list of checks that usually apply to this kind of work.`,
    ],
    `${salt}-permit`,
  )
  return `${lead} ${body}`
}

function timelineParagraph(input: EstimateInput, estimate: ComputedEstimate, salt: string): string {
  const timeline = planFor(input.projectType).timeline(estimate.floorArea, input.tier)
  const lead = pickVariant(
    [
      "Timeline. The on-site range assumes materials are already in the garage.",
      "Timeline. Lead time for special orders sits in front of these days, and this page does not invent a shop date.",
      "Timeline. Weather, inspections, and a late delivery move this. The range is the work itself.",
    ],
    `${salt}-time`,
  )
  return `${lead} ${timeline.label}. ${timeline.detail}`
}

function pitfallParagraph(input: EstimateInput, estimate: ComputedEstimate, salt: string): string {
  const watch = planFor(input.projectType).watchouts
  const extra = [
    "Measure twice against the sketch before you convert a package count into a store order. A one-foot error scales every area line.",
    "Waste is per material. Do not add another ten percent on top of a line that already has waste and then rounds up to a full box.",
    "A regional factor moves every unit price together. They are not a substitute for a local supplier's quote.",
    "If you delete a line in the workspace, the subtotal drops and the published page you are reading does not. Publish again to save a new page.",
  ]
  const pool = [...watch, ...extra]
  const picked = [0, 1, 2].map((offset) => pool[hashStringMod(`${salt}-pit-${offset}`, pool.length)])
  const unique = [...new Set(picked)]
  const lead = pickVariant(
    [
      "Pitfalls. The mistakes that make this list wrong are usually measurement and scope, not the arithmetic.",
      "Pitfalls. These are the places this kind of project overruns a careful materials list.",
      "Pitfalls. Read these before you treat the subtotal as a budget you can hand to someone.",
    ],
    `${salt}-pitlead`,
  )
  const packaged = estimate.lines.find((line) => line.packages && line.packages > 1 && line.packageLabel)
  const packNote = packaged
    ? ` One example from this page: ${lowerName(packaged.name)} bills ${formatQty(packaged.packages ?? 0)} ${packaged.packageLabel}, not the raw net of ${formatQty(packaged.netQuantity)} ${packaged.unit}.`
    : ""
  return `${lead} ${unique.join(" ")}${packNote}`
}

function closeParagraph(input: EstimateInput, estimate: ComputedEstimate, job: string, salt: string): string {
  const where = placeName(input, estimate.regionLabel)
  return pickVariant(
    [
      `How to use this page. Copy it into the workspace if ${where} and this ${job} are close to yours, then fix the one or two lines that are not. Publishing again creates a new page and leaves this one as it was. Sales tax, delivery, and a contractor's overhead are not included. The prices are approximate U.S. averages from the BuildItCost price file, not a supplier quote.`,
      `How to use this page. Treat ${formatMoney(estimate.materialTotal)} as the material bag for this ${job}, then keep the labor range beside it instead of adding it in your head and calling the sum a bid. If the sketch is not your room, start a new estimate. The contractor section below is not a recommendation of a business unless a live directory is configured.`,
      `How to use this page. The useful part is the quantity, the waste, and the package count. The dollar column will move when the price file moves, and a page that is already published keeps the numbers it was saved with. Start from this ${job} only if the size is honestly close.`,
    ],
    `${salt}-close`,
  )
}

function placeName(input: EstimateInput, fallback: string): string {
  if (input.city.trim() && input.state.trim()) return `${input.city.trim()}, ${input.state.trim()}`
  return fallback
}

function hashStringMod(salt: string, modulo: number): number {
  if (modulo <= 0) return 0
  let hash = 2166136261
  for (let i = 0; i < salt.length; i++) {
    hash ^= salt.charCodeAt(i)
    hash = Math.imul(hash, 16777619)
  }
  return (hash >>> 0) % modulo
}
