import fs from "node:fs"
import path from "node:path"
import { describe, expect, it } from "vitest"
import { toolList } from "@/data/resources/tools"

describe("tool page layout rule", () => {
  const page = fs.readFileSync(path.join(process.cwd(), "app/tools/[slug]/page.tsx"), "utf8")

  it("renders the diagram after the form and Result grid, never above it", () => {
    const calc = page.indexOf("<ToolCalculator")
    const diagram = page.indexOf("<ToolDiagram")
    expect(calc).toBeGreaterThan(-1)
    expect(diagram).toBeGreaterThan(calc)
  })

  it("skips the diagram only for the kitchen remodel cost calculator", () => {
    const none = toolList.filter((tool) => tool.diagram === "none").map((tool) => tool.slug)
    expect(none).toEqual(["kitchen-remodel-cost-calculator"])
  })

  it("keeps the form's grid items top-aligned so labels are not stretched", () => {
    const source = fs.readFileSync(path.join(process.cwd(), "components/resources/tool-calculator.tsx"), "utf8")
    expect(source).toContain("lg:items-start")
    expect(source).toContain("content-start")
  })

  it("keeps selected option text from covering the select chevron", () => {
    const css = fs.readFileSync(path.join(process.cwd(), "app/globals.css"), "utf8")
    const selectBlock = css.slice(css.indexOf("  select {"), css.indexOf("  a:focus-visible"))
    expect(selectBlock).toContain("text-overflow: ellipsis")
    expect(selectBlock).toContain("overflow: hidden")
    expect(selectBlock).toContain("padding-right:")
  })

  it("does not print a visible Canonical line on tool pages, and keeps the metadata canonical", () => {
    const files = [
      "app/tools/[slug]/page.tsx",
      "app/tools/financing-calculator/page.tsx",
      "app/tools/remodel-roi/page.tsx",
    ]
    for (const file of files) {
      const source = fs.readFileSync(path.join(process.cwd(), file), "utf8")
      expect(source).not.toMatch(/Canonical:/)
      expect(source).toMatch(/alternates:\s*\{\s*canonical:/)
    }
  })
})
