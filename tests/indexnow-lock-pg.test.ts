/**
 * Runs the boot lock against a local Postgres. Skipped unless DATABASE_URL is localhost,
 * so it can never touch a shared or production database. No IndexNow HTTP calls.
 */
import { describe, expect, it } from "vitest"

const url = process.env.DATABASE_URL ?? ""
const localDb = /@(127\.0\.0\.1|localhost)[:/]/.test(url)

describe.skipIf(!localDb)("IndexNow advisory lock on Postgres", () => {
  it("executes pg_try_advisory_lock(bigint) and reports a lock held by another session as false", async () => {
    const { PrismaClient } = await import("@prisma/client")
    const { prisma } = await import("@/lib/db")
    const { INDEXNOW_LOCK_KEY, productionIndexNowRuntime } = await import("@/lib/indexnow-startup")
    const other = new PrismaClient()
    const runtime = productionIndexNowRuntime()
    let otherHolds = false
    try {
      expect(await runtime.tryLock()).toBe(true)
      const held = await other.$queryRaw<Array<{ acquired: boolean }>>`
        SELECT pg_try_advisory_lock(${INDEXNOW_LOCK_KEY}::bigint) AS acquired
      `
      expect(held[0]?.acquired).toBe(false)
      await runtime.unlock()
      const again = await other.$queryRaw<Array<{ acquired: boolean }>>`
        SELECT pg_try_advisory_lock(${INDEXNOW_LOCK_KEY}::bigint) AS acquired
      `
      otherHolds = again[0]?.acquired === true
      expect(again[0]?.acquired).toBe(true)
    } finally {
      await runtime.unlock()
      if (otherHolds) {
        await other.$queryRaw`SELECT pg_advisory_unlock(${INDEXNOW_LOCK_KEY}::bigint)`
      }
      await other.$disconnect()
      await prisma.$disconnect()
    }
  })
})
