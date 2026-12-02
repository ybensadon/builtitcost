import { connection } from "next/server"
import { adminJson, guardAdminApi } from "@/lib/admin-api"
import { listReviewQueue } from "@/lib/admin-store"
import { serializeProject } from "@/lib/admin-serialize"

const SCOPES = ["attention", "private", "recent", "all"] as const
type Scope = (typeof SCOPES)[number]

/**
 * GET /api/admin/reviews?scope=attention|private|recent|all&reason=<code>&limit=<1-200>
 * Authorization: Bearer <ADMIN_SECRET>
 * The queue of visitor projects (private, last 14 days, or with an unapproved photo) with their photos.
 */
export async function GET(request: Request) {
  await connection()
  const blocked = await guardAdminApi(request)
  if (blocked) return blocked
  const params = new URL(request.url).searchParams
  const requested = params.get("scope") ?? "attention"
  if (!SCOPES.includes(requested as Scope)) return adminJson({ error: `scope must be one of ${SCOPES.join(", ")}` }, 400)
  const limit = Math.min(200, Math.max(1, Number.parseInt(params.get("limit") ?? "100", 10) || 100))
  const reason = params.get("reason")?.replace(/[^a-z_]/g, "") || undefined
  const rows = await listReviewQueue({ scope: requested as Scope, reason, take: limit })
  const projects = rows.map(serializeProject)
  const photosToReview = projects.reduce((sum, project) => sum + project.photos.filter((photo) => photo.status !== "approved").length, 0)
  return adminJson({
    generatedAt: new Date().toISOString(),
    scope: requested,
    counts: { projects: projects.length, photosNeedingReview: photosToReview },
    projects,
  })
}
