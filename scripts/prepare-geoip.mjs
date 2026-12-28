#!/usr/bin/env node
/**
 * Unpack the committed DB-IP Country Lite archive for runtime lookups.
 * The gzip is ~4 MB; the MMDB it expands to is ~8 MB and stays out of git.
 */
import fs from "node:fs"
import path from "node:path"
import { gunzipSync } from "node:zlib"

const dir = path.join(process.cwd(), "data", "geoip")
const gzPath = path.join(dir, "dbip-country-lite.mmdb.gz")
const mmdbPath = path.join(dir, "dbip-country-lite.mmdb")

if (!fs.existsSync(gzPath)) {
  console.error(`Missing GeoIP archive: ${gzPath}`)
  process.exit(1)
}

const packed = fs.readFileSync(gzPath)
const unpacked = gunzipSync(packed)
fs.mkdirSync(dir, { recursive: true })
fs.writeFileSync(mmdbPath, unpacked)
console.log(`Wrote ${mmdbPath} (${unpacked.length} bytes) from ${gzPath} (${packed.length} bytes)`)
