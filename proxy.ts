import { NextResponse, type NextFetchEvent, type NextRequest } from "next/server"
import { renderHostRedirectUrl } from "@/lib/canonical-host"
import { blockedRegionResponse, shouldBlockRequest } from "@/lib/geo-block"
import { isGone } from "@/lib/gone"
import { estimateExists, isKnownGuideSlug, isKnownToolSlug, locationExists } from "@/lib/known-pages"

/**
 * Pages an admin unpublished or deleted answer 410 Gone, not a soft 404, so search engines drop them.
 * The list comes from /api/gone and is cached for a minute. If it cannot be read the request passes through.
 *
 * Unknown guide, tool, estimate, and location slugs are 404 here so the first hit is a real 404
 * (not a 200 PPR shell) and is never cached as a year-long s-maxage 200.
 * Guide and tool slugs come from the in-repo catalogs. Estimate and location slugs come from a
 * short-lived in-process snapshot read from the database, so a valid page does not call this server.
 *
 * Country blocking runs first for public pages and APIs. /api/health stays reachable so Render
 * health checks keep working. Loopback and private addresses are allowed through.
 * Verified Googlebot and Bingbot IPs are allowed through the country block.
 * Allowed traffic on builditcost.onrender.com then 301s to https://builditcost.com.
 */
/** Next metadata image routes that share the :slug matcher. */
const METADATA_IMAGE =
  /^(?:opengraph-image|twitter-image|apple-icon|icon)\d?(?:-[a-z0-9_]{6})?\.(?:gif|ico|jpe?g|png|svg)$/i

export function shouldBypassSlugCheck(pathname: string): boolean {
  // IndexNow and other root text files must never hit the slug 404 logic,
  // even if the matcher is later widened.
  if (pathname.endsWith(".txt")) return true
  // :slug matches a dotted segment, so opengraph-image.png was treated as
  // an unknown slug. The hashed ?opengraph-image.*.png URL uses that same
  // pathname. Pass Next's metadata image names only. Any other dotted path,
  // such as /guides/not-a-real-guide.png, stays a hard 404.
  const segment = pathname.split("/").pop() ?? ""
  return METADATA_IMAGE.test(segment)
}

export async function proxy(request: NextRequest, event: NextFetchEvent) {
  // Blocked countries never receive the Render-host redirect.
  if (await shouldBlockRequest(request)) return blockedRegionResponse()

  const { pathname } = request.nextUrl
  // Host canonicalization runs before slug checks so every public URL on the
  // Render hostname, including .txt files, lands on https://builditcost.com.
  // /api/health is skipped so deploy probes still get HTTP 200.
  const canonical = renderHostRedirectUrl(request)
  if (canonical) return NextResponse.redirect(canonical, 301)
  if (shouldBypassSlugCheck(pathname)) return NextResponse.next()
  const origin = request.nextUrl.origin
  const keepAlive = (promise: Promise<unknown>) => event.waitUntil(promise)

  const estimateSlug = matchSlug(pathname, "/estimates/")
  if (estimateSlug) {
    if (await isGone(estimateSlug, origin)) {
      return goneResponse()
    }
    const exists = await estimateExists(estimateSlug, keepAlive)
    if (exists === false) return notFoundResponse()
    return NextResponse.next()
  }

  const guideSlug = matchSlug(pathname, "/guides/")
  if (guideSlug && !isKnownGuideSlug(guideSlug)) return notFoundResponse()

  const toolSlug = matchSlug(pathname, "/tools/")
  if (toolSlug && !isKnownToolSlug(toolSlug)) return notFoundResponse()

  const locationSlug = matchSlug(pathname, "/locations/")
  if (locationSlug) {
    const exists = await locationExists(locationSlug, keepAlive)
    if (exists === false) return notFoundResponse()
  }

  return NextResponse.next()
}

export const config = {
  matcher: [
    // Site pages and APIs, minus Next internals, the favicon, and the Render health check.
    "/((?!_next/static|_next/image|favicon.ico|api/health/?$).*)",
  ],
}

function matchSlug(pathname: string, prefix: string): string | null {
  if (!pathname.startsWith(prefix)) return null
  const slug = pathname.slice(prefix.length).split("/")[0]
  return slug || null
}

function goneResponse(): NextResponse {
  return new NextResponse(
    "<!doctype html><html lang=\"en\"><head><meta charset=\"utf-8\"><meta name=\"robots\" content=\"noindex\"><title>Removed</title></head><body><h1>This estimate was removed</h1><p><a href=\"/estimates\">Browse the estimate library</a></p></body></html>",
    { status: 410, headers: { "content-type": "text/html; charset=utf-8", "x-robots-tag": "noindex", "cache-control": "private, no-cache, no-store, max-age=0, must-revalidate" } },
  )
}

function notFoundResponse(): NextResponse {
  return new NextResponse(
    "<!doctype html><html lang=\"en\"><head><meta charset=\"utf-8\"><meta name=\"robots\" content=\"noindex\"><title>Page not found</title></head><body><h1>That page is not in the notebook.</h1><p>The estimate may have been removed, or the address is off by a character.</p><p><a href=\"/estimates\">Browse estimates</a> · <a href=\"/guides\">Guides</a></p></body></html>",
    {
      status: 404,
      headers: {
        "content-type": "text/html; charset=utf-8",
        "x-robots-tag": "noindex",
        "cache-control": "private, no-cache, no-store, max-age=0, must-revalidate",
      },
    },
  )
}
