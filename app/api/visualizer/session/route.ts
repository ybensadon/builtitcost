import { connection } from "next/server"
import { dropSession, flagOff, jobFrom, tokenFrom, vizJson } from "@/lib/visualizer/http"
import { defaultDeps, deleteSessionData, lookupSession, sessionView } from "@/lib/visualizer/service"

/** GET: the live session for this browser (or none / expired). DELETE: "Delete now". */
export async function GET(request: Request) {
  await connection()
  const off = flagOff()
  if (off) return off
  const deps = await defaultDeps()
  const lookup = await lookupSession(tokenFrom(request), deps)
  if (lookup.status !== "live") {
    const res = vizJson({ status: lookup.status })
    return lookup.status === "expired" ? dropSession(res, request) : res
  }
  const job = jobFrom(new URL(request.url).searchParams.get("job")) ?? undefined
  return vizJson({ status: "live", ...(await sessionView(lookup.session, deps, job)) })
}

export async function DELETE(request: Request) {
  await connection()
  const off = flagOff()
  if (off) return off
  const deps = await defaultDeps()
  const lookup = await lookupSession(tokenFrom(request), deps)
  if (lookup.status === "live") await deleteSessionData(lookup.session.id, deps)
  return dropSession(vizJson({ status: "deleted" }), request)
}
