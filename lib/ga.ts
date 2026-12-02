/** Production default for the BuildItCost GA4 web stream. Not a secret. */
export const DEFAULT_GA_MEASUREMENT_ID = "G-8PXNMHVNCM"

const MEASUREMENT_ID_RE = /^G-[A-Z0-9]+$/i

/**
 * GA4 measurement ID to load on the page, or null to skip the tag.
 *
 * - A valid `GA_MEASUREMENT_ID` (G-...) is used in any environment.
 * - `off`, `false`, or `0` disables the tag, including in production.
 * - When unset, production defaults to the live stream so Render works
 *   without a new env var. Local, test, and other non-production
 *   environments stay off so dev traffic is not recorded.
 */
export function gaMeasurementId(env: NodeJS.ProcessEnv = process.env): string | null {
  const raw = (env.GA_MEASUREMENT_ID ?? "").trim()
  const lowered = raw.toLowerCase()
  if (lowered === "off" || lowered === "false" || lowered === "0") {
    return null
  }
  if (raw) {
    return MEASUREMENT_ID_RE.test(raw) ? raw : null
  }
  if (env.NODE_ENV === "production") {
    return DEFAULT_GA_MEASUREMENT_ID
  }
  return null
}
