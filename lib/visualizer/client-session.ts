/**
 * Browser-side read of this browser's visualizer session (one request per page load, shared by the "Your
 * previews" bar and the estimator). Used only when the server rendered the page with the flag on.
 */
export interface ClientVizSession {
  status: "live"
  expiresAt: string
  previewsLeft: number
  uploadsLeft: number
  photos: { id: string; job: string; renders: { id: string }[] }[]
  inputs: Record<string, unknown> | null
}

let cache: Promise<ClientVizSession | null> | null = null

export function fetchVizSession(): Promise<ClientVizSession | null> {
  cache ??= fetch("/api/visualizer/session", { cache: "no-store" })
    .then((res) => (res.ok ? res.json() : null))
    .then((body) => (body && body.status === "live" ? (body as ClientVizSession) : null))
    .catch(() => null)
  return cache
}

export function forgetVizSession(): void {
  cache = null
}
