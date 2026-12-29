#!/usr/bin/env node
/**
 * Refresh the committed Googlebot and Bingbot IP-range snapshots.
 *
 * Build and runtime read data/crawlers/*.json from the repo. They never fetch
 * these URLs. Run this script when you want to update the bundled lists:
 *
 *   node scripts/refresh-crawler-ips.mjs
 */
import fs from "node:fs"
import path from "node:path"
import { BlockList, isIP } from "node:net"

const ROOT = process.cwd()
const OUT_DIR = path.join(ROOT, "data", "crawlers")

const SOURCES = [
  {
    name: "googlebot",
    url: "https://developers.google.com/static/search/apis/ipranges/googlebot.json",
    file: "googlebot.json",
  },
  {
    name: "bingbot",
    url: "https://www.bing.com/toolbox/bingbot.json",
    file: "bingbot.json",
  },
]

const payload = await Promise.all(SOURCES.map(downloadSource))
fs.mkdirSync(OUT_DIR, { recursive: true })
for (const item of payload) {
  const dest = path.join(OUT_DIR, item.file)
  fs.writeFileSync(dest, `${JSON.stringify(item.body, null, 2)}\n`)
  console.log(
    `Wrote ${dest} (${item.ipv4} IPv4, ${item.ipv6} IPv6, creationTime ${item.body.creationTime ?? "unknown"})`,
  )
}

async function downloadSource(source) {
  const response = await fetch(source.url, {
    headers: { accept: "application/json", "user-agent": "builditcost-crawler-ip-refresh" },
  })
  if (!response.ok) {
    throw new Error(`Failed to fetch ${source.url}: HTTP ${response.status}`)
  }
  const body = await response.json()
  const counts = validatePrefixFile(source.name, body)
  return { ...source, body, ...counts }
}

function validatePrefixFile(name, body) {
  if (!body || typeof body !== "object" || !Array.isArray(body.prefixes) || body.prefixes.length === 0) {
    throw new Error(`${name}: expected a non-empty prefixes array`)
  }
  const list = new BlockList()
  let ipv4 = 0
  let ipv6 = 0
  for (const [index, prefix] of body.prefixes.entries()) {
    const cidr = prefix?.ipv4Prefix ?? prefix?.ipv6Prefix
    if (typeof cidr !== "string") {
      throw new Error(`${name}: prefixes[${index}] is missing ipv4Prefix/ipv6Prefix`)
    }
    const parsed = parseCidr(cidr)
    if (!parsed) throw new Error(`${name}: invalid CIDR ${cidr}`)
    list.addSubnet(parsed.address, parsed.bits, parsed.family)
    if (parsed.family === "ipv4") ipv4 += 1
    else ipv6 += 1
  }
  if (ipv4 + ipv6 === 0) throw new Error(`${name}: no usable prefixes`)
  return { ipv4, ipv6 }
}

function parseCidr(cidr) {
  const slash = cidr.lastIndexOf("/")
  if (slash <= 0) return null
  const address = cidr.slice(0, slash)
  const bits = Number(cidr.slice(slash + 1))
  const version = isIP(address)
  if (!version || !Number.isInteger(bits)) return null
  if (version === 4 && (bits < 0 || bits > 32)) return null
  if (version === 6 && (bits < 0 || bits > 128)) return null
  return { address, bits, family: version === 4 ? "ipv4" : "ipv6" }
}
