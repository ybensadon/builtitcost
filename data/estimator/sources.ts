/**
 * Public pages the per-unit estimator cites. Every range in data/estimator/per-unit-ranges.ts points at one
 * of these ids. "retrieved" is the date the page was read and the figures were copied (America/Los_Angeles).
 * tests/estimator-sources.test.ts checks the shape; tests/estimator-source-urls.test.ts (network, opt-in)
 * fetches every URL and checks each quoted figure is still on the page. See docs/estimator/README.md.
 */
export interface EstimatorSource {
  id: string
  publisher: string
  title: string
  url: string
  /** ISO date the page was read. */
  retrieved: string
}

export const ESTIMATOR_SOURCES = [
  {
    id: "homeguide-roof-replacement",
    publisher: "HomeGuide",
    title: "How Much Does a Roof Replacement Cost? (2026)",
    url: "https://homeguide.com/costs/roof-replacement-cost",
    retrieved: "2026-12-13",
  },
  {
    id: "homeguide-paint-a-room",
    publisher: "HomeGuide",
    title: "How Much Does It Cost to Paint a Room? (2026)",
    url: "https://homeguide.com/costs/cost-to-paint-a-room",
    retrieved: "2026-12-13",
  },
  {
    id: "homeguide-flooring-installation",
    publisher: "HomeGuide",
    title: "How Much Does Flooring Installation Cost? (2026)",
    url: "https://homeguide.com/costs/flooring-installation-cost",
    retrieved: "2026-12-13",
  },
  {
    id: "homeguide-tile-floor",
    publisher: "HomeGuide",
    title: "How Much Does It Cost to Install a Tile Floor? (2026)",
    url: "https://homeguide.com/costs/cost-of-tile-flooring-and-installation",
    retrieved: "2026-12-31",
  },
] as const satisfies readonly EstimatorSource[]

export type EstimatorSourceId = (typeof ESTIMATOR_SOURCES)[number]["id"]

export function getEstimatorSource(id: string): EstimatorSource | undefined {
  return ESTIMATOR_SOURCES.find((source) => source.id === id)
}
