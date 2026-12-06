import { connection } from "next/server"
import { listLocations, getEstimate } from "@/lib/estimates-store"

/** Used by proxy.ts to 404 unknown estimate and location slugs on the first request. */
export async function GET(request: Request) {
  await connection()
  const url = new URL(request.url)
  const kind = url.searchParams.get("kind")
  const headers = { "Cache-Control": "private, no-store" }
  try {
    if (kind === "locations") {
      const locations = await listLocations()
      return Response.json({ slugs: locations.map((item) => item.slug) }, { headers })
    }
    if (kind === "estimate") {
      const slug = url.searchParams.get("slug") ?? ""
      if (!slug) return Response.json({ exists: false }, { headers })
      const estimate = await getEstimate(slug)
      const exists = Boolean(estimate && !estimate.unpublishedAt)
      return Response.json({ exists }, { headers })
    }
    return Response.json({ error: "unknown kind" }, { status: 400, headers })
  } catch {
    return Response.json({ slugs: [], exists: false }, { status: 503, headers })
  }
}
