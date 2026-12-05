import { describe, expect, it } from "vitest"
import { projectByGuideSlug } from "@/data/projects"
import { getGuide } from "@/data/resources"
import { sourceById } from "@/data/resources/sources"
import { parseRichText, RICH_TOKEN } from "@/components/resources/rich-text"

const sourceId = "homeguide-patio"
const guideSlug = "concrete-vs-pavers"
const hubSlug = "paver-patio-cost"

describe("combined rich text tokens", () => {
  const source = sourceById(sourceId)
  const guide = getGuide(guideSlug)
  const hub = projectByGuideSlug(hubSlug)

  it("matches every token form, including hub links and custom labels", () => {
    const sample = [
      `[[${sourceId}]]`,
      `[[${sourceId}|Patio guide]]`,
      `[[guide:${guideSlug}]]`,
      `[[guide:${guideSlug}|Compare patios]]`,
      `[[hub:${hubSlug}]]`,
      `[[hub:${hubSlug}|Paver hub]]`,
    ].join(" ")
    expect(sample.match(RICH_TOKEN)).toEqual([
      `[[${sourceId}]]`,
      `[[${sourceId}|Patio guide]]`,
      `[[guide:${guideSlug}]]`,
      `[[guide:${guideSlug}|Compare patios]]`,
      `[[hub:${hubSlug}]]`,
      `[[hub:${hubSlug}|Paver hub]]`,
    ])
  })

  it("resolves plain and labeled source, guide, and hub tokens", () => {
    if (!guide || !hub) throw new Error("missing fixture")
    const text = `Before [[${sourceId}]] [[${sourceId}|Patio guide]] [[guide:${guideSlug}]] [[guide:${guideSlug}|Compare patios]] [[hub:${hubSlug}]] [[hub:${hubSlug}|Paver hub]] after.`
    expect(parseRichText(text)).toEqual([
      { kind: "text", text: "Before " },
      { kind: "link", href: source.url, label: source.name, external: true },
      { kind: "text", text: " " },
      { kind: "link", href: source.url, label: "Patio guide", external: true },
      { kind: "text", text: " " },
      { kind: "link", href: `/guides/${guide.slug}`, label: guide.title },
      { kind: "text", text: " " },
      { kind: "link", href: `/guides/${guide.slug}`, label: "Compare patios" },
      { kind: "text", text: " " },
      { kind: "link", href: `/${hub.guideSlug}`, label: hub.guideTitle },
      { kind: "text", text: " " },
      { kind: "link", href: `/${hub.guideSlug}`, label: "Paver hub" },
      { kind: "text", text: " after." },
    ])
  })

  it("throws for an unknown source, guide, or hub, with or without a label", () => {
    expect(() => parseRichText("[[no-such-source]]")).toThrow(/Unknown source no-such-source/)
    expect(() => parseRichText("[[no-such-source|Missing]]")).toThrow(/Unknown source no-such-source/)
    expect(() => parseRichText("[[guide:no-such-guide]]")).toThrow(/Unknown guide no-such-guide/)
    expect(() => parseRichText("[[guide:no-such-guide|Missing]]")).toThrow(/Unknown guide no-such-guide/)
    expect(() => parseRichText("[[hub:no-such-hub]]")).toThrow(/Unknown hub no-such-hub/)
    expect(() => parseRichText("[[hub:no-such-hub|Missing]]")).toThrow(/Unknown hub no-such-hub/)
  })
})
