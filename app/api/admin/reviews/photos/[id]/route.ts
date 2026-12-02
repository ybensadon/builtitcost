import { connection } from "next/server"
import { adminJson, expireReviewCaches, guardAdminApi, readJsonObject } from "@/lib/admin-api"
import { applyPhotoReview, type PhotoReviewAction } from "@/lib/admin-store"

const DECISIONS = new Set<PhotoReviewAction>(["approve", "delete"])

/**
 * POST /api/admin/reviews/photos/{id}
 * Authorization: Bearer <ADMIN_SECRET>
 * Body: { "decision": "approve" | "delete" }
 * delete removes the file from storage, then the record. A photo that moderation flagged cannot be approved (422).
 */
export async function POST(request: Request, context: { params: Promise<{ id: string }> }) {
  await connection()
  const blocked = await guardAdminApi(request)
  if (blocked) return blocked
  const { id } = await context.params
  const body = await readJsonObject(request)
  const decision = typeof body?.decision === "string" ? (body.decision as PhotoReviewAction) : undefined
  if (!decision || !DECISIONS.has(decision)) return adminJson({ ok: false, error: "decision must be one of approve, delete" }, 400)

  const outcome = await applyPhotoReview(id, decision, "api")
  if (outcome.ok) {
    expireReviewCaches()
    return adminJson({ ok: true, target: "photo", id, decision, outcome: "applied", message: outcome.message })
  }
  const status = outcome.code === "not_found" ? 404 : outcome.code === "refused" ? 422 : 502
  return adminJson({ ok: false, target: "photo", id, decision, outcome: outcome.code === "refused" ? "refused" : "failed", error: outcome.message }, status)
}
