import { connection } from "next/server"
import { goneSlugs } from "@/lib/admin-store"

/** Slugs of pages an admin unpublished or deleted. proxy.ts uses this to answer 410. */
export async function GET() {
  await connection()
  try {
    const slugs = await goneSlugs()
    return Response.json({ slugs }, { headers: { "Cache-Control": "public, max-age=30" } })
  } catch {
    return Response.json({ slugs: [] }, { status: 503 })
  }
}
