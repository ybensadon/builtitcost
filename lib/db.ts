import { PrismaClient } from "@prisma/client"

const globalForPrisma = globalThis as unknown as { prisma?: PrismaClient }

function databaseUrl(): string | undefined {
  const url = process.env.DATABASE_URL
  if (!url || /connection_limit=/.test(url)) return url
  const join = url.includes("?") ? "&" : "?"
  return `${url}${join}connection_limit=1&pool_timeout=20`
}

const url = databaseUrl()

export const prisma =
  globalForPrisma.prisma ??
  new PrismaClient({
    log: process.env.NODE_ENV === "development" ? ["error", "warn"] : ["error"],
    ...(url ? { datasources: { db: { url } } } : {}),
  })

if (process.env.NODE_ENV !== "production") globalForPrisma.prisma = prisma
