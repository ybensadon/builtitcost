/**
 * Manually ping IndexNow for specific BuildItCost URLs.
 *
 *   npm run indexnow -- /guides/interior-painting-cost-by-room
 *   npm run indexnow -- --seed
 *   npm run indexnow -- --dry-run --seed
 *
 * Paths or absolute https://builditcost.com URLs are accepted. Other hosts are
 * rejected. This script does not run on deploy; production boot uses the
 * snapshot sync in lib/indexnow-startup.ts.
 */
import {
  canonicalizeUrlList,
  indexNowKeyLocation,
  indexNowSeedUrls,
  submitIndexNow,
} from "../lib/indexnow"

async function main() {
  const args = process.argv.slice(2)
  if (args.includes("--help") || args.includes("-h") || args.length === 0) {
    process.stdout.write(
      "Usage: npm run indexnow -- [--dry-run] [--seed] <url-or-path> [...]\n" +
        "  --seed     ping the first-deploy guide list\n" +
        "  --dry-run  print canonical URLs and exit without posting\n",
    )
    process.exit(args.includes("--help") || args.includes("-h") ? 0 : 1)
  }
  const dryRun = args.includes("--dry-run")
  const seed = args.includes("--seed")
  const inputs = args.filter((arg) => !arg.startsWith("--"))
  if (seed) inputs.push(...indexNowSeedUrls())
  const urlList = canonicalizeUrlList(inputs)
  if (urlList.length === 0) {
    console.error("[indexnow] no valid builditcost.com URLs to submit")
    process.exit(1)
  }
  process.stdout.write(`keyLocation: ${indexNowKeyLocation()}\n`)
  for (const url of urlList) process.stdout.write(`${url}\n`)
  if (dryRun) {
    process.stdout.write(`dry-run: ${urlList.length} URL(s), nothing submitted\n`)
    return
  }
  const result = await submitIndexNow(urlList)
  if (!result.ok) {
    console.error(`[indexnow] failed: ${result.error ?? "unknown error"}`)
    process.exit(1)
  }
  process.stdout.write(`submitted ${result.submitted} URL(s), HTTP ${result.status ?? "ok"}\n`)
}

main().catch((err) => {
  console.error("[indexnow]", err instanceof Error ? err.message : err)
  process.exit(1)
})
