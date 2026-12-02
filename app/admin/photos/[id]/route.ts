import { isAdmin } from "@/lib/admin-auth"
import { servePhoto } from "@/lib/photos/access"

/** Photo preview for the review page. The admin cookie is scoped to /admin, so thumbnails load from here. */
export async function GET(_request: Request, context: { params: Promise<{ id: string }> }) {
  const { id } = await context.params
  if (!(await isAdmin())) return new Response("Not found", { status: 404 })
  return servePhoto(id, { admin: true })
}
