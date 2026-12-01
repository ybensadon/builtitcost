import { money } from "@/lib/format"
import type { EstimateLine } from "@/lib/types"

/** Reduce the buy quantity by what is already on hand. Prices stay the line's unit price. */
export function applyOwned(line: EstimateLine, owned: number): EstimateLine {
  const have = Number.isFinite(owned) ? Math.max(0, owned) : 0
  if (have <= 0) return line
  if (line.packages != null && line.packageCoverage && line.packageCoverage > 0) {
    const buyPackages = Math.max(0, line.packages - have)
    const billed = buyPackages * line.packageCoverage
    return { ...line, packages: buyPackages, billedQuantity: round2(billed), lineTotal: money(billed * line.unitPrice) }
  }
  const buy = Math.max(0, line.billedQuantity - have)
  return { ...line, billedQuantity: round2(buy), orderQuantity: round2(buy), lineTotal: money(buy * line.unitPrice) }
}

export function adjustedTotal(lines: EstimateLine[], owned: Record<string, number>): number {
  return money(lines.reduce((sum, line) => sum + applyOwned(line, owned[line.id] ?? 0).lineTotal, 0))
}

function round2(value: number): number {
  return Math.round(value * 100) / 100
}
