import { RELATED_TYPES } from "@/data/related-types"
import { hashString } from "@/lib/hash"
import type { ProjectType, Tier } from "@/lib/types"

export interface Relatable {
  slug: string
  projectType: ProjectType
  tier: Tier
  regionId: string
  state: string
  city: string
  /** "visitor" projects are capped per type in a rail. Anything else is treated as library. */
  source?: string
}

const SAME_CAP = 4
const RELATED_CAP = 3
export const RELATED_COUNT = 8
const MIN_INCOMING = 3
/** At most this many visitor projects of one type in a single rail. */
export const VISITOR_RAIL_CAP = 2

export function relatedSlugs<T extends Relatable>(items: T[], count = RELATED_COUNT): Map<string, string[]> {
  const lists = new Map<string, string[]>()
  const sorted = [...items].sort((a, b) => (a.slug < b.slug ? -1 : a.slug > b.slug ? 1 : 0))
  for (const item of sorted) {
    lists.set(item.slug, pick(item, sorted, count).map((other) => other.slug))
  }
  repair(lists, sorted, count)
  const bySlug = new Map(sorted.map((item) => [item.slug, item]))
  for (const [slug, list] of lists) lists.set(slug, capVisitors(list, bySlug))
  return lists
}

/** Keep library items as they are and let each project type contribute at most VISITOR_RAIL_CAP visitor projects. */
export function capVisitors<T extends Relatable>(list: string[], bySlug: Map<string, T>): string[] {
  const seen = new Map<string, number>()
  return list.filter((slug) => {
    const item = bySlug.get(slug)
    if (!item || item.source !== "visitor") return true
    const used = seen.get(item.projectType) ?? 0
    if (used >= VISITOR_RAIL_CAP) return false
    seen.set(item.projectType, used + 1)
    return true
  })
}

export function scoreRelated(current: Relatable, other: Relatable): number {
  let score = 0
  if (other.projectType === current.projectType) score += 1000
  else {
    const index = RELATED_TYPES[current.projectType].indexOf(other.projectType)
    if (index >= 0) score += 800 - index * 40
  }
  if (current.regionId && other.regionId === current.regionId) score += 70
  if (other.tier === current.tier) score += 40
  if (current.state && other.state === current.state) score += 25
  if (current.city && other.city === current.city) score += 15
  score += hashString(`${current.slug}|${other.slug}`) % 13
  return score
}

function pick<T extends Relatable>(current: T, items: T[], count: number): T[] {
  const ordered = rank(current, items)
  const same = ordered.filter((item) => item.projectType === current.projectType).slice(0, SAME_CAP)
  const relatedTypes = new Set(RELATED_TYPES[current.projectType])
  const chosen = new Set(same.map((item) => item.slug))
  const related = ordered.filter((item) => relatedTypes.has(item.projectType) && !chosen.has(item.slug)).slice(0, RELATED_CAP)
  for (const item of related) chosen.add(item.slug)
  const rest = ordered.filter((item) => !chosen.has(item.slug)).slice(0, Math.max(0, count - chosen.size))
  return [...same, ...related, ...rest].slice(0, count)
}

function rank<T extends Relatable>(current: T, items: T[]): T[] {
  return items
    .filter((item) => item.slug !== current.slug)
    .sort((a, b) => {
      const delta = scoreRelated(current, b) - scoreRelated(current, a)
      if (delta !== 0) return delta
      return a.slug < b.slug ? -1 : 1
    })
}

function incoming(lists: Map<string, string[]>): Map<string, number> {
  const counts = new Map<string, number>()
  for (const slug of lists.keys()) counts.set(slug, 0)
  for (const list of lists.values()) {
    for (const slug of list) counts.set(slug, (counts.get(slug) ?? 0) + 1)
  }
  return counts
}

function repair<T extends Relatable>(lists: Map<string, string[]>, items: T[], count: number) {
  for (let guard = 0; guard < items.length * 4; guard++) {
    const counts = incoming(lists)
    const orphans = items
      .filter((item) => (counts.get(item.slug) ?? 0) < MIN_INCOMING)
      .sort((a, b) => (a.slug < b.slug ? -1 : 1))
    if (orphans.length === 0) return
    let placedAny = false
    for (const orphan of orphans) {
      if ((incoming(lists).get(orphan.slug) ?? 0) >= MIN_INCOMING) continue
      const donors = [...items]
        .filter((item) => item.slug !== orphan.slug)
        .sort((a, b) => {
          const delta = scoreRelated(a, orphan) - scoreRelated(b, orphan)
          if (delta !== 0) return delta
          return a.slug < b.slug ? -1 : 1
        })
      let placed = false
      for (const donor of donors) {
        const list = lists.get(donor.slug)
        if (!list || list.includes(orphan.slug)) continue
        if (list.length < count) {
          list.push(orphan.slug)
          placed = true
          break
        }
        const countsNow = incoming(lists)
        for (let index = list.length - 1; index >= 0; index--) {
          const victim = list[index]
          if ((countsNow.get(victim) ?? 0) > MIN_INCOMING) {
            list.splice(index, 1)
            list.push(orphan.slug)
            placed = true
            break
          }
        }
        if (placed) break
      }
      if (placed) placedAny = true
    }
    if (!placedAny) return
  }
}
