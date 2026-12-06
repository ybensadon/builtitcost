import { money } from "@/lib/format"

/** A blank or non-positive size should not silently fall back to the typical kitchen (or any default). */
export function parseQuoteSize(sizeText: string): number | null {
  const text = sizeText.trim()
  if (text === "") return null
  const value = Number(text)
  if (!Number.isFinite(value) || value <= 0) return null
  return value
}

export type QuoteScope = "both" | "materials" | "labor" | "unspecified"
export type QuoteBand = "installed" | "materials" | "labor"
export type QuoteStatus = "below" | "within" | "above"

export interface QuoteCheck {
  status: QuoteStatus
  low: number
  high: number
  band: QuoteBand
}

/** Place a quoted total against the materials subtotal and the separate labor range. */
export function quoteCheck(
  quote: number,
  material: number,
  laborLow: number,
  laborHigh: number,
  scope: QuoteScope,
): QuoteCheck {
  const band: QuoteBand = scope === "materials" ? "materials" : scope === "labor" ? "labor" : "installed"
  const low = band === "materials" ? material : band === "labor" ? laborLow : money(material + laborLow)
  const high = band === "materials" ? material : band === "labor" ? laborHigh : money(material + laborHigh)
  const status: QuoteStatus = quote < low - 0.005 ? "below" : quote > high + 0.005 ? "above" : "within"
  return { status, low, high, band }
}

export const QUOTE_CHECKLIST: { title: string; detail: string }[] = [
  {
    title: "Materials, with a unit",
    detail: "Per foot, per yard, per square foot, or a lump sum that names what it contains.",
  },
  {
    title: "Labor, written apart from materials",
    detail: "If labor is buried in one number, you cannot tell the crew from the materials.",
  },
  {
    title: "Waste",
    detail: "A quantity that matches the net measurement with nothing extra is tight. A materials list here adds waste per material, then rounds up to a full package.",
  },
  {
    title: "Permits, and who pulls them",
    detail: "The fee and the person responsible should be named, or listed as excluded.",
  },
  {
    title: "Exclusions",
    detail: "Haul-away, the old fence or cabinets, furniture moving, and a sink reconnect are easy to leave off.",
  },
]

export const QUOTE_RED_FLAGS: { title: string; detail: string }[] = [
  {
    title: "The cheap bid describes a thinner job",
    detail: "Compare bids only after they name the same scope. The lowest number is often the one that left something out.",
  },
  {
    title: "Labor is not its own line",
    detail: "A single total can hide whether the price is the material or the crew.",
  },
  {
    title: "No waste on a material that needs it",
    detail: "Tile, boards, shingles, and concrete usually need an allowance above the net quantity.",
  },
  {
    title: "The last payment is due before the work is done",
    detail: "The payment schedule belongs in the quote.",
  },
  {
    title: "A small job is priced only per foot",
    detail: "Short work often has a minimum charge. A per-foot price with no minimum can be a different offer than it looks.",
  },
]
