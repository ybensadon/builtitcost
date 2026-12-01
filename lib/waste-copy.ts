import { formatQty } from "@/lib/format"
import type { EstimateLine } from "@/lib/types"

export function displayUnit(unit: string): string {
  if (unit === "lin ft") return "linear ft"
  return unit
}

/** Plain sentence from the line the estimator already computed. */
export function wasteSentence(line: EstimateLine): string {
  const percent = Math.round(line.wasteFactor * 100)
  if (line.packages != null && line.packageCoverage && line.packageLabel) {
    const measured = line.netQuantity / line.packageCoverage
    const noun = packageNoun(line.packageLabel, line.packages)
    const measuredNoun = packageNoun(line.packageLabel, measured)
    const measuredLabel = `${formatQty(measured)} ${measuredNoun}`
    const buyLabel = `${formatQty(line.packages)} ${noun}`
    if (percent <= 0) return `You need ${measuredLabel}, with no waste on this line, so buy ${buyLabel}`
    return `${measuredLabel} + ${percent}% for cuts, so buy ${buyLabel}`
  }
  const unit = displayUnit(line.unit)
  const need = `${formatQty(line.netQuantity)} ${unit}`
  const buy = `${formatQty(line.billedQuantity)} ${unit}`
  if (percent <= 0) return `You need ${need}, with no waste on this line, so buy ${buy}`
  return `${need} + ${percent}% for cuts, so buy ${buy}`
}

export function buyLabel(line: EstimateLine): string {
  if (line.packages != null && line.packageLabel) {
    return `${formatQty(line.packages)} ${packageNoun(line.packageLabel, line.packages)}`
  }
  return `${formatQty(line.billedQuantity)} ${displayUnit(line.unit)}`
}

const singular: Record<string, string> = {
  pieces: "piece",
  boxes: "box",
  bags: "bag",
  rolls: "roll",
  sticks: "stick",
  sinks: "sink",
  sheets: "sheet",
  bundles: "bundle",
  doors: "door",
  gallons: "gallon",
}

function packageNoun(label: string, count: number): string {
  const one = Math.abs(count - 1) < 0.05
  if (one && singular[label]) return singular[label]
  return label
}
