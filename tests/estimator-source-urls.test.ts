/**
 * Network check of every estimator source (opt-in: it calls outside sites).
 *   SOURCE_URL_CHECK=1 npx vitest run tests/estimator-source-urls.test.ts     (or: npm run check:sources)
 * For each per-unit source page: HTTP 200 and every quoted phrase in data/estimator/per-unit-ranges.ts still
 * on the page. For the location data files: the download URL still answers 200.
 * Skipped in a normal "npm test" run so CI never depends on outside sites.
 */
import { execFileSync } from "node:child_process"
import { describe, expect, it } from "vitest"
import zipData from "@/data/location/zip-cbsa-state.json"
import wageData from "@/data/location/oews-trade-wages-2025.json"
import cityData from "@/data/location/city-cbsa.json"
import { PER_UNIT_RANGES, ROOF_SIZE_BY_HOUSE_SIZE } from "@/data/estimator/per-unit-ranges"
import { ESTIMATOR_SOURCES } from "@/data/estimator/sources"
import { htmlToMatchText, pageHasPhrase } from "@/lib/estimator/source-text"

const RUN = process.env.SOURCE_URL_CHECK === "1"
const BROWSER_UA = "Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124 Safari/537.36"
const DATA_UA = "BuildItCost-data-build/1.0 (info@builditcost.com)"

/**
 * Some source sites answer Node's built-in fetch with a bot-check 403 while serving the same page to curl, so
 * the page is read with curl when it is installed, and with fetch otherwise.
 */
async function getPage(url: string): Promise<{ status: number; body: string }> {
  try {
    const out = execFileSync("curl", ["-sSL", "--max-time", "45", "-A", BROWSER_UA, "-H", "Accept: text/html", "-w", "\n%{http_code}", url], {
      encoding: "utf8",
      maxBuffer: 20 * 1024 * 1024,
    })
    const cut = out.lastIndexOf("\n")
    return { status: Number(out.slice(cut + 1)), body: out.slice(0, cut) }
  } catch {
    const response = await fetch(url, { headers: { "User-Agent": BROWSER_UA, Accept: "text/html" }, redirect: "follow" })
    return { status: response.status, body: await response.text() }
  }
}

describe.skipIf(!RUN)("estimator source URLs (network)", () => {
  for (const source of ESTIMATOR_SOURCES) {
    it(source.id + " answers 200 and still shows every quoted figure", async () => {
      const page = await getPage(source.url)
      expect(page.status, source.url + (page.status === 403 || page.status === 429 || page.status === 503 ? " (bot check or rate limit; retry later or open the page in a browser)" : "")).toBe(200)
      const text = htmlToMatchText(page.body)
      const phrases = PER_UNIT_RANGES.filter((row) => row.sourceId === source.id).flatMap((row) => row.evidence.map((e) => [row.id, e] as const))
      if (source.id === ROOF_SIZE_BY_HOUSE_SIZE.sourceId) phrases.push(...ROOF_SIZE_BY_HOUSE_SIZE.evidence.map((e) => ["roof-size-table", e] as const))
      const missing = phrases.filter(([, phrase]) => !pageHasPhrase(text, phrase)).map(([id, phrase]) => id + ": " + phrase)
      expect(missing, source.url).toEqual([])
    }, 60_000)
  }

  const dataUrls = [...new Set([...zipData.sources, ...wageData.sources, ...cityData.sources])]
  for (const url of dataUrls) {
    it("location data source answers 200: " + url, async () => {
      const response = await fetch(url, { method: "HEAD", headers: { "User-Agent": DATA_UA }, redirect: "follow" })
      expect(response.status, url).toBe(200)
    }, 60_000)
  }
})
