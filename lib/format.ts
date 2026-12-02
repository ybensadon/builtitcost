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

/**
 * Unit prices are planning figures. Show them without cents once they are
 * large enough that cents add false precision. Cent math stays internal, so a
 * line total can differ slightly from the displayed price times the quantity.
 */
export function formatUnitPrice(n: number): string {
  const value = Number.isFinite(n) ? n : 0
  if (value >= 20) return formatMoney(Math.round(value), 0)
  if (value >= 5) return formatMoney(Math.round(value * 2) / 2)
  return formatMoney(value, 2)
}

const KEEP_UPPER = new Set(["PT", "OSB", "PVC", "LVP", "MDF", "GFCI", "AFCI", "HVAC", "LED", "UV", "ABS", "HDPE", "EPS", "XPS", "R-13", "R-19", "R-30", "No."])

/** Lowercase a material name for use inside a sentence, keeping acronyms and "No. 2" intact. */
export function lowerName(name: string): string {
  return name
    .split(" ")
    .map((word) => {
      const bare = word.replace(/[,.;:)]+$/, "")
      if (KEEP_UPPER.has(bare) || KEEP_UPPER.has(word)) return word
      if (/^\(?[A-Z]{2,}[A-Z0-9-]*$/.test(bare)) return word
      return word.toLowerCase()
    })
    .join(" ")
}
