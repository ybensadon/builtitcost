import { describe, expect, it } from "vitest"
import { organizationLd, organizationNode } from "@/lib/jsonld"
import {
  defaultShareImages,
  estimatesShareImages,
  guidesShareImages,
  methodologyShareImages,
  SHARE_IMAGE_ALT,
  toolsShareImages,
} from "@/lib/share-image"
import { SITE_NAME, siteUrl } from "@/lib/site"

describe("Organization JSON-LD", () => {
  it("points the logo at the square mark, not the share card", () => {
    const logo = `${siteUrl()}/logo-512.png`
    expect(organizationNode()).toEqual({
      "@type": "Organization",
      name: SITE_NAME,
      url: siteUrl(),
      logo,
    })
    expect(organizationLd()).toEqual({
      "@context": "https://schema.org",
      "@type": "Organization",
      name: SITE_NAME,
      url: siteUrl(),
      logo,
    })
    expect(logo.endsWith("/logo-512.png")).toBe(true)
    expect(logo).not.toContain("opengraph-image")
    expect(logo).not.toContain("og-share")
  })
})

describe("default share image", () => {
  it("points at the file-convention opengraph image with the published alt", () => {
    expect(defaultShareImages).toEqual([
      { url: "/opengraph-image.png", width: 1200, height: 630, alt: SHARE_IMAGE_ALT },
    ])
  })
})

describe("section share images", () => {
  it("points each section at a static 1200x630 PNG", () => {
    const sections = [
      ["/guides/opengraph-image.png", guidesShareImages],
      ["/tools/opengraph-image.png", toolsShareImages],
      ["/estimates/opengraph-image.png", estimatesShareImages],
      ["/methodology/opengraph-image.png", methodologyShareImages],
    ] as const
    for (const [url, images] of sections) {
      expect(images).toHaveLength(1)
      expect(images[0]).toMatchObject({ url, width: 1200, height: 630 })
      expect(images[0].alt.length).toBeGreaterThan(20)
    }
  })
})
