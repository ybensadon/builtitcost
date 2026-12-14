/** Alt for the site-wide share image at app/opengraph-image.png. */
export const SHARE_IMAGE_ALT =
  "BuildItCost: Count all costs before you spend a dime. Pick a project, then enter the size and your ZIP to see materials plus labor adjusted to your area, with a shopping list that already counts the waste."

/**
 * Default Open Graph / Twitter image for pages that set `openGraph` without
 * their own image file. Next does not merge a parent `opengraph-image` file
 * into a child `openGraph` object, so those pages must set `images` explicitly.
 */
export const defaultShareImages = [
  {
    url: "/opengraph-image.png",
    width: 1200,
    height: 630,
    alt: SHARE_IMAGE_ALT,
  },
]

/** Parent `/guides` opengraph-image, for glossary, checklists, and guide articles. */
export const guidesShareImages = [
  {
    url: "/guides/opengraph-image.png",
    width: 1200,
    height: 630,
    alt: "BuildItCost cost guides with the source named. Quantities you can check. Dollar figures only with a source.",
  },
]

/** Parent `/tools` opengraph-image, for calculators, financing, and resale pages. */
export const toolsShareImages = [
  {
    url: "/tools/opengraph-image.png",
    width: 1200,
    height: 630,
    alt: "BuildItCost calculators. Count yards, bags, boards, and boxes.",
  },
]

/** `/estimates` opengraph-image, for the library and individual estimate pages. */
export const estimatesShareImages = [
  {
    url: "/estimates/opengraph-image.png",
    width: 1200,
    height: 630,
    alt: "BuildItCost estimate library. A material list with the waste already counted.",
  },
]

/** `/methodology` opengraph-image. */
export const methodologyShareImages = [
  {
    url: "/methodology/opengraph-image.png",
    width: 1200,
    height: 630,
    alt: "How BuildItCost estimates. How a measurement becomes a material list.",
  },
]
