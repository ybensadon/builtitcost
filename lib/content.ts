import type { Tier } from "@/data/prices"
import { jobLabel, projectMeta, tierLabel } from "@/data/projects"
import { formatMoney, formatPercent, formatQty } from "@/lib/format"
import { gutterLinearFeet, windowUnits } from "@/lib/job-metrics"
import { composeNarrative, extraExcluded, extraFaq } from "@/lib/project-copy"
import { projectSizeLabel } from "@/lib/size-label"
import type { ComputedEstimate, EstimateInput, FaqItem, ProjectType } from "@/lib/types"

const PROJECT_SLUG: Record<ProjectType, string> = {
  kitchen: "kitchen-remodel",
  bathroom: "bathroom-remodel",
  flooring: "flooring-install",
  painting: "interior-painting",
  drywall: "drywall-install",
  deck: "deck-build",
  roofing: "roof-replacement",
  basement: "basement-finish",
  fence: "wood-fence",
  concrete: "concrete-slab",
  patio: "paver-patio",
  counters: "countertop-replacement",
  cabinets: "cabinet-doors",
  backsplash: "tile-backsplash",
  vanity: "vanity-replacement",
  decking: "deck-boards",
  gutters: "gutter-replacement",
  siding: "siding-replacement",
  windows: "window-replacement",
  driveway: "driveway",
  retaining: "retaining-wall",
  shed: "shed-build",
  closet: "closet-system",
  laundry: "laundry-room",
  office: "home-office",
  addition: "room-addition",
}

const CLASSIC_TITLE = new Set<ProjectType>([
  "kitchen",
  "bathroom",
  "flooring",
  "painting",
  "drywall",
  "deck",
  "roofing",
  "basement",
])

export function slugify(value: string): string {
  return value
    .normalize("NFKD")
    .toLowerCase()
    .replace(/&/g, " and ")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .replace(/-{2,}/g, "-")
}

export function locationSlug(city: string, state: string): string {
  if (!city.trim() || !state.trim()) return ""
  return `${slugify(city)}-${slugify(state)}`
}

export { hashString } from "@/lib/hash"

export function buildSlug(input: EstimateInput, floorArea: number, shortId: string): string {
  const place = input.city.trim() && input.state.trim() ? locationSlug(input.city, input.state) : ""
  return [
    PROJECT_SLUG[input.projectType],
    sizeToken(input, floorArea),
    input.tier === "midrange" ? "mid-range" : input.tier,
    place,
    shortId,
  ]
    .filter(Boolean)
    .join("-")
}

export function buildTitle(input: EstimateInput, floorArea: number): string {
  const area = Math.round(floorArea).toLocaleString("en-US")
  const place = placePhrase(input)
  const job = jobLabel(input.projectType, input.variant)
  const size = CLASSIC_TITLE.has(input.projectType) ? `${area} sq ft` : projectSizeLabel(input, floorArea)
  return `${size} ${tierLabel[input.tier].toLowerCase()} ${job} material estimate${place}`
}

export function buildMetaDescription(input: EstimateInput, estimate: ComputedEstimate): string {
  const project = projectMeta(input.projectType)
  const place = placePhrase(input)
  const top = [...estimate.lines].sort((a, b) => b.lineTotal - a.lineTotal)[0]
  const topBit = top ? ` Largest line: ${top.name.toLowerCase()} at ${formatMoney(top.lineTotal)}.` : ""
  const text = `Itemized ${tierLabel[input.tier].toLowerCase()} material takeoff for a ${Math.round(estimate.floorArea).toLocaleString("en-US")} sq ft ${project.noun}${place}. About ${formatMoney(estimate.materialTotal)} in materials before labor.${topBit} Approximate averages, not a quote.`
  return text.length > 170 ? `${text.slice(0, 167)}...` : text
}

export function buildNarrative(input: EstimateInput, estimate: ComputedEstimate, shortId: string): string {
  const narrative = composeNarrative(input, estimate, shortId)
  const finish = finishSentence(input)
  return `${narrative}\n\n${finish}`
}

export function buildFaq(input: EstimateInput, estimate: ComputedEstimate): FaqItem[] {
  const project = projectMeta(input.projectType)
  const packaged = [...estimate.lines]
    .filter((line) => line.packages && line.packageLabel)
    .sort((a, b) => (b.packages ?? 0) - (a.packages ?? 0))[0]
  const wasteLines = estimate.lines.filter((line) => line.wasteFactor > 0).slice(0, 3)
  const questions: FaqItem[] = []
  if (packaged?.packages && packaged.packageLabel) {
    questions.push({
      question: `How many ${packaged.packageLabel} does this ${project.noun} need?`,
      answer: `About ${formatQty(packaged.packages)} ${packaged.packageLabel} of ${packaged.name.toLowerCase()}. That starts from ${formatQty(packaged.netQuantity)} ${packaged.unit} net, adds ${formatPercent(packaged.wasteFactor)} waste, and rounds up so you buy full ${packaged.packageLabel}. The billed quantity is ${formatQty(packaged.billedQuantity)} ${packaged.unit}.`,
    })
  }
  questions.push({
    question: "What waste factor is included?",
    answer:
      wasteLines.length > 0
        ? `Waste is set per material, not as one flat percent. ${wasteLines
            .map((line) => `${line.name} includes ${formatPercent(line.wasteFactor)}`)
            .join("; ")}. Exact-count items such as a sink or a toilet have no waste added. Packaging can still round a line up to the next box, sheet, or bundle.`
        : "This list is mostly counted items, so most lines have no waste percentage. Packaging still rounds some purchases up to the next whole unit.",
  })
  questions.push({
    question: "Does this include labor?",
    answer: `No. The ${formatMoney(estimate.materialTotal)} subtotal is materials only. Labor for this ${Math.round(estimate.floorArea).toLocaleString("en-US")} sq ft ${project.noun} is shown separately as ${formatMoney(estimate.laborLow)} to ${formatMoney(estimate.laborHigh)}, using a ${estimate.laborBasis} rate at the ${tierLabel[input.tier].toLowerCase()} tier. That range is a planning band, not a bid.`,
  })
  questions.push({
    question: `How does the ${estimate.regionLabel} adjustment change the price?`,
    answer:
      estimate.multiplier === 1
        ? "This estimate uses the national average, so the multiplier is 1.00. Choose another region if the project is in a market that usually prices above or below that average."
        : `Every non-overridden unit price is multiplied by ${estimate.multiplier} for the ${estimate.regionLabel} region. The material subtotal is ${formatMoney(estimate.materialTotal)}. Dividing that multiplier back out is about ${formatMoney(estimate.materialTotal / estimate.multiplier)} at the national file price, before cents rounding.`,
  })
  questions.push({
    question: "What is not included?",
    answer: excludedSentence(input),
  })
  questions.push({
    question: "Can I change the quantities?",
    answer:
      "Yes. Open the estimate in the workspace, edit any order quantity, swap a material or tier on a line, delete a line, or add one. The subtotal recalculates from the edited list. Publishing again creates a new page and leaves this one as it was.",
  })
  return [...questions, ...extraFaq(input, estimate, input.city + input.zip + input.variant)]
}

function sizeToken(input: EstimateInput, floorArea: number): string {
  if (input.projectType === "fence" || input.projectType === "retaining") {
    return `${Math.round(input.lengthFt)}-lin-ft`
  }
  if (input.projectType === "gutters") return `${Math.round(gutterLinearFeet(input))}-lin-ft`
  if (input.projectType === "windows") return `${windowUnits(input)}-units`
  return `${Math.round(floorArea)}-sq-ft`
}

function placePhrase(input: EstimateInput): string {
  if (input.city.trim() && input.state.trim()) return ` in ${input.city.trim()}, ${input.state.trim()}`
  return ""
}

function finishSentence(input: EstimateInput): string {
  const floor: Record<string, string> = {
    oak: "white oak",
    walnut: "walnut",
    "gray-tile": "gray tile",
    "white-tile": "white tile",
    carpet: "carpet",
    lvp: "light luxury vinyl",
    concrete: "polished concrete",
  }
  const wall: Record<string, string> = {
    "warm-white": "warm white",
    greige: "greige",
    sage: "sage",
    clay: "clay",
    navy: "navy",
    "soft-black": "soft black",
  }
  const parts = [`The preview shows ${floor[input.finishes.floor] ?? "the selected"} flooring and ${wall[input.finishes.wall] ?? "the selected"} walls.`]
  if (input.finishes.cabinet !== "none" && (input.projectType === "kitchen" || input.projectType === "bathroom")) {
    parts.push(`Cabinets in the preview are ${input.finishes.cabinet}.`)
  }
  parts.push("Preview colors do not change the prices. Prices follow the tier and the line items.")
  return parts.join(" ")
}

function excludedSentence(input: EstimateInput): string {
  const common =
    "Sales tax, delivery, demolition, permits, and installation are not in the material subtotal. Prices are approximate averages from the BuildItCost price file, not a supplier quote."
  const extra = extraExcluded(input)
  if (extra) return `${common} ${extra}`
  if (input.projectType === "roofing") {
    return `${common} ${input.tearOff ? "Tear-off and dump fees are called out as part of the work but are not priced as materials." : "This list assumes the deck is ready for new underlayment."} A cut-up roof or a second layer will need more waste than this simple gable.`
  }
  if (input.projectType === "deck") {
    return `${common} Footing sizes and beam spans here are rules of thumb. A ledger, flashing, and guards need a local check, and this is not a structural design.`
  }
  if (input.projectType === "basement") {
    return `${common} ${input.includeEgress ? "The egress line is the window unit only, not the well or the structural opening." : "No egress window is included."} Electrical counts are not a load calculation.`
  }
  if (input.projectType === "kitchen") {
    return `${common} Appliances, plumbing relocation, and electrical circuits are outside this material list.`
  }
  if (input.projectType === "bathroom") {
    return `${common} Moving the toilet, shower pan construction beyond the membrane, and glass sizing can change the fixture lines a lot.`
  }
  return common
}

export function tierWord(tier: Tier): string {
  return tierLabel[tier]
}
