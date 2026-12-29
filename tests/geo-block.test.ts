import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"
import { NextRequest } from "next/server"
import { GET as healthGET } from "@/app/api/health/route"
import {
  clientIpFromHeaders,
  resetGeoBlockCache,
  shouldBlockRequest,
} from "@/lib/geo-block"
import { setSearchCrawlerDnsForTests } from "@/lib/search-crawler"
import { proxy } from "@/proxy"

vi.mock("next/server", async (importOriginal) => {
  const actual = await importOriginal<typeof import("next/server")>()
  return { ...actual, connection: async () => undefined }
})

vi.mock("@/lib/db", () => ({
  prisma: {
    $queryRaw: vi.fn().mockResolvedValue([{ "?column?": 1 }]),
  },
}))

const ORIGINAL_ENV = {
  GEO_BLOCK_ENABLED: process.env.GEO_BLOCK_ENABLED,
  BLOCKED_COUNTRIES: process.env.BLOCKED_COUNTRIES,
  GEOIP_DB_PATH: process.env.GEOIP_DB_PATH,
}

beforeEach(() => {
  process.env.GEO_BLOCK_ENABLED = "1"
  process.env.BLOCKED_COUNTRIES = "CN,IN"
  delete process.env.GEOIP_DB_PATH
  resetGeoBlockCache()
  setSearchCrawlerDnsForTests({
    reverse: async () => {
      throw new Error("NXDOMAIN")
    },
    resolve4: async () => [],
    resolve6: async () => [],
  })
})

afterEach(() => {
  restoreEnv("GEO_BLOCK_ENABLED", ORIGINAL_ENV.GEO_BLOCK_ENABLED)
  restoreEnv("BLOCKED_COUNTRIES", ORIGINAL_ENV.BLOCKED_COUNTRIES)
  restoreEnv("GEOIP_DB_PATH", ORIGINAL_ENV.GEOIP_DB_PATH)
  setSearchCrawlerDnsForTests(null)
  resetGeoBlockCache()
})

describe("client IP extraction", () => {
  it("prefers CF-Connecting-IP, then True-Client-IP, then X-Forwarded-For, then X-Real-IP", () => {
    expect(
      clientIpFromHeaders(
        headers({
          "cf-connecting-ip": "223.5.5.5",
          "true-client-ip": "49.36.0.1",
          "x-forwarded-for": "8.8.8.8, 1.1.1.1",
          "x-real-ip": "9.9.9.9",
        }),
      ),
    ).toBe("223.5.5.5")
    expect(
      clientIpFromHeaders(
        headers({
          "true-client-ip": "49.36.0.1",
          "x-forwarded-for": "8.8.8.8",
        }),
      ),
    ).toBe("49.36.0.1")
    expect(clientIpFromHeaders(headers({ "x-forwarded-for": "8.8.8.8, 10.0.0.1" }))).toBe("8.8.8.8")
    expect(clientIpFromHeaders(headers({ "x-real-ip": "9.9.9.9" }))).toBe("9.9.9.9")
  })
})

describe("country blocking", () => {
  it("returns 403 with no-store for a known CN IP on CF-Connecting-IP", async () => {
    const response = await runProxy("/", { "cf-connecting-ip": "223.5.5.5" })
    expect(response.status).toBe(403)
    expect(response.headers.get("cache-control")).toBe("no-store")
    expect(response.headers.get("x-robots-tag")).toBe("noindex")
    expect(await response.text()).toBe("Access restricted in your region.")
  })

  it("returns 403 for a known IN IP on CF-Connecting-IP", async () => {
    const response = await runProxy("/guides", { "cf-connecting-ip": "49.36.0.1" })
    expect(response.status).toBe(403)
    expect(await response.text()).toBe("Access restricted in your region.")
  })

  it("lets a known US IP through", async () => {
    const response = await runProxy("/", { "cf-connecting-ip": "8.8.8.8" })
    expect(response.headers.get("x-middleware-next")).toBe("1")
    expect(response.status).not.toBe(403)
  })

  it("lets loopback and private IPs through", async () => {
    for (const ip of ["127.0.0.1", "::1", "10.0.0.8", "192.168.1.20"]) {
      const response = await runProxy("/", { "cf-connecting-ip": ip })
      expect(response.headers.get("x-middleware-next"), ip).toBe("1")
      expect(response.status, ip).not.toBe(403)
    }
  })

  it("does not exempt a blocked country by User-Agent alone", async () => {
    const response = await runProxy("/", {
      "cf-connecting-ip": "223.5.5.5",
      "user-agent": "Mozilla/5.0 (compatible; Googlebot/2.1; +http://www.google.com/bot.html)",
    })
    expect(response.status).toBe(403)
  })

  it("lets listed Google and Bing IPs in IN/CN through the country block", async () => {
    const crawlers = [
      ["34.100.182.97", "Google IN"],
      ["139.217.52.1", "Bing CN"],
      ["52.130.224.113", "Bing CN"],
      ["20.43.120.17", "Bing IN"],
    ] as const
    for (const [ip, label] of crawlers) {
      const response = await runProxy("/", { "cf-connecting-ip": ip })
      expect(response.status, label).not.toBe(403)
      expect(response.headers.get("x-middleware-next"), label).toBe("1")
    }
  })

  it("lets a listed Google IPv6 crawler through when the country is blocked", async () => {
    const response = await runProxy("/", {
      "cf-connecting-ip": "2001:4860:4801:10::1",
      "cf-ipcountry": "IN",
    })
    expect(response.status).not.toBe(403)
    expect(response.headers.get("x-middleware-next")).toBe("1")
  })

  it("still blocks ordinary CN and IN IPv6 visitors", async () => {
    for (const ip of ["2400:3200::1", "2409:4040::1"]) {
      const response = await runProxy("/", { "cf-connecting-ip": ip })
      expect(response.status, ip).toBe(403)
    }
  })

  it("still blocks a spoofed Bingbot User-Agent from an ordinary CN IP", async () => {
    const response = await runProxy("/", {
      "cf-connecting-ip": "223.5.5.5",
      "user-agent": "Mozilla/5.0 (compatible; bingbot/2.0; +http://www.bing.com/bingbot.htm)",
    })
    expect(response.status).toBe(403)
  })

  it("does not run crawler DNS checks for visitors outside blocked countries", async () => {
    let reverseCalls = 0
    setSearchCrawlerDnsForTests({
      reverse: async () => {
        reverseCalls += 1
        throw new Error("US visitors must not trigger crawler DNS")
      },
      resolve4: async () => [],
      resolve6: async () => [],
    })
    const response = await runProxy("/", { "cf-connecting-ip": "8.8.8.8" })
    expect(response.headers.get("x-middleware-next")).toBe("1")
    expect(reverseCalls).toBe(0)
  })

  it("still 404s an unknown guide slug for an allowed US visitor", async () => {
    const response = await runProxy("/guides/not-a-real-guide-slug", { "cf-connecting-ip": "8.8.8.8" })
    expect(response.status).toBe(404)
  })

  it("fails open when the IP cannot be parsed", async () => {
    await expect(
      shouldBlockRequest({
        headers: headers({ "cf-connecting-ip": "not-an-ip" }),
        nextUrl: { pathname: "/" },
      }),
    ).resolves.toBe(false)
  })

  it("fails open when the GeoIP database is missing", async () => {
    process.env.GEOIP_DB_PATH = "/tmp/builditcost-missing-geoip.mmdb"
    resetGeoBlockCache()
    const response = await runProxy("/", { "cf-connecting-ip": "223.5.5.5" })
    expect(response.headers.get("x-middleware-next")).toBe("1")
  })
})

describe("health and disable switch", () => {
  it("lets /api/health through for a CN or IN address", async () => {
    for (const ip of ["223.5.5.5", "49.36.0.1"]) {
      const proxied = await runProxy("/api/health", { "cf-connecting-ip": ip })
      expect(proxied.headers.get("x-middleware-next"), ip).toBe("1")
      expect(proxied.status, ip).not.toBe(403)
    }
  })

  it("returns 200 from /api/health even when the caller looks like a CN address", async () => {
    const response = await healthGET()
    expect(response.status).toBe(200)
    await expect(response.json()).resolves.toEqual({ ok: true })
  })

  it("bypasses blocking when GEO_BLOCK_ENABLED=0", async () => {
    process.env.GEO_BLOCK_ENABLED = "0"
    const response = await runProxy("/", { "cf-connecting-ip": "223.5.5.5" })
    expect(response.headers.get("x-middleware-next")).toBe("1")
    expect(response.status).not.toBe(403)
  })
})

describe("geo-blocking and the Render hostname redirect", () => {
  it("returns 403 for a blocked country on builditcost.onrender.com before any redirect", async () => {
    const response = await runProxy("https://builditcost.onrender.com/guides?ref=nav", {
      host: "builditcost.onrender.com",
      "cf-connecting-ip": "223.5.5.5",
    })
    expect(response.status).toBe(403)
    expect(response.headers.get("location")).toBeNull()
    expect(response.headers.get("cache-control")).toBe("no-store")
    expect(response.headers.get("x-robots-tag")).toBe("noindex")
    expect(await response.text()).toBe("Access restricted in your region.")
  })

  it("lets a listed crawler on builditcost.onrender.com follow the canonical 301", async () => {
    const response = await runProxy("https://builditcost.onrender.com/guides?ref=nav", {
      host: "builditcost.onrender.com",
      "cf-connecting-ip": "34.100.182.97",
    })
    expect(response.status).toBe(301)
    expect(response.headers.get("location")).toBe("https://builditcost.com/guides?ref=nav")
  })

  it("301-redirects allowed traffic on builditcost.onrender.com to the canonical host", async () => {
    const response = await runProxy("https://builditcost.onrender.com/guides?ref=nav", {
      host: "builditcost.onrender.com",
      "cf-connecting-ip": "8.8.8.8",
    })
    expect(response.status).toBe(301)
    expect(response.headers.get("location")).toBe("https://builditcost.com/guides?ref=nav")
  })

  it("lets /api/health through on the Render host even with a CN address", async () => {
    const proxied = await runProxy("https://builditcost.onrender.com/api/health", {
      host: "builditcost.onrender.com",
      "cf-connecting-ip": "223.5.5.5",
    })
    expect(proxied.status).not.toBe(403)
    expect(proxied.status).not.toBe(301)
    expect(proxied.headers.get("location")).toBeNull()
    expect(proxied.headers.get("x-middleware-next")).toBe("1")

    const health = await healthGET()
    expect(health.status).toBe(200)
    await expect(health.json()).resolves.toEqual({ ok: true })
  })
})

function headers(values: Record<string, string>): Headers {
  return new Headers(values)
}

function runProxy(pathname: string, headerValues: Record<string, string> = {}) {
  const url = pathname.startsWith("http") ? pathname : new URL(pathname, "https://builditcost.com")
  const request = new NextRequest(url, { headers: headerValues })
  return proxy(request, { waitUntil() {} } as never)
}

function restoreEnv(name: string, value: string | undefined) {
  if (value === undefined) delete process.env[name]
  else process.env[name] = value
}
