export function money(n: number): number {
  if (!Number.isFinite(n)) return 0
  return Math.round((n + Number.EPSILON) * 100) / 100
}

export function formatMoney(n: number, digits?: number): string {
  const value = Number.isFinite(n) ? n : 0
  const fraction = digits ?? (Math.abs(value - Math.round(value)) < 0.005 ? 0 : 2)
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: fraction,
    maximumFractionDigits: fraction,
  }).format(value)
}

export function formatQty(n: number): string {
  if (!Number.isFinite(n)) return "0"
  const rounded = Math.round(n * 10) / 10
  if (Math.abs(rounded - Math.round(rounded)) < 0.05) return String(Math.round(rounded))
  return rounded.toFixed(1)
}

export function formatPercent(fraction: number): string {
  return `${Math.round(fraction * 100)}%`
}

export function plural(count: number, word: string): string {
  const rounded = Math.round(count)
  return `${rounded} ${word}${rounded === 1 ? "" : "s"}`
}
