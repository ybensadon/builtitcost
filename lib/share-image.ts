/** Alt for the site-wide share image at app/opengraph-image.png. */
export const SHARE_IMAGE_ALT =
  "BuildItCost: Count the materials before you spend a dime. Pick a project, tell us the size and your city, and get a shopping list with the waste already counted, plus a planning price."

/**
 * Default Open Graph / Twitter image for pages that set `openGraph` without
 * their own image file. Next does not merge a parent `opengraph-image` file
 * into a child `openGraph` object, so those pages must set `images` explicitly.
 * Routes with their own `opengraph-image.tsx` should not use this.
 */
export const defaultShareImages = [
  {
    url: "/opengraph-image.png",
    width: 1200,
    height: 630,
    alt: SHARE_IMAGE_ALT,
  },
]

/** Parent `/guides` opengraph-image, for glossary and checklists. */
export const guidesShareImages = [
  {
    url: "/guides/opengraph-image",
    width: 1200,
    height: 630,
    alt: "BuildItCost cost guides",
  },
]

/** Parent `/tools` opengraph-image, for financing and resale-value pages. */
export const toolsShareImages = [
  {
    url: "/tools/opengraph-image",
    width: 1200,
    height: 630,
    alt: "BuildItCost calculators",
  },
]
