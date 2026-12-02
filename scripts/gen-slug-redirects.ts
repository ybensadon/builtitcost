/**
 * Writes data/slug-redirects.json: one 301 for every library estimate whose slug
 * changed from the one in data/legacy-slugs.json (what production served on 2026-12-01).
 * Run: npx tsx scripts/gen-slug-redirects.ts
 */
import fs from "fs"
import path from "path"
import legacy from "../data/legacy-slugs.json"
import { samples } from "../data/samples"
import { buildSlug } from "../lib/content"
import { computeEstimate } from "../lib/estimate"
import { sampleInput } from "../lib/library-spec"

const redirects: { source: string; destination: string }[] = []
for (const sample of samples) {
  const input = sampleInput(sample)
  const next = buildSlug(input, computeEstimate(input), sample.shortId)
  const old = (legacy as Record<string, string>)[sample.shortId]
  if (old && old !== next) redirects.push({ source: `/estimates/${old}`, destination: `/estimates/${next}` })
}
redirects.sort((a, b) => a.source.localeCompare(b.source))
fs.writeFileSync(path.join(__dirname, "..", "data", "slug-redirects.json"), `${JSON.stringify(redirects, null, 1)}\n`)
console.log(`${redirects.length} redirects written`)
