import { afterEach, describe, expect, it } from "vitest"
import {
  isAllowedCrawlerHostname,
  isListedSearchCrawlerIp,
  isVerifiedSearchCrawler,
  resetSearchCrawlerCache,
  setSearchCrawlerDnsForTests,
} from "@/lib/search-crawler"

afterEach(() => {
  setSearchCrawlerDnsForTests(null)
  resetSearchCrawlerCache()
})

describe("bundled crawler ranges", () => {
  it("matches listed Google and Bing IPv4 addresses, including the IN/CN ranges", () => {
    expect(isListedSearchCrawlerIp("34.100.182.97")).toBe(true)
    expect(isListedSearchCrawlerIp("139.217.52.1")).toBe(true)
    expect(isListedSearchCrawlerIp("52.130.224.113")).toBe(true)
    expect(isListedSearchCrawlerIp("20.43.120.17")).toBe(true)
    expect(isListedSearchCrawlerIp("66.249.66.1")).toBe(true)
    expect(isListedSearchCrawlerIp("157.55.39.10")).toBe(true)
  })

  it("matches a listed Google IPv6 crawler address", () => {
    expect(isListedSearchCrawlerIp("2001:4860:4801:10::1")).toBe(true)
    expect(isListedSearchCrawlerIp("2001:4860:4801:10:ffff:ffff:ffff:ffff")).toBe(true)
  })

  it("rejects ordinary addresses and neighbors outside the published prefixes", () => {
    expect(isListedSearchCrawlerIp("223.5.5.5")).toBe(false)
    expect(isListedSearchCrawlerIp("49.36.0.1")).toBe(false)
    expect(isListedSearchCrawlerIp("8.8.8.8")).toBe(false)
    expect(isListedSearchCrawlerIp("34.100.182.95")).toBe(false)
    expect(isListedSearchCrawlerIp("34.100.182.112")).toBe(false)
    expect(isListedSearchCrawlerIp("2400:3200::1")).toBe(false)
    expect(isListedSearchCrawlerIp("2001:4860:4801:11::1")).toBe(true)
    expect(isListedSearchCrawlerIp("2001:4860:4801:ffff::1")).toBe(false)
  })
})

describe("crawler hostname allowlist", () => {
  it("accepts googlebot.com, google.com, and search.msn.com names", () => {
    expect(isAllowedCrawlerHostname("crawl-66-249-66-1.googlebot.com")).toBe(true)
    expect(isAllowedCrawlerHostname("geo-crawl-35-247-243-240.geo.googlebot.com.")).toBe(true)
    expect(isAllowedCrawlerHostname("rate-limited-proxy-66-249-90-77.google.com")).toBe(true)
    expect(isAllowedCrawlerHostname("msnbot-157-55-39-1.search.msn.com")).toBe(true)
  })

  it("rejects googleusercontent.com and unrelated hosts", () => {
    expect(isAllowedCrawlerHostname("1.2.3.4.gae.googleusercontent.com")).toBe(false)
    expect(isAllowedCrawlerHostname("googleusercontent.com")).toBe(false)
    expect(isAllowedCrawlerHostname("notgoogle.com")).toBe(false)
    expect(isAllowedCrawlerHostname("google.com.evil.example")).toBe(false)
    expect(isAllowedCrawlerHostname("msn.com")).toBe(false)
  })
})

describe("forward-confirmed reverse DNS fallback", () => {
  it("allows an unlisted IP whose PTR is googlebot.com and forward-confirms", async () => {
    setSearchCrawlerDnsForTests({
      reverse: async () => ["crawl-203-0-113-10.googlebot.com"],
      resolve4: async () => ["203.0.113.10"],
      resolve6: async () => [],
    })
    await expect(isVerifiedSearchCrawler("203.0.113.10")).resolves.toBe(true)
  })

  it("allows an unlisted IPv6 IP whose PTR is search.msn.com and forward-confirms", async () => {
    setSearchCrawlerDnsForTests({
      reverse: async () => ["msnbot-2001-db8-1.search.msn.com"],
      resolve4: async () => [],
      resolve6: async () => ["2001:db8::1"],
    })
    await expect(isVerifiedSearchCrawler("2001:db8::1")).resolves.toBe(true)
  })

  it("rejects googleusercontent.com even when forward DNS matches", async () => {
    setSearchCrawlerDnsForTests({
      reverse: async () => ["10.0.113.20.gae.googleusercontent.com"],
      resolve4: async () => ["203.0.113.20"],
      resolve6: async () => [],
    })
    await expect(isVerifiedSearchCrawler("203.0.113.20")).resolves.toBe(false)
  })

  it("rejects a matching hostname whose forward lookup returns a different IP", async () => {
    setSearchCrawlerDnsForTests({
      reverse: async () => ["crawl-203-0-113-30.googlebot.com"],
      resolve4: async () => ["203.0.113.31"],
      resolve6: async () => [],
    })
    await expect(isVerifiedSearchCrawler("203.0.113.30")).resolves.toBe(false)
  })

  it("does not query DNS for an address already in the bundled lists", async () => {
    let reverseCalls = 0
    setSearchCrawlerDnsForTests({
      reverse: async () => {
        reverseCalls += 1
        throw new Error("listed IPs must not use rDNS")
      },
      resolve4: async () => [],
      resolve6: async () => [],
    })
    await expect(isVerifiedSearchCrawler("34.100.182.97")).resolves.toBe(true)
    expect(reverseCalls).toBe(0)
  })
})
