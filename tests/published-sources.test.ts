import { describe, expect, it } from "vitest"
import { sourceById } from "@/data/resources/sources"
import { normalizeForMatch } from "@/lib/estimator/source-text"

/**
 * Quoted phrases from the HomeGuide pages read December 14, 2026 (saved copies).
 * Same check as tests/estimator-sources.test.ts: every dollar in the row appears in a quoted phrase.
 */
const ROWS: { id: string; url: string; published: string; accessed: string; evidence: string[]; amounts: number[] }[] = [
  {
    id: "homeguide-laundry-remodel",
    url: "https://homeguide.com/costs/laundry-room-remodel-cost",
    published: "January 8, 2025 (page title says 2026)",
    accessed: "December 14, 2026",
    evidence: [
      "A minor remodel costs $1,500 to $5,000 for basic upgrades like paint and new appliances.",
      "An average laundry room remodel costs $5,000 to $15,000, including new flooring and cabinets.",
      "Major remodel $15,000 – $30,000+",
      "Remodeling costs average $140 to $250 per square foot",
      "Closet / small laundry room 10 – 30 $1,400 – $7,500",
      "A new washer and dryer set costs $1,000 and $2,300",
    ],
    amounts: [1500, 5000, 15000, 30000, 140, 250, 1400, 7500, 1000, 2300],
  },
  {
    id: "homeguide-concrete-slab",
    url: "https://homeguide.com/costs/concrete-slab-cost",
    published: "February 3, 2026",
    accessed: "December 14, 2026",
    evidence: [
      "A concrete slab costs $6 to $12 per square foot on average installed, or $5,400 to $10,800 to pour a 30'x30' slab.",
      "Concrete materials cost $3 to $7 per square foot.",
      "A 4 inch slab is $6 – $8 per square foot installed.",
      "A 6 inch slab is $8 – $10 per square foot installed.",
      "40x40 1,600 $9,600 – $19,200",
      "which can cover 81 square feet of a 4-inch slab.",
    ],
    amounts: [6, 12, 5400, 10800, 3, 7, 8, 10, 9600, 19200],
  },
  {
    id: "homeguide-concrete-driveway",
    url: "https://homeguide.com/costs/concrete-driveway-cost",
    published: "June 3, 2025",
    accessed: "December 14, 2026",
    evidence: [
      "A concrete driveway costs $6 to $15 per square foot or $2,400 to $8,600 total on average for a 2-car driveway.",
      "Standard $6 – $10 Plain gray concrete slab",
      "Slab thickness: Standard 4-inch thickness costs $6 to $15 per square foot, while 6-inch depth—recommended for heavy vehicles—costs $8 to $20 per square foot.",
      "Removing an old driveway adds $2 to $6 per square foot on average.",
      "Professional grading costs $3 to $8 per square foot",
      "permits costing $50 to $200",
      "A stained concrete driveway costs $8 to $25 per square foot",
      "A stamped concrete driveway costs $8 to $26 per square foot",
      "Concrete sealing costs $1 to $3 per square foot",
      "Steel reinforcement adds $1 to $3 per square foot",
    ],
    amounts: [6, 15, 2400, 8600, 10, 8, 20, 2, 3, 50, 200, 25, 26, 1],
  },
  {
    id: "homeguide-drywall",
    url: "https://homeguide.com/costs/drywall-installation-cost",
    published: "September 8, 2025 (page title says 2026)",
    accessed: "December 14, 2026",
    evidence: [
      "Drywall installation costs $1.50 to $3.50 per square foot of wall surface or $30 to $70 per sheet, including labor and materials for hanging, taping, and finishing.",
      "The cost to install a drywall ceiling is $1.50 to $3.80 per square foot.",
      "Taping and mudding drywall costs $0.35 to $1.10 per square foot.",
      "12' x 12' Bedroom 380 – 530 $580 – $1,800",
      "Most homeowners spend $1,000 to $3,000 on their drywall project.",
      "Level 4 $1.70 – $3.20",
      "Level 5 $1.75 – $3.50",
    ],
    amounts: [1.5, 3.5, 30, 70, 3.8, 0.35, 1.1, 580, 1800, 1000, 3000, 1.7, 3.2, 1.75],
  },
]

function moneyForms(value: number): string[] {
  const forms = new Set<string>(["$" + value.toLocaleString("en-US", { maximumFractionDigits: 2 })])
  if (Number.isInteger(value)) forms.add("$" + value.toFixed(2))
  else forms.add("$" + value.toFixed(2))
  return [...forms]
}

describe("HomeGuide pages read December 14, 2026", () => {
  it("registers each source with the page date and the date it was read", () => {
    for (const row of ROWS) {
      const source = sourceById(row.id)
      expect(source.url).toBe(row.url)
      expect(source.published).toBe(row.published)
      expect(source.accessed).toBe(row.accessed)
    }
  })

  it("keeps every cited dollar inside a quoted phrase from that page", () => {
    for (const row of ROWS) {
      const text = normalizeForMatch(row.evidence.join(" "))
      for (const amount of row.amounts) {
        expect(
          moneyForms(amount).some((form) => text.includes(form)),
          `${row.id} $${amount}`,
        ).toBe(true)
      }
      for (const phrase of row.evidence) expect(phrase.trim().length).toBeGreaterThan(10)
    }
  })
})
