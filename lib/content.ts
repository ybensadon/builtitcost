import type { Tier } from "@/data/prices"
import { projectMeta, tierLabel } from "@/data/projects"
import { formatMoney, formatPercent, formatQty } from "@/lib/format"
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

export function hashString(value: string): number {
  let hash = 2166136261
  for (let i = 0; i < value.length; i++) {
    hash ^= value.charCodeAt(i)
    hash = Math.imul(hash, 16777619)
  }
  return hash >>> 0
}

export function buildSlug(input: EstimateInput, floorArea: number, shortId: string): string {
  const place = input.city.trim() && input.state.trim() ? locationSlug(input.city, input.state) : ""
  return [
    PROJECT_SLUG[input.projectType],
    `${Math.round(floorArea)}-sq-ft`,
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
  return `${area} sq ft ${tierLabel[input.tier].toLowerCase()} ${projectMeta(input.projectType).noun} material estimate${place}`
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
  const project = projectMeta(input.projectType)
  const variant = hashString(shortId || `${input.projectType}-${estimate.floorArea}`) % 3
  const area = Math.round(estimate.floorArea).toLocaleString("en-US")
  const place = placePhrase(input)
  const where = input.city.trim() && input.state.trim() ? `${input.city.trim()}, ${input.state.trim()}` : estimate.regionLabel
  const openers = [
    `This ${tierLabel[input.tier].toLowerCase()} ${project.noun} covers ${area} sq ft${place}.`,
    `A ${area} sq ft ${project.noun} at the ${tierLabel[input.tier].toLowerCase()} tier${place} needs the material list below.`,
    `For planning a ${tierLabel[input.tier].toLowerCase()} ${project.noun} of ${area} sq ft${place}, the quantities here are the ordering list.`,
  ]
  const topCategory = estimate.categories[0]
  const packaged = estimate.lines.find((line) => line.packages && line.packageLabel && line.packages > 1)
  const packageSentence = packaged
    ? ` One concrete count: ${formatQty(packaged.packages ?? 0)} ${packaged.packageLabel} of ${packaged.name.toLowerCase()}, after ${formatPercent(packaged.wasteFactor)} waste${packaged.billedQuantity !== packaged.orderQuantity ? " and full-package rounding" : ""}.`
    : ""
  const regionSentence =
    estimate.multiplier === 1
      ? " Prices sit on the national average, with no regional multiplier."
      : ` Unit prices include a ${estimate.multiplier}× ${estimate.regionLabel.toLowerCase()} adjustment, so the same list priced nationally would land near ${formatMoney(estimate.materialTotal / estimate.multiplier)}.`
  const labor = `Labor is not in that subtotal. A separate typical range for this size and tier is ${formatMoney(estimate.laborLow)} to ${formatMoney(estimate.laborHigh)}, figured per ${estimate.laborBasis}.`
  const finish = finishSentence(input)
  const excluded = excludedSentence(input)
  const second = [
    `Material subtotal is ${formatMoney(estimate.materialTotal)}.${topCategory ? ` ${topCategory.name} is the largest group at ${formatMoney(topCategory.total)}.` : ""}${packageSentence}`,
    `The material list totals ${formatMoney(estimate.materialTotal)}.${topCategory ? ` Most of that is ${topCategory.name.toLowerCase()} (${formatMoney(topCategory.total)}).` : ""}${packageSentence}`,
    `Add the lines and the materials come to ${formatMoney(estimate.materialTotal)}.${topCategory ? ` ${topCategory.name} leads the groups at ${formatMoney(topCategory.total)}.` : ""}${packageSentence}`,
  ]
  return [
    `${openers[variant]} It is written for ${where} and uses ${tierLabel[input.tier].toLowerCase()} product assumptions from the BuildItCost price file.${finish}`,
    `${second[variant]} ${regionSentence}`,
    `${labor} ${excluded}`,
  ].join("\n\n")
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
  return questions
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
