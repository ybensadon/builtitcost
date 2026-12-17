/**
 * Hourly retention sweep for the AI visualizer (DESIGN 11.7): deletes sessions past expiresAt with their photos
 * and previews. Expired sessions are also deleted on sight, and a storage lifecycle rule is the third layer.
 * Started from instrumentation.ts on the Node.js runtime in production, only when VISUALIZER_ENABLED is on.
 */
import { visualizerEnabled } from "./config"

let started = false

export function startVisualizerSweep(): void {
  if (started || !visualizerEnabled()) return
  started = true
  const run = async () => {
    try {
      const { defaultDeps, sweepExpired } = await import("./service")
      const removed = await sweepExpired(await defaultDeps())
      if (removed > 0) console.info("[visualizer] removed " + removed + " expired sessions")
    } catch (err) {
      console.error("[visualizer] sweep failed", err)
    }
  }
  void run()
  const timer = setInterval(run, 60 * 60 * 1000)
  timer.unref?.()
}
