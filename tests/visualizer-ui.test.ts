import { readFileSync } from "node:fs"
import { createElement } from "react"
import { renderToStaticMarkup } from "react-dom/server"
import { describe, expect, it } from "vitest"
import { Visualizer } from "@/components/visualizer/visualizer"
import { VIZ_OPTIONS } from "@/lib/visualizer/options"
import type { SessionView } from "@/lib/visualizer/service"

const base = {
  job: "roofing" as const,
  options: VIZ_OPTIONS.roofing,
  openShare: false,
  estimate: null,
  estimateHref: "/roofing-cost",
  estimatorTitle: "Roof replacement cost estimator",
  priceHrefBase: "/roofing-cost",
  estimatorOptions: [],
}
const html = (props: Partial<Parameters<typeof Visualizer>[0]>) =>
  renderToStaticMarkup(createElement(Visualizer, { ...base, initialView: null, initialStatus: "ok", ...props } as Parameters<typeof Visualizer>[0]))

const oneRender: SessionView = {
  expiresAt: new Date(Date.now() + 3_600_000).toISOString(),
  previewsLeft: 11,
  uploadsLeft: 4,
  inputs: null,
  photos: [{ id: "p1", job: "roofing", width: 1600, height: 1200, renders: [{ id: "r1", photoId: "p1", label: "Charcoal architectural shingles", materialId: "architectural", colorId: "charcoal", status: "done" }] }],
}

describe("visualizer review fixes (#54)", () => {
  it("13: the expired card adds the other-browser line and has no duplicate estimator side card", () => {
    const out = html({ initialStatus: "expired" })
    expect(out).toContain("These previews were deleted after 24 hours.")
    expect(out).toContain("Opened this on another browser or device? Previews are only available on the browser that made them.")
    expect(out).not.toContain("Open the estimator")
    expect(out).toContain("View estimate")
    expect(out).toContain('aria-label="Back to the roofing estimate"')
  })
  it("13: other-browser card keeps its own copy; a deleted-now variant exists", () => {
    expect(html({ initialStatus: "other-browser" })).toContain("These previews are only available on the browser that made them.")
    const src = readFileSync("components/visualizer/visualizer.tsx", "utf8")
    expect(src).toContain('"Your photos and previews are deleted."')
    expect(src).toMatch(/setStatus\("deleted"\)\n\s*setLive\("Deleted\."\)/)
  })
  it("12: Create previews is disabled (with a disabled style) until there is a photo", () => {
    const out = html({})
    expect(out).toMatch(/<button type="button" class="btn pri block"[^>]*disabled=""[^>]*>Create previews<\/button>/)
    expect(readFileSync("components/estimator/estimator.css", "utf8")).toContain(".est .btn:disabled{opacity:.45")
    expect(out).toContain('data-testid="viz-tips"')
  })
  it("privacy copy names OpenAI and links to the /privacy AI previews section", () => {
    const out = html({})
    expect(out).toContain("To make your previews we send them to OpenAI&#x27;s image service, and nowhere else.")
    expect(out).toContain("OpenAI handles its copy under its own data policy.")
    expect(out).toContain('href="/privacy#ai-previews"')
    expect(readFileSync("app/privacy/page.tsx", "utf8")).toContain('id="ai-previews"')
  })
  it("11: with one image the fallback says Download image (no .zip, no Download separately)", () => {
    const out = html({ initialView: oneRender, openShare: true })
    expect(out).toContain(">Download image</button>")
    expect(out).not.toContain(".zip)")
    expect(out).not.toContain("Download separately")
  })
  it("10: the share steps are not indented from the panel edge", () => {
    expect(readFileSync("components/estimator/estimator.css", "utf8")).toContain(".est .steps2{margin:20px 0 0;padding-left:0;list-style:none}")
  })
})
