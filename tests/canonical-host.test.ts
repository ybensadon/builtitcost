import { describe, expect, it, vi } from "vitest"
import { NextRequest } from "next/server"
import { GET as healthGET } from "@/app/api/health/route"
import {
  HEALTH_CHECK_PATH,
  RENDER_HOST,
  canonicalRedirectUrl,
  normalizeHostname,
  renderHostRedirectUrl,
  requestHostname,
} from "@/lib/canonical-host"
import { proxy } from "@/proxy"

vi.mock("next/server", async (importOriginal) => {
  const actual = await importOriginal<typeof import("next/server")>()
  return { ...actual, connection: async () => undefined }
})

vi.mock("@/lib/db", () => ({
  prisma: {
    $queryRaw: async () => [{ "?column?": 1 }],
  },
}))

function request(url: string, headers: Record<string, string> = {}) {
  return new NextRequest(url, { headers })
}

async function runProxy(url: string, headers: Record<string, string> = {}) {
  return proxy(request(url, headers), { waitUntil() {} } as never)
}

describe("request host parsing", () => {
  it("reads the first x-forwarded-host hop, then host, and ignores junk", () => {
    expect(
      requestHostname({
        get: (name) =>
          name === "x-forwarded-host" ? "BuildItCost.onrender.com, evil.example" : "builditcost.com",
      }),
    ).toBe(RENDER_HOST)
    expect(requestHostname({ get: (name) => (name === "host" ? "builditcost.com:443" : null) })).toBe(
      "builditcost.com",
    )
    expect(normalizeHostname("https://builditcost.onrender.com")).toBeNull()
    expect(normalizeHostname("builditcost.onrender.com/phish")).toBeNull()
    expect(canonicalRedirectUrl("/guides/x", "?a=1")).toBe("https://builditcost.com/guides/x?a=1")
  })
})

describe("Render hostname 301", () => {
  it("redirects onrender.com page requests to the canonical host and keeps path and query", async () => {
    const response = await runProxy("https://builditcost.onrender.com/guides/interior-painting-cost-by-room?ref=nav", {
      host: "builditcost.onrender.com",
    })
    expect(response.status).toBe(301)
    expect(response.headers.get("location")).toBe(
      "https://builditcost.com/guides/interior-painting-cost-by-room?ref=nav",
    )
  })

  it("matches the Render host case-insensitively, including x-forwarded-host", async () => {
    const viaHost = await runProxy("https://builditcost.onrender.com/tools?zip=49503", {
      host: "BuildItCost.onrender.com",
    })
    expect(viaHost.status).toBe(301)
    expect(viaHost.headers.get("location")).toBe("https://builditcost.com/tools?zip=49503")

    const viaForwarded = renderHostRedirectUrl(
      request("https://internal.example/estimates?page=2", {
        host: "internal.example",
        "x-forwarded-host": "BUILDITCOST.ONRENDER.COM",
      }),
    )
    expect(viaForwarded).toBe("https://builditcost.com/estimates?page=2")
  })

  it("does not redirect the health check on the Render hostname", async () => {
    const proxied = await runProxy(`https://builditcost.onrender.com${HEALTH_CHECK_PATH}`, {
      host: "builditcost.onrender.com",
    })
    expect(proxied.status).not.toBe(301)
    expect(proxied.headers.get("location")).toBeNull()
    expect(proxied.headers.get("x-middleware-next")).toBe("1")

    const health = await healthGET()
    expect(health.status).toBe(200)
    expect(await health.json()).toEqual({ ok: true })
  })

  it("leaves canonical builditcost.com requests unchanged", async () => {
    const home = await runProxy("https://builditcost.com/?utm=1", { host: "builditcost.com" })
    expect(home.status).not.toBe(301)
    expect(home.headers.get("location")).toBeNull()
    expect(home.headers.get("x-middleware-next")).toBe("1")

    const spoofed = await runProxy("https://builditcost.com/guides", {
      host: "builditcost.com",
      "x-forwarded-host": "builditcost.onrender.com",
    })
    expect(spoofed.headers.get("location")).toBeNull()
    expect(spoofed.headers.get("x-middleware-next")).toBe("1")
  })

  it("does not redirect localhost or 127.0.0.1", async () => {
    for (const origin of ["http://localhost:4317/about?x=1", "http://127.0.0.1:4317/about?x=1"]) {
      const response = await runProxy(origin, { host: new URL(origin).host })
      expect(response.headers.get("location"), origin).toBeNull()
      expect(response.headers.get("x-middleware-next"), origin).toBe("1")
    }
  })

  it("still redirects when next start reports the bind address as the URL host", () => {
    const redirect = renderHostRedirectUrl({
      headers: {
        get: (name) =>
          name === "host" || name === "x-forwarded-host" ? "builditcost.onrender.com" : null,
      },
      nextUrl: { pathname: "/about", search: "?x=1", hostname: "0.0.0.0" },
    })
    expect(redirect).toBe("https://builditcost.com/about?x=1")
  })
})
