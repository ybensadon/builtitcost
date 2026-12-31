import { readFileSync } from "node:fs"
import { createElement } from "react"
import { renderToStaticMarkup } from "react-dom/server"
import { describe, expect, it } from "vitest"
import { MobileSummaryBar } from "@/components/mobile-summary-bar"
import { estimate } from "@/lib/estimator/engine"
import { inputFromQuery } from "@/lib/estimator/query"
import { basisNotes } from "@/lib/estimator/ui"

const read = (p: string) => readFileSync(p, "utf8")

// Visualizer follow-ups 5, 6 and 9 are left for #54; their tests live with that branch.
describe("round 3 polish", () => {
  it("1: the mobile summary value shrinks to 16 px at 359 px and below", () => {
    const out = renderToStaticMarkup(createElement(MobileSummaryBar, { label: "Your estimate", value: "$9,330 – $16,340", href: "#result", action: "See details ↓" }))
    // max-[360px] matches widths up to and including 359 px.
    expect(out).toContain("max-[360px]:text-[16px]")
  })
  it("2: estimator pages use 20 px side padding up to 1024 px", () => {
    expect(read("components/estimator/estimator.css")).toContain("@media (max-width:1023px){.est{--pad:20px}}")
  })
  it("3: home card prices do not break mid-number", () => {
    expect(read("app/page.tsx")).toContain('<span className="whitespace-nowrap">{formatInstalledRange(estimate.materialTotal, estimate.laborLow, estimate.laborHigh)}</span>')
  })
  it("4: nav labels stay on one line", () => {
    const nav = read("components/site-nav.tsx")
    expect(nav).toContain("whitespace-nowrap rounded-full")
    // Between 768 and 1023 px the nav sits in the flow beside the CTA instead of centered over the logo.
    expect(nav).toContain("md:max-lg:static")
    expect(nav).toContain("header-cta hidden whitespace-nowrap sm:inline-flex")
  })
  it("7: the unknown-ZIP note uses plain copy with the actual ZIP", () => {
    const national = estimate(inputFromQuery(new URLSearchParams("job=roofing&size=2020&zip=00000")))
    expect(basisNotes(national)).toEqual(["We couldn't find ZIP 00000. Showing the national average, or pick your state."])
    const state = estimate(inputFromQuery(new URLSearchParams("job=roofing&size=2020&zip=00000&state=MT")))
    expect(basisNotes(state)).toEqual(["We couldn't find ZIP 00000. Showing the state average, or pick your state."])
    const ok = estimate(inputFromQuery(new URLSearchParams("job=roofing&size=2020&zip=75214")))
    expect(basisNotes(ok)).toEqual([])
  })
  it("8: no developer copy on public pages; the guide library section is hidden when empty", () => {
    for (const file of ["app/actions.ts", "app/locations/page.tsx", "app/estimates/page.tsx", "app/estimates/[slug]/page.tsx", "components/guide-screen.tsx", "components/estimator/estimator-page.tsx"]) {
      expect(read(file), file).not.toMatch(/npm run|db:setup/)
    }
    const guide = read("components/guide-screen.tsx")
    expect(guide).toContain("{estimates.length > 0 ? (")
    expect(guide).not.toContain("No estimates in the library yet")
  })

})
