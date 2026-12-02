import { guardAdminApi } from "@/lib/admin-api"
import { removeOwnedPhoto } from "@/lib/photos/remove"
import { servePhoto } from "@/lib/photos/access"
import { photoSessionToken } from "@/lib/photos/session"

/**
 * Approved photos load for anyone (they are on public pages). Unapproved photos load only for the session
 * that uploaded them, or for an admin with `Authorization: Bearer <ADMIN_SECRET>`. Everyone else gets 404.
 * A request that carries an Authorization header goes through the admin API guard (rate limit, lockout).
 */
export async function GET(request: Request, context: { params: Promise<{ id: string }> }) {
  const { id } = await context.params
  let admin = false
  if (request.headers.get("authorization")) {
    const blocked = await guardAdminApi(request)
    if (blocked) return blocked
    admin = true
  }
  return servePhoto(id, { admin, ownerToken: await photoSessionToken() })
}

export async function DELETE(_request: Request, context: { params: Promise<{ id: string }> }) {
  const { id } = await context.params
  const token = await photoSessionToken()
  const result = await removeOwnedPhoto(id, token)
  return Response.json(result.body, { status: result.status })
}
