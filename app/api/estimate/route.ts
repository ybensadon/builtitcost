/**
 * Per-unit estimator API for the phase 2 UI. Pure computation over static data: no database, no key,
 * no outside call. Not for indexing (robots.txt disallows /api/estimate and responses carry noindex).
 *
 *   GET /api/estimate?job=roofing&size=1675&option=asphalt-architectural&tearOff=one-layer&zip=49503
 *   GET /api/estimate?job=flooring&size=300&option=lvp&removal=carpet&state=TX
 *   GET /api/estimate?job=painting&mode=rooms&rooms=bedroom:2,living-room:1&city=St.%20Louis,%20MO
 *   GET /api/estimate?job=painting&mode=room-size&roomSizes=144,192&scope=walls
 *   GET /api/estimate?job=roofing&catalog=1        -> options, defaults, limits, hidden options, sources
 *   GET /api/estimate?cities=plano,%20tx            -> "No ZIP?" city typeahead
 *   POST /api/estimate  (JSON body = EstimateInput)
 *
 * Errors: 400 { error, field }. Result shape: docs/estimator/result-object.md.
 */
import { estimate } from "@/lib/estimator/engine"
import { getJobCatalog } from "@/lib/estimator/jobs"
import { listStates, searchCities } from "@/lib/estimator/location"
import { inputFromQuery } from "@/lib/estimator/query"
import { EstimateInputError, type EstimateInput } from "@/lib/estimator/types"

const HEADERS = { "Cache-Control": "public, max-age=300", "X-Robots-Tag": "noindex" }

function bad(error: string, field: string) {
  return Response.json({ error, field }, { status: 400, headers: HEADERS })
}

function run(build: () => unknown) {
  try {
    return Response.json(build(), { headers: HEADERS })
  } catch (error) {
    if (error instanceof EstimateInputError) return bad(error.message, error.field)
    throw error
  }
}

export async function GET(request: Request) {
  const params = new URL(request.url).searchParams
  if (params.has("cities")) return run(() => ({ cities: searchCities(params.get("cities") ?? "", 10) }))
  if (params.has("states")) return run(() => ({ states: listStates() }))
  if (params.has("catalog")) {
    const job = params.get("job")
    if (job !== "roofing" && job !== "painting" && job !== "flooring") return bad("job must be roofing, painting or flooring.", "job")
    return run(() => getJobCatalog(job))
  }
  return run(() => estimate(inputFromQuery(params)))
}

export async function POST(request: Request) {
  let body: unknown
  try {
    body = await request.json()
  } catch {
    return bad("Body must be JSON.", "body")
  }
  return run(() => estimate(body as EstimateInput))
}
