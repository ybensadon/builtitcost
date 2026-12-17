/**
 * Runs once when a Node.js server instance starts. The IndexNow sync is
 * fire-and-forget so it does not delay listen or the Render health check.
 *
 * Why a Postgres snapshot on boot, not a GitHub Action:
 * Render has no post-deploy hook. A GitHub Action would have to wait until
 * *this* deploy is live before pinging, which needs a Render API token (or a
 * version endpoint) — waiting only on the public key file is too early on later
 * deploys, because that file is already live from the previous release. Boot
 * plus a snapshot is self-contained: the new sitemap is already in process,
 * an advisory lock stops overlap from restarts or a second instance, and the
 * first run waits until https://builditcost.com/<key>.txt serves the key so
 * IndexNow can verify it. A first run with no snapshot pings only the seed
 * list, not all ~190 sitemap URLs. Restarts of the same release see an
 * unchanged snapshot and ping nothing.
 */
export async function register() {
  if (process.env.NEXT_RUNTIME === "edge") return
  if (process.env.NODE_ENV !== "production") return
  if (process.env.NEXT_PHASE === "phase-production-build") return
  // AI visualizer retention backstop (DESIGN 11.7): hourly sweep of expired sessions, only when the flag is on.
  void import("./lib/visualizer/sweep-startup")
    .then((mod) => mod.startVisualizerSweep())
    .catch((err) => {
      console.error("[visualizer] sweep hook failed", err)
    })
  if (process.env.INDEXNOW_DISABLE === "1") return
  void import("./lib/indexnow-startup")
    .then((mod) => mod.runIndexNowOnStartup())
    .catch((err) => {
      console.error("[indexnow] startup hook failed", err)
    })
}

