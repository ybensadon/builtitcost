import { getMaterial, type Tier } from "@/data/prices"
import { concreteBags } from "@/lib/job-metrics"
import { money } from "@/lib/format"

/**
 * How a concrete pour is bought, chosen so a bigger pour never prices below a
 * smaller one.
 *
 * Two ways to buy are priced for the same pour and the cheaper one is listed:
 *
 * 1. 80 lb bags (yield 0.60 cu ft each, QUIKRETE No. 1101).
 * 2. Ready-mix delivered as a short load. HomeGuide's concrete page (January 6,
 *    2026) says a short load is delivered in 1/4 cu yd steps from 1 to 11 yd,
 *    adds $53 per cu yd under 10 yd, and charges an on-site mixing fee of
 *    $110 (1 to 1.75 yd), $100 (2 to 2.75), $90 (3 to 3.75), $80 (4 to 4.75),
 *    $70 (5 to 5.75) or $60 (6 to 6.75). A full 10 yd truck has no adder.
 *
 * Because the fee steps down as the order grows, a slightly larger order can
 * cost less than a smaller one. The ready-mix option therefore prices the
 * cheapest order that covers the pour, which can be a larger order or a full
 * 10 yd truck. Both options only rise with pour size, so the cheaper of the
 * two does too.
 */

export type ConcreteMethod = "bags" | "ready-mix"

export interface ConcretePlan {
  method: ConcreteMethod
  /** Pour volume in cubic yards, before waste. */
  yards: number
  /** Bags ordered, when the method is bags. */
  bags: number
  /** Cubic yards on the order, waste included and rounded up to 1/4 yd, when ready-mix. */
  orderYards: number
  /** Short-load adder applies (an order under 10 yd). */
  shortLoad: boolean
  /** The id of the on-site mixing-fee price item, when one applies. */
  mixFeeId: string | null
  /** True when a full 10 yd truck beats a short load for this pour. */
  fullTruck: boolean
  bagCost: number
  readyMixCost: number
}

export const FULL_TRUCK_YARDS = 10
export const MIN_SHORT_LOAD_YARDS = 1

function roundUpQuarter(value: number): number {
  return Math.ceil(value * 4 - 1e-9) / 4
}

/** Price-item id for the on-site mixing fee on a short load of `orderYards`, or null above 6.75 yd. */
export function mixFeeIdFor(orderYards: number): string | null {
  if (orderYards < 1 || orderYards >= 7) return null
  return `mix-fee-${Math.floor(orderYards)}yd`
}

function readyMixCostFor(orderYards: number, tier: Tier): number {
  const mix = getMaterial("ready-mix").prices[tier]
  let total = money(orderYards * mix)
  if (orderYards < FULL_TRUCK_YARDS) {
    total += money(orderYards * getMaterial("short-load-adder").prices[tier])
    const fee = mixFeeIdFor(orderYards)
    if (fee) total += getMaterial(fee).prices[tier]
  }
  return total
}

export function planConcretePour(yards: number, tier: Tier): ConcretePlan {
  const bagMaterial = getMaterial("concrete-bag")
  const bags = yards > 0 ? Math.ceil(concreteBags(yards) * (1 + bagMaterial.waste) - 1e-9) : 0
  const bagCost = money(bags * bagMaterial.prices[tier])

  const needed = yards * (1 + getMaterial("ready-mix").waste)
  let orderYards = Math.max(MIN_SHORT_LOAD_YARDS, roundUpQuarter(needed))
  let readyMixCost = readyMixCostFor(orderYards, tier)
  let fullTruck = false
  if (orderYards < FULL_TRUCK_YARDS) {
    for (let candidate = orderYards + 0.25; candidate <= FULL_TRUCK_YARDS + 1e-9; candidate += 0.25) {
      const cost = readyMixCostFor(candidate, tier)
      if (cost < readyMixCost) {
        readyMixCost = cost
        orderYards = candidate
      }
    }
    fullTruck = orderYards >= FULL_TRUCK_YARDS && roundUpQuarter(needed) < FULL_TRUCK_YARDS
  }
  const shortLoad = orderYards < FULL_TRUCK_YARDS
  const method: ConcreteMethod = yards <= 0 || bagCost <= readyMixCost ? "bags" : "ready-mix"
  return {
    method,
    yards,
    bags,
    orderYards,
    shortLoad,
    mixFeeId: shortLoad ? mixFeeIdFor(orderYards) : null,
    fullTruck,
    bagCost,
    readyMixCost,
  }
}
