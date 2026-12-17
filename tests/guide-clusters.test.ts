import { describe, expect, it } from "vitest"
import { projectByGuideSlug, projectMeta } from "@/data/projects"
import { hubCopy } from "@/data/hub-copy"
import { RELATED_TYPES } from "@/data/related-types"
import { costHubsForGuide, getGuide, guideList } from "@/data/resources"
import { parseRichText } from "@/components/resources/rich-text"
import { guideFaqs } from "@/lib/guide-faq"
import type { Block } from "@/data/resources/types"

function textsFromBlocks(blocks: Block[]): string[] {
  const texts: string[] = []
  for (const block of blocks) {
    if (block.type === "p" || block.type === "h2" || block.type === "h3" || block.type === "note") texts.push(block.text)
    if (block.type === "ul") texts.push(...block.items)
    if (block.type === "table") {
      texts.push(block.caption, ...block.headers, ...block.rows.flat())
    }
  }
  return texts
}

function allGuideTexts(): { from: string; text: string }[] {
  const rows: { from: string; text: string }[] = []
  for (const guide of guideList) {
    rows.push({ from: `${guide.slug} description`, text: guide.description })
    rows.push({ from: `${guide.slug} dek`, text: guide.dek })
    for (const item of guide.faq) {
      rows.push({ from: `${guide.slug} FAQ ${item.question}`, text: item.answer })
    }
    for (const text of textsFromBlocks(guide.blocks)) {
      rows.push({ from: `${guide.slug} body`, text })
    }
  }
  for (const [type, copy] of Object.entries(hubCopy)) {
    for (const text of copy.paragraphs ?? []) rows.push({ from: `hub ${type}`, text })
    for (const block of copy.blocks ?? []) {
      if (block.type === "p" || block.type === "note") rows.push({ from: `hub ${type}`, text: block.text })
      if (block.type === "ul") for (const text of block.items) rows.push({ from: `hub ${type}`, text })
      if (block.type === "table") for (const row of block.rows) for (const text of row) rows.push({ from: `hub ${type}`, text })
    }
    for (const item of copy.faqs ?? []) rows.push({ from: `hub ${type} FAQ`, text: item.answer })
  }
  return rows
}

describe("guide refresh titles and answers", () => {
  it("keeps the concrete patio title and leads with both published ranges", () => {
    const guide = getGuide("concrete-patio-cost")!
    expect(guide.title).toBe("Concrete patio cost per sq ft, line by line")
    expect(guide.h1).toBe("Concrete patio cost")
    expect(guide.description.startsWith("Plain concrete patios cost $4–$12 or $5–$15")).toBe(true)
    expect(guide.blocks[0]).toMatchObject({ type: "p" })
    if (guide.blocks[0].type === "p") {
      expect(guide.blocks[0].text.startsWith("A plain concrete patio costs $4–$12")).toBe(true)
    }
    const questions = guide.faq.map((item) => item.question)
    expect(questions).toContain("How much does a concrete patio cost per square foot?")
    expect(questions).toContain("What does it cost to pour a concrete patio?")
    expect(questions).toContain("What is the average cost of a 10×10 or 12×12 patio?")
    expect(guide.related).toContain("paver-base-sand-and-cost")
    expect(costHubsForGuide(guide).map((item) => item.guideSlug)).toEqual(["concrete-slab-cost", "paver-patio-cost"])
  })

  it("puts cost in the asphalt vs. concrete title and H1", () => {
    const guide = getGuide("concrete-vs-asphalt-driveway")!
    expect(guide.title).toBe("Asphalt vs. concrete driveway: cost and lifespan")
    expect(guide.h1).toBe("Asphalt vs. concrete driveway cost")
    expect(guide.slug).toBe("concrete-vs-asphalt-driveway")
    expect(guide.faq.map((item) => item.question)).toContain("Is asphalt cheaper than concrete?")
    expect(guide.blocks.some((block) => block.type === "h2" && block.text === "Which is cheaper?")).toBe(true)
  })

  it("answers paver price per square foot on the patio hub and links the comparison guide", () => {
    const project = projectMeta("patio")
    expect(project.guideTitle).toBe("Paver patio cost per square foot")
    expect(project.guideSlug).toBe("paver-patio-cost")
    const copy = hubCopy.patio!
    expect(copy.heading).toBe("Paver patio cost per square foot")
    expect(copy.paragraphs.join(" ")).toContain("[[guide:concrete-vs-pavers]]")
    expect(copy.faqs?.some((item) => item.question === "How much does a paver patio cost per square foot?")).toBe(true)
    const faqs = guideFaqs("patio")
    expect(faqs[0]?.question).toBe("How much does a paver patio cost per square foot?")
    expect(faqs).toHaveLength(6)
  })
})

describe("internal-link clusters", () => {
  it("connects patio hubs to driveway and resolves every related slug", () => {
    expect(RELATED_TYPES.patio).toContain("driveway")
    for (const guide of guideList) {
      for (const slug of guide.related) {
        expect(getGuide(slug), `${guide.slug} related ${slug}`).toBeTruthy()
      }
    }
  })

  it("resolves every guide and hub token in articles and hub copy", () => {
    const tokens = allGuideTexts().filter((row) => row.text.includes("[["))
    expect(tokens.length).toBeGreaterThan(20)
    for (const row of tokens) {
      expect(() => parseRichText(row.text), row.from).not.toThrow()
      for (const part of parseRichText(row.text)) {
        if (part.kind === "link" && !part.external) {
          expect(part.href.startsWith("/"), `${row.from} ${part.href}`).toBe(true)
          expect(part.label.length).toBeGreaterThan(3)
        }
      }
    }
    expect(projectByGuideSlug("paver-patio-cost")?.type).toBe("patio")
    expect(parseRichText("See [[guide:concrete-vs-pavers]].")[1]).toMatchObject({
      kind: "link",
      href: "/guides/concrete-vs-pavers",
    })
    expect(parseRichText("See [[hub:paver-patio-cost]].")[1]).toMatchObject({
      kind: "link",
      href: "/paver-patio-cost",
      label: "Paver patio cost per square foot",
    })
  })
})
