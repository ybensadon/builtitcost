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

/** "1 sets" becomes "1 set"; "2 sets" stays. Handles -ies, -es and "12-ft boards". */
export function singularize(label: string): string {
  if (/\b(lb|sq ft|ft)$/.test(label)) return label
  if (/ies$/.test(label)) return label.replace(/ies$/, "y")
  if (/(ches|shes|xes|sses)$/.test(label)) return label.replace(/es$/, "")
  if (/s$/.test(label)) return label.replace(/s$/, "")
  return label
}

export function packageNoun(label: string, count: number): string {
  const one = Math.abs(count - 1) < 0.05
  return one ? singularize(label) : label
}

/** "Buy 1 set" / "Buy 2 sets". */
export function buyPackages(count: number, label: string): string {
  return `${formatQty(count)} ${packageNoun(label, count)}`
}
