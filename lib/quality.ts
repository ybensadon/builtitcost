/**
 * One classifier for every project a visitor publishes, and for the review scan
 * that re-checks stored rows. It is pure: everything it needs about the world
 * (recent publishes, existing rows, the submitter's hashed identity) arrives in
 * the context, so the same stored fields always give the same answer.
 *
 * Tiers
 *   rejected  nothing is saved
 *   private   saved for the creator, noindex, not in the sitemap, not featured
 *   public    indexed and eligible to be featured (subject to the caps in estimates-store)
 *
 * Reasons are machine-readable codes so the admin queue and the scan script can filter on them.
 */
import { getMaterial } from "@/data/prices"
import { projectMeta } from "@/data/projects"
import { windowUnits } from "@/lib/job-metrics"
import { createInput } from "@/lib/estimate"
import { regionFromZip } from "@/lib/regions"
import type { ComputedEstimate, EstimateInput, EstimateLine, ProjectType } from "@/lib/types"

export type QualityTier = "rejected" | "private" | "public"

export const REJECT_REASONS = [
  "no_area",
  "no_lines",
  "contact_info",
  "link",
  "profanity",
  "prompt_injection",
  "gibberish",
  "placeholder_location",
  "invalid_size",
  "totals_mismatch",
  "junk_custom_prices",
  "duplicate",
  "duplicate_repeat",
  "example_defaults",
  "empty_analysis",
] as const

export const PRIVATE_REASONS = [
  "few_lines",
  "low_total",
  "small_area",
  "missing_location",
  "bad_state",
  "price_overrides",
  "generic_title",
  "near_duplicate",
  "short_session",
  "repeat_ip",
  "admin_ip",
  "zip_mismatch",
  "short_narrative",
  "default_form",
  "placeholder_text",
  "photo_flagged",
  "unpublished",
] as const

export type RejectReason = (typeof REJECT_REASONS)[number]
export type PrivateReason = (typeof PRIVATE_REASONS)[number]
export type QualityReason = RejectReason | PrivateReason

const REJECT_SET = new Set<string>(REJECT_REASONS)

export interface Classification {
  tier: QualityTier
  reasons: QualityReason[]
}

/** Just enough of an existing row to compare against. */
export interface ExistingProject {
  slug: string
  projectType: string
  tier: string
  variant: string
  city: string
  state: string
  locationSlug: string
  lengthFt: number
  widthFt: number
  materialTotal: number
  visibility: string
  source: string
  ipHash: string | null
  sessionHash: string | null
  createdAt: Date
}

export interface QualityContext {
  /** The input as parsed, before cleanInput stripped emails and phone numbers. */
  raw?: EstimateInput
  /** Rendered narrative, for the word-count gate. */
  narrative?: string
  now?: Date
  ipHash?: string | null
  sessionHash?: string | null
  /** Milliseconds from first form interaction to submit. Unknown when null. */
  formEngagedMs?: number | null
  /** Publishes from this IP or session in the last 10 minutes, not counting this one. */
  recentPublishes?: number
  isAdminIp?: boolean
  /** Public and library rows of the same type and place, plus this submitter's rows from the last 24 hours. */
  existing?: ExistingProject[]
  /** Library rows are only checked for text, math, and size problems. */
  isLibrary?: boolean
  /** True when a configured moderation provider flagged a photo. */
  photoFlagged?: boolean
  /** Set by the admin queue when it re-runs the classifier. */
  skipSoftSignals?: boolean
}

type EstimateView = Pick<ComputedEstimate, "floorArea" | "materialTotal" | "lines" | "multiplier">

/** A complete list can be three cited lines, as with windows or a laminate top. */
export const MIN_LINES = 3
export const MIN_TOTAL = 250
export const MIN_AREA = 20
export const MIN_LINEAR_FT = 8
export const MIN_NARRATIVE_WORDS = 200
export const SHORT_SESSION_MS = 3000
export const SHORTISH_SESSION_MS = 8000

export const USPS_STATES = new Set(
  "AL AK AZ AR CA CO CT DE DC FL GA HI ID IL IN IA KS KY LA ME MD MA MI MN MS MO MT NE NV NH NJ NM NY NC ND OH OK OR PA RI SC SD TN TX UT VT VA WA WV WI WY PR GU VI AS MP".split(" "),
)

/** First digit(s) of a ZIP for each state, from the USPS ZIP prefix table. */
const STATE_ZIP_DIGITS: Record<string, string> = {
  AL: "3", AK: "9", AZ: "8", AR: "7", CA: "9", CO: "8", CT: "0", DE: "1", DC: "2", FL: "3", GA: "3", HI: "9", ID: "8",
  IL: "6", IN: "4", IA: "5", KS: "6", KY: "4", LA: "7", ME: "0", MD: "2", MA: "0", MI: "4", MN: "5", MS: "3", MO: "6",
  MT: "5", NE: "6", NV: "8", NH: "0", NJ: "0", NM: "8", NY: "01", NC: "2", ND: "5", OH: "4", OK: "7", OR: "9", PA: "1",
  RI: "0", SC: "2", SD: "5", TN: "3", TX: "7", UT: "8", VT: "0", VA: "2", WA: "9", WV: "2", WI: "5", WY: "8",
  PR: "0", GU: "9", VI: "0", AS: "9", MP: "9",
}

// ---------------------------------------------------------------------------
// Text checks
// ---------------------------------------------------------------------------

const EMAIL = /[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}/i
const PHONE = /(?:\+?1[-.\s]?)?\(?\d{3}\)?[-.\s]?\d{3}[-.\s]?\d{4}/
const LINK = /https?:\/\/|\bwww\.|mailto:|\bftp:\/\//i
const DOMAIN =
  /\b[a-z0-9][a-z0-9-]{1,}\.(?:com|net|org|info|biz|io|co|us|me|xyz|top|site|online|shop|app|dev|ru|cn|tk|ml|ly|link|click|store|club|vip|live|tv|cc)\b/i

const PLACEHOLDERS = new Set([
  "test", "testing", "tester", "asdf", "qwer", "qwerty", "lorem", "ipsum", "dolor", "xxx", "xxxx", "hello", "hi", "foo",
  "bar", "baz", "dummy", "placeholder", "todo", "blah", "abc", "abcd", "na", "none", "unknown", "city", "town", "here",
  "something", "nothing", "null", "undefined", "tbd", "asd", "sdf", "zzz",
])
const KEYBOARD = ["qwertyuiop", "asdfghjkl", "zxcvbnm", "1234567890", "0987654321", "poiuytrewq", "lkjhgfdsa", "mnbvcxz"]

const INJECTION = [
  /ignore (?:all |any |the |your )?(?:previous|prior|above|earlier)/i,
  /ignore (?:all |any )?instructions/i,
  /disregard (?:all |any |the |your )?(?:previous|prior|above|instructions)/i,
  /system prompt/i,
  /\byou are now\b/i,
  /\bact as\b/i,
  /\bjailbreak/i,
  /developer mode/i,
  /<\s*\/?\s*(?:script|iframe|img|svg)\b/i,
  /\bas an ai\b/i,
  /\bnew instructions\b/i,
]

// Whole-token matches avoid flagging real places (Dickinson, Cumming, Essex, Scunthorpe-style names).
const PROFANE_TOKENS = new Set([
  "ass", "asshole", "dick", "cock", "tits", "pussy", "penis", "vagina", "porn", "porno", "sex", "cum", "slut", "whore",
  "bitch", "bastard", "cunt", "twat", "wank", "nazi", "hitler", "kkk", "fag", "faggot", "retard", "rape", "rapist",
])
const PROFANE_STEMS = ["fuck", "shit", "cunt", "nigger", "nigga", "faggot", "bitch", "whore", "motherfuck", "asshole"]

function normalizeLeet(value: string): string {
  return value
    .toLowerCase()
    .replace(/@/g, "a")
    .replace(/\$/g, "s")
    .replace(/0/g, "o")
    .replace(/1|!/g, "i")
    .replace(/3/g, "e")
    .replace(/5/g, "s")
    .replace(/7/g, "t")
}

export function hasProfanity(value: string): boolean {
  const base = normalizeLeet(value)
  const tokens = base.split(/[^a-z]+/).filter(Boolean)
  if (tokens.some((token) => PROFANE_TOKENS.has(token))) return true
  // Evasion such as f.u.c.k or f u c k: squash separators between single letters.
  const squashed = base.replace(/(?<=\b[a-z])[\s._*-]+(?=[a-z]\b)/g, "").replace(/([a-z])\1{2,}/g, "$1")
  const joined = squashed.replace(/[^a-z]/g, "")
  return PROFANE_STEMS.some((stem) => squashed.includes(stem) || (tokens.length <= 3 && joined.includes(stem)))
}

export function hasPromptInjection(value: string): boolean {
  if (INJECTION.some((pattern) => pattern.test(value))) return true
  return value.length > 40 && /\b(?:write|prompt|instruction|respond|output|pretend)\b/i.test(value) && /\b(?:prompt|instruction|you|model|ai)\b/i.test(value)
}

export function hasContactInfo(value: string): boolean {
  return EMAIL.test(value) || PHONE.test(value)
}

export function hasLink(value: string): boolean {
  return LINK.test(value) || DOMAIN.test(value)
}

function normalizeWords(value: string): string[] {
  return value
    .toLowerCase()
    .replace(/n\/a/g, "na")
    .replace(/[^a-z0-9\s]/g, " ")
    .split(/\s+/)
    .filter(Boolean)
}

/** True when the whole field is a placeholder, or is built only from placeholder tokens. */
export function isPlaceholderText(value: string): boolean {
  const words = normalizeWords(value)
  if (words.length === 0) return false
  if (words.every((word) => PLACEHOLDERS.has(word))) return true
  return words.every((word) => isRepeatedChar(word) || isKeyboardWalk(word) || PLACEHOLDERS.has(word))
}

function isRepeatedChar(word: string): boolean {
  return word.length >= 4 && /^(.)\1+$/.test(word)
}

function isKeyboardWalk(word: string): boolean {
  if (word.length < 6) return false
  return KEYBOARD.some((row) => row.includes(word))
}

export function looksLikeGibberish(value: string): boolean {
  const tokens = value.toLowerCase().split(/[^a-z]+/).filter((token) => token.length >= 6)
  return tokens.some((token) => {
    const vowels = (token.match(/[aeiouy]/g) ?? []).length
    const consonants = token.length - vowels
    return vowels === 0 ? true : consonants / vowels > 8
  })
}

function letterCount(value: string): number {
  return (value.match(/[a-z]/gi) ?? []).length
}

function freeText(input: EstimateInput): string[] {
  const fields: string[] = [input.city, input.state, input.variant ?? ""]
  for (const room of input.sketch?.rooms ?? []) fields.push(room.name)
  for (const line of input.customLines ?? []) fields.push(line.name, line.category, line.unit)
  for (const edit of Object.values(input.edits ?? {})) if (edit.name) fields.push(edit.name)
  return fields.filter((field) => typeof field === "string" && field.length > 0)
}

// ---------------------------------------------------------------------------
// Fingerprints and similarity
// ---------------------------------------------------------------------------

export function fingerprintOf(parts: {
  projectType: string
  tier: string
  variant: string
  city: string
  state: string
  lengthFt: number
  widthFt: number
  materialTotal: number
}): string {
  return [
    parts.projectType,
    parts.tier,
    (parts.variant ?? "").toLowerCase(),
    parts.city.trim().toLowerCase(),
    parts.state.trim().toLowerCase(),
    Math.round(parts.lengthFt),
    Math.round(parts.widthFt),
    Math.round(parts.materialTotal / 5) * 5,
  ].join("|")
}

export function fingerprintForSubmission(input: EstimateInput, estimate: Pick<ComputedEstimate, "materialTotal">): string {
  return fingerprintOf({
    projectType: input.projectType,
    tier: input.tier,
    variant: input.variant ?? "",
    city: input.city,
    state: input.state,
    lengthFt: input.lengthFt,
    widthFt: input.widthFt,
    materialTotal: estimate.materialTotal,
  })
}

export function fingerprintForExisting(row: ExistingProject): string {
  return fingerprintOf(row)
}

function within(a: number, b: number, fraction: number): boolean {
  const base = Math.max(Math.abs(a), Math.abs(b), 1e-9)
  return Math.abs(a - b) / base <= fraction
}

function isNearDuplicate(
  input: EstimateInput,
  estimate: Pick<ComputedEstimate, "materialTotal">,
  locationSlug: string,
  row: ExistingProject,
): boolean {
  return (
    row.projectType === input.projectType &&
    row.tier === input.tier &&
    row.locationSlug === locationSlug &&
    within(row.lengthFt, input.lengthFt, 0.1) &&
    within(row.widthFt, input.widthFt, 0.1) &&
    within(row.materialTotal, estimate.materialTotal, 0.08)
  )
}

// ---------------------------------------------------------------------------
// Size bounds
// ---------------------------------------------------------------------------

const AREA_MAX: Partial<Record<ProjectType, number>> = {
  kitchen: 2000, bathroom: 2000, laundry: 2000, office: 2000, closet: 2000, vanity: 2000, backsplash: 2000, cabinets: 2000, counters: 2000,
  flooring: 6000, painting: 6000, drywall: 6000, basement: 6000, addition: 6000,
  deck: 8000, decking: 8000, patio: 8000, concrete: 8000, driveway: 8000, shed: 8000, siding: 8000, roofing: 8000,
}
const LINEAR: ReadonlySet<ProjectType> = new Set<ProjectType>(["fence", "gutters", "retaining"])

export function hasImpossibleSize(input: EstimateInput, estimate: Pick<ComputedEstimate, "floorArea">): boolean {
  const type = input.projectType
  if (LINEAR.has(type)) return input.lengthFt < 1 || input.lengthFt > 500
  if (type === "windows") {
    const units = windowUnits(input)
    return units < 1 || units > 40
  }
  const max = AREA_MAX[type] ?? 8000
  return estimate.floorArea < 1 || estimate.floorArea > max
}

function isThin(input: EstimateInput, estimate: Pick<ComputedEstimate, "floorArea">): boolean {
  if (LINEAR.has(input.projectType)) return input.lengthFt < MIN_LINEAR_FT
  if (input.projectType === "windows") return false
  return estimate.floorArea < MIN_AREA
}

// ---------------------------------------------------------------------------
// Defaults
// ---------------------------------------------------------------------------

/** True when every dimension is one of the sizes the form or wizard pre-fills. */
export function hasDefaultDimensions(input: EstimateInput): boolean {
  const preset = createInput(input.projectType)
  const typical = projectMeta(input.projectType).typical
  const candidates = [
    { length: preset.lengthFt, width: preset.widthFt },
    ...typical.slice(0, 2).map((row) => ({ length: row.length, width: row.width })),
  ]
  return candidates.some((row) => Math.round(row.length) === Math.round(input.lengthFt) && Math.round(row.width) === Math.round(input.widthFt))
}

// ---------------------------------------------------------------------------
// The classifier
// ---------------------------------------------------------------------------

function pricedLines(lines: EstimateLine[]): EstimateLine[] {
  return lines.filter((line) => line.lineTotal > 0)
}

function catalogOverrides(input: EstimateInput, estimate: EstimateView): number {
  let count = 0
  for (const line of estimate.lines) {
    if (line.source === "custom") continue
    const edit = input.edits?.[line.id]
    if (edit?.unitPrice == null) continue
    try {
      const fileUnit = getMaterial(line.materialId).prices[line.tier] * estimate.multiplier
      if (fileUnit <= 0) continue
      const ratio = line.unitPrice / fileUnit
      if (ratio < 0.25 || ratio > 4) count += 1
    } catch {
      /* an unknown catalog id is not a price problem */
    }
  }
  return count
}

function zipDisagrees(input: EstimateInput): boolean {
  const zip = input.zip.trim()
  if (!/^\d{5}/.test(zip)) return false
  const state = input.state.trim().toUpperCase()
  const digits = STATE_ZIP_DIGITS[state]
  if (!digits) return false
  if (state === "TX" && zip.startsWith("885")) return false
  if (!digits.includes(zip[0])) return true
  // A region match is the minimum; a ZIP with no region at all is also a mismatch.
  return regionFromZip(zip) === null
}

export function classifySubmission(
  input: EstimateInput,
  estimate: EstimateView,
  context: QualityContext = {},
): Classification {
  const reasons = new Set<QualityReason>()
  const raw = context.raw ?? input
  const now = context.now ?? new Date()

  // --- C.2b impossible inputs -------------------------------------------------
  if (!(estimate.floorArea >= 1)) reasons.add("no_area")
  const priced = pricedLines(estimate.lines)
  if (estimate.lines.length === 0) reasons.add("no_lines")
  if (!reasons.has("no_area") && hasImpossibleSize(input, estimate)) reasons.add("invalid_size")
  const lineSum = estimate.lines.reduce((sum, line) => sum + line.lineTotal, 0)
  if (!Number.isFinite(estimate.materialTotal) || Math.abs(lineSum - estimate.materialTotal) > 0.05) reasons.add("totals_mismatch")
  const expensiveCustom = (input.customLines ?? []).filter((line) => line.unitPrice > 10000).length
  if (expensiveCustom > 2) reasons.add("junk_custom_prices")

  // --- C.2a text checks, on the raw fields so silent stripping cannot hide them
  for (const field of freeText(raw)) {
    if (hasContactInfo(field)) reasons.add("contact_info")
    if (hasLink(field)) reasons.add("link")
    if (hasProfanity(field)) reasons.add("profanity")
    if (hasPromptInjection(field)) reasons.add("prompt_injection")
  }
  for (const field of freeText(input)) {
    if (field.length >= 6 && looksLikeGibberish(field)) reasons.add("gibberish")
  }
  const city = input.city.trim()
  const state = input.state.trim()
  if (city && isPlaceholderText(city)) reasons.add("placeholder_location")
  if (state && !USPS_STATES.has(state.toUpperCase()) && isPlaceholderText(state)) reasons.add("placeholder_location")
  if (city && letterCount(city) === 0) reasons.add("placeholder_location")
  const otherPlaceholder = freeText(input).some(
    (field) => field !== input.city && field !== input.state && field.trim().length > 0 && isPlaceholderText(field),
  )
  if (otherPlaceholder) reasons.add("placeholder_text")

  // --- Defaults ------------------------------------------------------------
  const defaults = hasDefaultDimensions(input)
  const locationBlank = !city || !state
  if (defaults && (locationBlank || reasons.has("placeholder_location")) && !context.isLibrary) reasons.add("example_defaults")

  // --- C.2c duplicates ------------------------------------------------------
  const existing = context.existing ?? []
  if (!context.isLibrary && existing.length > 0) {
    const fingerprint = fingerprintForSubmission(input, estimate)
    const day = 24 * 60 * 60 * 1000
    for (const row of existing) {
      if (fingerprintForExisting(row) !== fingerprint) continue
      const sameSubmitter =
        (context.ipHash && row.ipHash === context.ipHash) || (context.sessionHash && row.sessionHash === context.sessionHash)
      if (row.visibility === "public" || row.source === "library") reasons.add("duplicate")
      else if (sameSubmitter && now.getTime() - row.createdAt.getTime() < day) reasons.add("duplicate_repeat")
    }
    const placeSlug = slugLocation(city, state)
    if (!reasons.has("duplicate") && !reasons.has("duplicate_repeat")) {
      if (existing.some((row) => row.visibility === "public" && isNearDuplicate(input, estimate, placeSlug, row))) {
        reasons.add("near_duplicate")
      }
    }
  }

  // --- C.3 private conditions ----------------------------------------------
  if (priced.length < MIN_LINES) reasons.add("few_lines")
  if (estimate.materialTotal < MIN_TOTAL) reasons.add("low_total")
  if (isThin(input, estimate)) reasons.add("small_area")
  if (!city || !state) reasons.add("missing_location")
  else {
    if (!USPS_STATES.has(state.toUpperCase()) || state.length !== 2) reasons.add("bad_state")
    if (letterCount(city) < 2) reasons.add("missing_location")
  }
  if (catalogOverrides(input, estimate) >= 3) reasons.add("price_overrides")
  if (zipDisagrees(input)) reasons.add("zip_mismatch")
  if (context.narrative != null && context.narrative.split(/\s+/).filter(Boolean).length < MIN_NARRATIVE_WORDS) {
    reasons.add("short_narrative")
  }
  if (context.photoFlagged) reasons.add("photo_flagged")

  // --- D.3 soft test signals, evaluated at submit time only ----------------
  if (!context.skipSoftSignals && !context.isLibrary) {
    const engaged = context.formEngagedMs
    if (engaged != null && engaged < SHORT_SESSION_MS) reasons.add("short_session")
    if (defaults && !locationBlank && engaged != null && engaged < SHORTISH_SESSION_MS) reasons.add("default_form")
    if ((context.recentPublishes ?? 0) >= 3) reasons.add("repeat_ip")
    if (context.isAdminIp) reasons.add("admin_ip")
  }

  const list = [...reasons]
  const rejected = list.some((reason) => REJECT_SET.has(reason))
  return { tier: rejected ? "rejected" : list.length > 0 ? "private" : "public", reasons: list }
}

function slugLocation(city: string, state: string): string {
  const slug = (value: string) =>
    value
      .normalize("NFKD")
      .toLowerCase()
      .replace(/&/g, " and ")
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "")
  if (!city.trim() || !state.trim()) return ""
  return `${slug(city)}-${slug(state)}`
}

/** What a visitor is told. It never accuses and never names the rule that fired. */
export function rejectionMessage(reasons: QualityReason[]): string {
  if (reasons.includes("duplicate") || reasons.includes("duplicate_repeat")) {
    return "A page for a project this close to yours already exists. Change a dimension, the tier, the city, or a line, and publish again."
  }
  if (reasons.includes("example_defaults")) {
    return "Add your city and change the size to match your project, then publish again."
  }
  if (reasons.includes("no_area") || reasons.includes("no_lines")) {
    return "Add a room size before publishing."
  }
  if (reasons.includes("invalid_size") || reasons.includes("totals_mismatch") || reasons.includes("junk_custom_prices")) {
    return "This project could not be published. Check the sizes and prices, then try again. Your entries are still here."
  }
  return "This project could not be published. Check the city and any names you typed, remove links or contact details, and try again. Your entries are still here."
}

export function reasonsToString(reasons: QualityReason[]): string {
  return reasons.join(", ")
}

export function reasonsFromString(value: string): QualityReason[] {
  return value
    .split(",")
    .map((part) => part.trim())
    .filter(Boolean) as QualityReason[]
}

const REASON_LABELS: Record<QualityReason, string> = {
  no_area: "No area",
  no_lines: "No lines",
  contact_info: "Contact info in text",
  link: "Link in text",
  profanity: "Profanity",
  prompt_injection: "Prompt-injection text",
  gibberish: "Gibberish text",
  placeholder_location: "Placeholder city/state",
  invalid_size: "Impossible size",
  totals_mismatch: "Totals do not add up",
  junk_custom_prices: "Junk custom prices",
  duplicate: "Duplicate of a public page",
  duplicate_repeat: "Repeat of own submission",
  example_defaults: "Untouched example defaults",
  empty_analysis: "Empty analysis",
  few_lines: "Few priced lines",
  low_total: "Low total",
  small_area: "Small area",
  missing_location: "Missing city or state",
  bad_state: "Unknown state",
  price_overrides: "Many price overrides",
  generic_title: "Generic title",
  near_duplicate: "Near-duplicate",
  short_session: "Very short session",
  repeat_ip: "Repeat submitter",
  admin_ip: "Admin IP",
  zip_mismatch: "ZIP/state mismatch",
  short_narrative: "Short narrative",
  default_form: "Default form values",
  placeholder_text: "Placeholder text",
  photo_flagged: "Photo flagged",
  unpublished: "Unpublished",
}

export function reasonLabel(reason: string): string {
  return REASON_LABELS[reason as QualityReason] ?? reason
}
