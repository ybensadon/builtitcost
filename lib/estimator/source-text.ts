/**
 * Turns a fetched HTML page into plain text the evidence phrases in data/estimator/per-unit-ranges.ts can be
 * matched against: tags removed, entities decoded, dashes and quotes unified, whitespace collapsed.
 */
const NAMED: Record<string, string> = {
  amp: "&", lt: "<", gt: ">", quot: '"', apos: "'", nbsp: " ", ndash: "-", mdash: "-", rsquo: "'", lsquo: "'",
  rdquo: '"', ldquo: '"', hellip: "...", times: "x", prime: "'", Prime: '"',
}

export function decodeEntities(text: string): string {
  return text.replace(/&(#x[0-9a-f]+|#\d+|[a-z]+);/gi, (match, body: string) => {
    if (body[0] === "#") {
      const code = body[1] === "x" || body[1] === "X" ? parseInt(body.slice(2), 16) : parseInt(body.slice(1), 10)
      return Number.isFinite(code) ? String.fromCodePoint(code) : match
    }
    return NAMED[body] ?? match
  })
}

/** Normalizes text for comparison only (both the page and the phrase go through it). */
export function normalizeForMatch(text: string): string {
  return text
    .replace(/[\u2010-\u2015\u2212]/g, "-")
    .replace(/[\u2018\u2019\u2032\u0060]/g, "'")
    .replace(/[\u201c\u201d\u2033]/g, '"')
    .replace(/[\u00a0\u200b\u2009\u202f]/g, " ")
    .replace(/\s+/g, " ")
    .replace(/ ([.,;:!?)])/g, "$1")
    .replace(/\( /g, "(")
    .trim()
}

export function htmlToMatchText(html: string): string {
  const withoutScripts = html.replace(/<script[\s\S]*?<\/script>/gi, " ").replace(/<style[\s\S]*?<\/style>/gi, " ")
  return normalizeForMatch(decodeEntities(withoutScripts.replace(/<[^>]+>/g, " ")))
}

export function pageHasPhrase(pageText: string, phrase: string): boolean {
  return pageText.includes(normalizeForMatch(phrase))
}
