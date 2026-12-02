import { connection } from "next/server"
import { adminJson, expireReviewCaches, guardAdminApi, readJsonObject } from "@/lib/admin-api"
import { applyReview, type ReviewAction } from "@/lib/admin-store"
import { prisma } from "@/lib/db"

const DECISIONS: Record<string, ReviewAction> = { publish: "make-public", delete: "delete", keep_private: "keep-private" }

/**
 * POST /api/admin/reviews/projects/{id}   (the project's id or slug)
 * Authorization: Bearer <ADMIN_SECRET>
 * Body: { "decision": "publish" | "delete" | "keep_private" }
 * 200 applied | 400 bad body | 404 gone | 422 refused (publish of something that would be rejected today).
 */
export async function POST(request: Request, context: { params: Promise<{ id: string }> }) {
  await connection()
  const blocked = await guardAdminApi(request)
  if (blocked) return blocked
  const { id } = await context.params
  const body = await readJsonObject(request)
  const decision = typeof body?.decision === "string" ? body.decision : ""
  const action = DECISIONS[decision]
  if (!action) return adminJson({ ok: false, error: `decision must be one of ${Object.keys(DECISIONS).join(", ")}` }, 400)

  const row = await prisma.estimate.findFirst({ where: { OR: [{ id }, { slug: id }] }, select: { slug: true } })
  if (!row) return adminJson({ ok: false, error: "That project no longer exists." }, 404)

  const outcome = await applyReview(row.slug, action, "api")
  if (outcome.ok) {
    expireReviewCaches(row.slug)
    return adminJson({ ok: true, target: "project", slug: row.slug, decision, outcome: "applied", message: outcome.message })
  }
  const status = outcome.code === "not_found" ? 404 : outcome.code === "refused" ? 422 : 502
  return adminJson({ ok: false, target: "project", slug: row.slug, decision, outcome: outcome.code === "refused" ? "refused" : "failed", error: outcome.message }, status)
}
