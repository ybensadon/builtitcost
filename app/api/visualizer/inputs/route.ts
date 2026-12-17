import { connection } from "next/server"
import { flagOff, jobFrom, tokenFrom, vizJson } from "@/lib/visualizer/http"
import { defaultDeps, lookupSession } from "@/lib/visualizer/service"
import { sanitizeInputs } from "@/lib/visualizer/inputs"

/** PUT { job, inputs }: saves the visitor's own estimate inputs with a live session (never creates one). */
export async function PUT(request: Request) {
  await connection()
  const body = (await request.json().catch(() => null)) as Record<string, unknown> | null
  const job = jobFrom(body?.job)
  const off = flagOff(job)
  if (off) return off
  if (!job) return vizJson({ error: "Unknown job." }, 400)
  const deps = await defaultDeps()
  const lookup = await lookupSession(tokenFrom(request), deps)
  if (lookup.status !== "live") return vizJson({ saved: false })
  const clean = sanitizeInputs(body?.inputs)
  if (!clean) return vizJson({ error: "Bad inputs." }, 400)
  await deps.store.saveInputs(lookup.session.id, { ...(lookup.session.inputs ?? {}), [job]: clean })
  return vizJson({ saved: true })
}
