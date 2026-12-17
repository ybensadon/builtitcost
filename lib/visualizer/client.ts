/**
 * Client-safe visualizer helpers: the expiry line (11.5), photo quality heuristics (11.2) and share text (11.11).
 */

/**
 * "at 9:40 PM tomorrow" / "at 9:40 PM today" / "at 9:40 PM Wednesday", or "in 42 min" with under an hour left,
 * in the visitor's own time zone (pass timeZone in tests).
 */
export function expiryPhrase(expiresAt: Date, now: Date = new Date(), timeZone?: string): string {
  const ms = expiresAt.getTime() - now.getTime()
  if (ms <= 0) return "now"
  if (ms < 60 * 60 * 1000) return "in " + Math.max(1, Math.ceil(ms / 60000)) + " min"
  const time = new Intl.DateTimeFormat("en-US", { hour: "numeric", minute: "2-digit", timeZone }).format(expiresAt)
  const dayOf = (d: Date) => new Intl.DateTimeFormat("en-CA", { year: "numeric", month: "2-digit", day: "2-digit", timeZone }).format(d)
  const today = dayOf(now)
  const tomorrow = dayOf(new Date(now.getTime() + 24 * 60 * 60 * 1000))
  const day = dayOf(expiresAt)
  const when = day === today ? "today" : day === tomorrow ? "tomorrow" : new Intl.DateTimeFormat("en-US", { weekday: "long", timeZone }).format(expiresAt)
  return "at " + time + " " + when
}

/** "Deleted at 9:40 PM tomorrow" or "Deleted in 42 min". */
export function deletedLine(expiresAt: Date, now: Date = new Date(), timeZone?: string): string {
  return "Deleted " + expiryPhrase(expiresAt, now, timeZone)
}

export interface QualityReport {
  dark: boolean
  small: boolean
  blurry: boolean
}

/** Cheap checks on a small grayscale copy (no AI call). luma: 0-255 values, row-major, w x h. */
export function photoQuality(luma: Uint8Array | number[], w: number, h: number, originalShortSide: number): QualityReport {
  let sum = 0
  for (let i = 0; i < luma.length; i++) sum += luma[i]
  const mean = luma.length ? sum / luma.length : 0
  // Laplacian variance: low values mean few edges (blur).
  let n = 0
  let lsum = 0
  let lsq = 0
  for (let y = 1; y < h - 1; y++) {
    for (let x = 1; x < w - 1; x++) {
      const i = y * w + x
      const lap = luma[i - w] + luma[i + w] + luma[i - 1] + luma[i + 1] - 4 * luma[i]
      lsum += lap
      lsq += lap * lap
      n++
    }
  }
  const variance = n ? lsq / n - (lsum / n) ** 2 : 0
  return { dark: mean < 55, small: originalShortSide < 800, blurry: n > 0 && variance < 25 }
}

export function qualityMessage(index: number, q: QualityReport): string | null {
  if (q.small) return "Photo " + index + " is small, so the preview may look soft. Use one at least 800 px on the short side if you can."
  if (q.dark) return "Photo " + index + " looks too dark to work well. Try one taken in daylight, or keep it and we'll try anyway."
  if (q.blurry) return "Photo " + index + " looks blurry. Try a sharper one, or keep it and we'll try anyway."
  return null
}

export function qualityTag(q: QualityReport): string | null {
  return q.small ? "Small" : q.dark ? "Too dark" : q.blurry ? "Blurry" : null
}

/** Text that goes with shared images: the summary plus the inputs-only estimator URL (no photos, no token). */
export function shareText(summary: string, url: string): string {
  return summary + "\n" + url
}

export function mailtoHref(subject: string, body: string): string {
  return "mailto:?subject=" + encodeURIComponent(subject) + "&body=" + encodeURIComponent(body)
}
