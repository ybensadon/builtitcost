import { connection } from "next/server"
import { prisma } from "@/lib/db"

export async function GET() {
  await connection()
  try {
    await prisma.$queryRaw`SELECT 1`
    return Response.json({ ok: true })
  } catch {
    return Response.json({ ok: false }, { status: 503 })
  }
}
