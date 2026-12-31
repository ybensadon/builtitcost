import type { Tier } from "@/data/prices"
import { jobLabel, projectMeta, tierLabel } from "@/data/projects"
import { formatMoney, formatPercent, formatQty, lowerName } from "@/lib/format"
import { gutterLinearFeet, windowUnits } from "@/lib/job-metrics"
import { composeNarrative, extraExcluded, extraFaq } from "@/lib/project-copy"
import { packageNoun } from "@/lib/waste-copy"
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

export type ContentEstimate = Pick<ComputedEstimate, "floorArea" | "laborQuantity" | "materialTotal" | "laborLow" | "laborHigh"> & {
  lines?: ComputedEstimate["lines"]
}

export const TITLE_MAX = 60
export const META_MIN = 140
export const META_MAX = 155

const TIER_TITLE: Record<Tier, string> = { budget: "Budget", midrange: "Mid-range", premium: "Premium" }

export function buildSlug(input: EstimateInput, estimate: ContentEstimate, shortId: string): string {
  const place = input.city.trim() && input.state.trim() ? locationSlug(input.city, input.state) : ""
  return [
    PROJECT_SLUG[input.projectType],
    sizeToken(input, estimate),
    input.tier === "midrange" ? "mid-range" : input.tier,
    place,
    shortId,
  ]
    .filter(Boolean)
    .join("-")
}

/**
 * Item names for a title, richest first. The builder picks the first one that
 * keeps the whole title within 60 characters.
 */
function titleItems(input: EstimateInput): string[] {
  const noun = jobLabel(input.projectType, input.variant)
  const stripped = noun.replace(/ replacement$/, "")
  switch (input.projectType) {
    case "concrete":
      return [noun, "concrete slab"]
    case "fence":
      return [noun, "wood fence"]
    case "gutters":
    case "siding":
    case "decking":
    case "counters":
      return [stripped, stripped.split(" ").slice(-2).join(" ")]
    case "closet":
      return [noun, "closet"]
    case "office":
      return [noun, "home office"]
    case "backsplash":
      return ["tile backsplash"]
    case "patio":
      return ["paver patio"]
    default:
      return [noun]
  }
}

function round(value: number): number {
  return Math.round(value)
}

/** The quantity this page actually prices, as a short phrase. Empty when no size adds meaning. */
function titleSize(input: EstimateInput, estimate: ContentEstimate): string {
  switch (input.projectType) {
    case "fence":
    case "retaining":
    case "closet":
      return `${round(input.lengthFt)} ft`
    case "gutters":
      return `${round(gutterLinearFeet(input))} ft`
    case "windows":
      return `${windowUnits(input)} units`
    case "vanity":
      return ""
    case "backsplash":
      return `${round(estimate.laborQuantity)} sq ft of tile`
    case "counters":
      return `${round(estimate.laborQuantity)} sq ft`
    case "cabinets":
      return `${cabinetDoorCount(estimate)} doors`
    default: {
      const rect = round(input.lengthFt) * round(input.widthFt)
      if (rect > 0 && Math.abs(rect - estimate.floorArea) <= Math.max(2, estimate.floorArea * 0.03)) {
        return `${round(input.lengthFt)}×${round(input.widthFt)} ft`
      }
      return `${round(estimate.floorArea).toLocaleString("en-US")} sq ft`
    }
  }
}

/** Doors on the page's door line. Drawer fronts are a separate line and are not counted here. */
function cabinetDoorCount(estimate: ContentEstimate): number {
  const doors = estimate.lines?.find((line) => line.id === "doors")
  return round(doors ? doors.netQuantity : estimate.laborQuantity)
}

function placeShort(input: EstimateInput): string {
  return input.city.trim() && input.state.trim() ? `${input.city.trim()}, ${input.state.trim()}` : ""
}

export function buildTitle(input: EstimateInput, estimate: ContentEstimate): string {
  const tier = TIER_TITLE[input.tier]
  const size = titleSize(input, estimate)
  const sizes = [size, size.replace(/ of tile$/, ""), ""].filter((value, index, all) => all.indexOf(value) === index)
  const place = placeShort(input)
  const items = titleItems(input)
  const make = (item: string, shownSize: string) => [`${tier} ${item}`, shownSize, place].filter(Boolean).join(", ")
  for (const shownSize of sizes) {
    for (const item of items) {
      const title = make(item, shownSize)
      if (title.length <= TITLE_MAX) return title
    }
  }
  const plain = `${tier} ${items[items.length - 1]}`
  return plain.length <= TITLE_MAX ? plain : plain.slice(0, TITLE_MAX).replace(/\s+\S*$/, "")
}

/** Money for a meta line: whole dollars only. */
function whole(n: number): string {
  return formatMoney(Math.round(n), 0)
}

/**
 * 140 to 155 characters, never cut mid-sentence and never ended with "...".
 * Tries wordings from the most to the least detailed and keeps the first that fits.
 */
export function buildMetaDescription(input: EstimateInput, estimate: ContentEstimate & { lines?: ComputedEstimate["lines"] }): string {
  const tier = TIER_TITLE[input.tier].toLowerCase()
  const item = titleItems(input)[0]
  const size = titleSize(input, estimate)
  const place = placeShort(input)
  const mat = whole(estimate.materialTotal)
  const labor = `${whole(estimate.laborLow)}–${whole(estimate.laborHigh)}`
  const top = estimate.lines ? [...estimate.lines].sort((a, b) => b.lineTotal - a.lineTotal)[0] : undefined
  const leads = [
    `${TIER_TITLE[input.tier]} ${item} materials list${size ? ` for ${size}` : ""}${place ? ` in ${place}` : ""}.`,
    `${TIER_TITLE[input.tier]} ${item} materials list${place ? ` for ${place}` : ""}.`,
    `Itemized ${tier} ${item} materials${size ? `, ${size}` : ""}${place ? `, ${place}` : ""}.`,
    `${TIER_TITLE[input.tier]} ${item}${size ? `, ${size}` : ""}${place ? `, ${place}` : ""}.`,
  ]
  const tails = [
    ` About ${mat} before labor, with waste and package rounding on every line. Labor ${labor} is separate. Not a quote.`,
    ` About ${mat} before labor, with waste and package rounding on every line. Not a quote.`,
    ` About ${mat} in materials, with waste counted per line. Labor, ${labor}, is a separate range. Not a quote.`,
    ` About ${mat} in materials before labor, which is a separate ${labor} range. Planning averages, not a quote.`,
    ` About ${mat} before labor, with waste counted on every line. Planning averages, not a quote.`,
    ` About ${mat} in materials, with waste counted on every line and labor kept apart. Not a quote.`,
    ` About ${mat} before labor, with waste counted per line and labor kept separate. Not a quote.`,
    ` About ${mat} before labor. Waste is counted on every line, and labor is a separate range. Not a quote.`,
    ` About ${mat} before labor, with waste counted per line. Not a quote.`,
  ]
  const pool: string[] = []
  for (const lead of leads) for (const tail of tails) pool.push(`${lead}${tail}`)
  const fits = (text: string) => text.length >= META_MIN && text.length <= META_MAX
  const found = pool.find(fits)
  if (found) return found
  if (top) {
    for (const base of pool) {
      if (base.length > META_MAX) continue
      const extra = ` Largest line: ${lowerName(top.name)}, ${whole(top.lineTotal)}.`
      if (fits(base + extra)) return base + extra
    }
  }
  const under = pool.filter((text) => text.length <= META_MAX).sort((a, b) => b.length - a.length)[0]
  if (under) return under
  return pool.map((text) => text.slice(0, text.lastIndexOf(". ", META_MAX - 1) + 1)).filter(Boolean).sort((a, b) => b.length - a.length)[0] ?? pool[0]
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
      answer: `About ${formatQty(packaged.packages)} ${packageNoun(packaged.packageLabel, packaged.packages)} of ${lowerName(packaged.name)}. That starts from ${formatQty(packaged.netQuantity)} ${packaged.unit} net, adds ${formatPercent(packaged.wasteFactor)} waste, and rounds up so you buy full ${packaged.packageLabel}. The billed quantity is ${formatQty(packaged.billedQuantity)} ${packaged.unit}.`,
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
    answer: estimate.laborSource
      ? `The installed total is ${formatMoney(estimate.materialTotal + estimate.laborLow)}–${formatMoney(estimate.materialTotal + estimate.laborHigh)}, materials plus labor. Materials alone are ${formatMoney(estimate.materialTotal)}. Labor for this ${project.noun} is ${formatMoney(estimate.laborLow)} to ${formatMoney(estimate.laborHigh)}, per ${estimate.laborBasis}. That labor range is the published band from ${estimate.laborSource.label}, not a bid.`
      : `The installed total is ${formatMoney(estimate.materialTotal + estimate.laborLow)}–${formatMoney(estimate.materialTotal + estimate.laborHigh)}, materials plus labor. Materials alone are ${formatMoney(estimate.materialTotal)}. Labor for this ${project.noun} is ${formatMoney(estimate.laborLow)} to ${formatMoney(estimate.laborHigh)}, at the ${tierLabel[input.tier].toLowerCase()} rate per ${estimate.laborBasis}.`,
  })
  questions.push({
    question: estimate.regionId === "national" || estimate.multiplier === 1 ? "How does the regional factor change the price?" : `How does the ${estimate.regionLabel} factor change the price?`,
    answer:
      estimate.multiplier === 1
        ? "This estimate uses the national average, so the regional factor is 1.00. Choose another region if the project is in a market that usually prices above or below that average."
        : `Every non-overridden unit price is multiplied by ${estimate.multiplier} for the ${estimate.regionLabel} region. That factor is an AI-assisted planning figure, not a local price. The material subtotal is ${formatMoney(estimate.materialTotal)}. Dividing the factor back out gives about ${formatMoney(estimate.materialTotal / estimate.multiplier)} at the national file price.`,
  })
  questions.push({
    question: "What is not included?",
    answer: excludedSentence(input),
  })
  questions.push({
    question: "Can I change the quantities?",
    answer:
      "Yes. Open the estimate in the workspace, edit any order quantity, swap a material or tier on a line, delete a line, or add one. The subtotal recalculates from the edited list. Publishing a changed version creates a new page and leaves this one as it was.",
  })
  return [...questions, ...extraFaq(input, estimate, input.city + input.zip + input.variant)]
}

function sizeToken(input: EstimateInput, estimate: ContentEstimate): string {
  switch (input.projectType) {
    case "fence":
    case "retaining":
      return `${Math.round(input.lengthFt)}-lin-ft`
    case "gutters":
      return `${Math.round(gutterLinearFeet(input))}-lin-ft`
    case "windows":
      return `${windowUnits(input)}-units`
    case "counters":
    case "backsplash":
      return `${Math.round(estimate.laborQuantity)}-sq-ft`
    case "cabinets":
      return `${cabinetDoorCount(estimate)}-doors`
    case "vanity":
      return ""
    default:
      return `${Math.round(estimate.floorArea)}-sq-ft`
  }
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
