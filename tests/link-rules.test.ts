import { describe, expect, it } from "vitest"
import { GUIDE_LINK_NOTES } from "@/data/resources/link-notes"
import { guideList } from "@/data/resources"
import { toolList } from "@/data/resources/tools"
import { TOOL_JOB_PAGE, TOOL_PARENT_EXEMPT } from "@/lib/estimate-hub"

function guideMentionsTool(slug: string, toolSlug: string): boolean {
  const guide = guideList.find((item) => item.slug === slug)
  if (!guide) return false
  const blob = [
    ...guide.blocks.flatMap((block) => ("text" in block ? [block.text] : "items" in block ? block.items : "rows" in block ? block.rows.flat() : [])),
    ...(GUIDE_LINK_NOTES[slug] ?? []),
  ].join("\n")
  return blob.includes(`[[tool:${toolSlug}`) || blob.includes(`/tools/${toolSlug}`) || guide.toolSlugs.includes(toolSlug)
}

describe("tool parent links", () => {
  it("gives every job tool a parent hub or a stated exemption, a cost page, and a guide that links back", () => {
    for (const tool of toolList) {
      const parent = TOOL_JOB_PAGE[tool.slug]
      const exempt = TOOL_PARENT_EXEMPT[tool.slug]
      expect(parent ?? exempt, tool.slug).toBeTruthy()
      expect(tool.costPages.length, tool.slug).toBeGreaterThan(0)
      expect(tool.guideSlugs.length, tool.slug).toBeGreaterThan(0)
      expect(
        tool.guideSlugs.some((slug) => guideMentionsTool(slug, tool.slug)),
        tool.slug,
      ).toBe(true)
    }
  })
})
