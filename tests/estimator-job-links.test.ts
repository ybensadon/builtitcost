import { createElement } from "react"
import { renderToStaticMarkup } from "react-dom/server"
import { describe, expect, it } from "vitest"
import { Estimator } from "@/components/estimator/estimator"
import { hubCopy } from "@/data/hub-copy"
import { estimate } from "@/lib/estimator/engine"
import { getJobCatalog } from "@/lib/estimator/jobs"
import { inputFromQuery } from "@/lib/estimator/query"
import { apiParams, initialState, reconcileResult, type JobId, type UiState } from "@/lib/estimator/ui"

const JOBS: JobId[] = ["roofing", "flooring", "painting"]

function hrefs(html: string): string[] {
  return [...html.matchAll(/href="([^"]+)"/g)].map((match) => match[1].replace(/&amp;/g, "&"))
}

function renderJob(job: JobId, state: UiState, withResult: boolean) {
  const catalog = getJobCatalog(job)
  const result = withResult ? reconcileResult(estimate(inputFromQuery(apiParams(state)))) : null
  return renderToStaticMarkup(
    createElement(Estimator, {
      catalog,
      states: [],
      initial: state,
      initialResult: result,
      priceMonth: "Dec 2026",
    }),
  )
}

describe("quote and financing links on the three estimator pages", () => {
  for (const job of JOBS) {
    it(job + ": before a result, each link is a plain URL and appears once", () => {
      const catalog = getJobCatalog(job)
      const html = renderJob(job, initialState(job, catalog), false)
      const links = hrefs(html)
      expect(links.filter((href) => href === "/quote-checker" || href.startsWith("/quote-checker?"))).toEqual(["/quote-checker"])
      expect(links.filter((href) => href === "/tools/financing-calculator" || href.startsWith("/tools/financing-calculator"))).toEqual(["/tools/financing-calculator"])
      expect(html).not.toContain("financing-panel")
      expect(html).not.toContain("Starts at the middle of your installed estimate")
    })

    it(job + ": after a result, each link appears once and carries the visitor's inputs", () => {
      const size = job === "painting" ? "2" : "1,500"
      const state: UiState = { ...initialState(job, getJobCatalog(job)), sizeText: size, sizeSource: "typed" }
      const html = renderJob(job, state, true)
      const links = hrefs(html)
      expect(links.filter((href) => href === "/quote-checker" || href.startsWith("/quote-checker?"))).toEqual([
        "/quote-checker?type=" + getJobCatalog(job).job.legacyType,
      ])
      expect(links.filter((href) => href === "/tools/financing-calculator" || href.startsWith("/tools/financing-calculator"))).toEqual([
        "/tools/financing-calculator",
      ])
      expect(html).toContain("Project cost starts as the mid-range installed estimate, materials plus labor")
      const extras = html.indexOf("Possible extras")
      const finance = html.indexOf('data-testid="financing-panel"')
      const how = html.indexOf("How we got this")
      const quote = html.indexOf('data-testid="quote-slot"')
      expect(finance).toBeGreaterThan(-1)
      if (extras >= 0) expect(finance).toBeGreaterThan(extras)
      expect(how).toBeGreaterThan(finance)
      expect(quote).toBeGreaterThan(how)
    })
  }

  it("does not also link the quote checker or financing calculator from those three hubs' body copy", () => {
    for (const type of ["roofing", "flooring", "painting"] as const) {
      const text = (hubCopy[type]?.paragraphs ?? []).join(" ")
      expect(text).not.toContain("quote-checker")
      expect(text).not.toContain("financing-calculator")
    }
  })
})
