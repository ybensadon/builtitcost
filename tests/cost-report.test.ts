import { describe, expect, it } from "vitest"
import { getGuide } from "@/data/resources"
import { costGuides } from "@/data/resources/guides-cost"
import { sourceById } from "@/data/resources/sources"
import { RICH_TOKEN } from "@/components/resources/rich-text"
import { reportDatasetNode } from "@/lib/jsonld"

const slug = "home-project-cost-report"

function allText(guide: NonNullable<ReturnType<typeof getGuide>>): string[] {
  const out: string[] = [guide.dek, ...guide.faq.map((item) => item.answer)]
  for (const block of guide.blocks) {
    if (block.type === "ul") out.push(...block.items)
    else if (block.type === "table") out.push(...block.rows.flat())
    else out.push(block.text)
  }
  return out
}

describe("home project cost report guide", () => {
  const guide = getGuide(slug)

  it("is published under the evergreen slug with the agreed title", () => {
    expect(guide).toBeDefined()
    expect(guide?.title).toBe("2027 Home Project Cost Statistics and Ranges")
    expect(costGuides.at(-1)?.slug).toBe(slug)
  })

  it("resolves every inline source and guide token", () => {
    if (!guide) throw new Error("missing guide")
    let sourceLinks = 0
    let guideLinks = 0
    for (const text of allText(guide)) {
      for (const token of text.match(RICH_TOKEN) ?? []) {
        const [, isGuide, id] = /^\[\[(guide:)?([a-z0-9-]+)/.exec(token) ?? []
        if (isGuide) {
          expect(getGuide(id), `guide ${id}`).toBeDefined()
          guideLinks += 1
        } else {
          expect(() => sourceById(id), `source ${id}`).not.toThrow()
          sourceLinks += 1
        }
      }
    }
    expect(sourceLinks).toBeGreaterThan(50)
    expect(guideLinks).toBeGreaterThan(20)
  })

  it("lists every source it links to in its Sources section", () => {
    if (!guide) throw new Error("missing guide")
    const listed = new Set(guide.sources)
    for (const text of allText(guide)) {
      for (const token of text.match(RICH_TOKEN) ?? []) {
        const [, isGuide, id] = /^\[\[(guide:)?([a-z0-9-]+)/.exec(token) ?? []
        if (!isGuide) expect(listed.has(id), id).toBe(true)
      }
    }
  })

  it("dates the cabinet source by its printed byline", () => {
    if (!guide) throw new Error("missing guide")
    expect(sourceById("homeguide-cabinets").published).toBe("September 19, 2023")
    const text = allText(guide).join("\n")
    expect(text).toContain("September 19, 2023")
    expect(text).not.toMatch(/2026 (cost )?article/)
  })

  it("does not print a figure the sources do not print for the 12×14 patio row", () => {
    if (!guide) throw new Error("missing guide")
    const text = allText(guide).join("\n")
    expect(text).not.toContain("$1,680")
    expect(text).not.toContain("$2,856")
    expect(text).toContain("$840–$5,900")
  })

  it("adds the Dataset node for this slug only", () => {
    if (!guide) throw new Error("missing guide")
    const node = reportDatasetNode(guide)
    expect(node["@type"]).toBe("Dataset")
    expect(node.url).toMatch(/\/guides\/home-project-cost-report$/)
    expect(node.datePublished).toBe("2026-12-05")
    expect(node.dateModified).toBe("2026-12-05")
    expect(node.temporalCoverage).toBe("2023-09/2026-12")
    expect(node.isBasedOn).toHaveLength(guide.sources.length)
    expect(node.isBasedOn.every((url) => url.startsWith("https://"))).toBe(true)
    expect(JSON.stringify(node)).not.toContain("license")
    expect(JSON.stringify(node)).not.toContain("distribution")
  })
})
