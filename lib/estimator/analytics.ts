/**
 * GA4 events for the estimator (DESIGN section 12). No PII: ZIP, city, IP, photo data and filenames are never sent;
 * location goes out only as the data level and a two-letter state code, and sizes are bucketed.
 */
const BLOCKED = new Set(["zip", "city", "ip", "address", "email", "phone", "filename", "url", "text"])

export type AnalyticsParams = Record<string, string | number | boolean | undefined>

/** Drops any parameter that could carry personal data. Exported for tests. */
export function cleanParams(params: AnalyticsParams): Record<string, string | number | boolean> {
  const out: Record<string, string | number | boolean> = {}
  for (const [key, value] of Object.entries(params)) {
    if (value === undefined || BLOCKED.has(key.toLowerCase())) continue
    if (key === "state_code" && !/^[A-Z]{2}$/.test(String(value))) continue
    out[key] = value
  }
  return out
}

export function track(name: string, params: AnalyticsParams = {}): void {
  if (typeof window === "undefined") return
  const gtag = (window as unknown as { gtag?: (...args: unknown[]) => void }).gtag
  if (typeof gtag !== "function") return
  try {
    gtag("event", name, cleanParams(params))
  } catch {
    // Analytics must never break the estimator.
  }
}
