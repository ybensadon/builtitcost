import { connection } from "next/server"
import { MAX_UPLOAD_BYTES } from "@/lib/visualizer/config"
import { FILE_MESSAGE } from "@/lib/visualizer/image"
import { flagOff, jobFrom, setSession, tokenFrom, vizJson } from "@/lib/visualizer/http"
import { defaultDeps, MESSAGES, sessionView, uploadPhoto } from "@/lib/visualizer/service"

/** POST multipart (file, job). Starts the 24-hour session on the first successful upload. */
export async function POST(request: Request) {
  await connection()
  if (Number(request.headers.get("content-length") ?? 0) > MAX_UPLOAD_BYTES + 64 * 1024) return vizJson({ error: FILE_MESSAGE }, 413)
  let form: FormData
  try {
    form = await request.formData()
  } catch {
    return vizJson({ error: MESSAGES.upload }, 400)
  }
  const job = jobFrom(form.get("job"))
  const off = flagOff(job)
  if (off) return off
  if (!job) return vizJson({ error: "Unknown job." }, 400)
  const file = form.get("file")
  if (!(file instanceof Blob)) return vizJson({ error: FILE_MESSAGE }, 400)
  const deps = await defaultDeps()
  const result = await uploadPhoto({ token: tokenFrom(request), job, contentType: file.type, bytes: Buffer.from(await file.arrayBuffer()) }, deps)
  if (!result.ok) return vizJson({ error: result.error }, result.status)
  const view = await sessionView((await deps.store.findSession(result.session.tokenHash)) ?? result.session, deps, job)
  const res = vizJson({ photo: result.photo, expiresAt: view.expiresAt, uploadsLeft: view.uploadsLeft, previewsLeft: view.previewsLeft })
  return result.newToken ? setSession(res, request, result.newToken, result.session.expiresAt) : res
}
