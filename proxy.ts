import { NextResponse, type NextRequest } from "next/server"
import { isGone } from "@/lib/gone"

/**
 * Pages an admin unpublished or deleted answer 410 Gone, not a soft 404, so search engines drop them.
 * The list comes from /api/gone and is cached for a minute. If it cannot be read the request passes through.
 */
export async function proxy(request: NextRequest) {
  const slug = request.nextUrl.pathname.replace(/^\/estimates\//, "").split("/")[0]
  if (slug && (await isGone(slug, request.nextUrl.origin))) {
    return new NextResponse(
      "<!doctype html><html lang=\"en\"><head><meta charset=\"utf-8\"><meta name=\"robots\" content=\"noindex\"><title>Removed</title></head><body><h1>This estimate was removed</h1><p><a href=\"/estimates\">Browse the estimate library</a></p></body></html>",
      { status: 410, headers: { "content-type": "text/html; charset=utf-8", "x-robots-tag": "noindex" } },
    )
  }
  return NextResponse.next()
}

export const config = {
  matcher: "/estimates/:slug",
}
