import { connection } from "next/server"
import { adminJson, guardAdminApi } from "@/lib/admin-api"
import { spendSettings, visualizerEnabled } from "@/lib/visualizer/config"
import { vizStore } from "@/lib/visualizer/store"

/**
 * GET /api/admin/visualizer-usage?days=<1-90>
 * Authorization: Bearer <ADMIN_SECRET>
 * Renders, failed renders and spend per UTC day, plus the configured cap (DESIGN 11.8 cost note).
 */
export async function GET(request: Request) {
  await connection()
  const blocked = await guardAdminApi(request)
  if (blocked) return blocked
  const days = Math.min(90, Math.max(1, Number.parseInt(new URL(request.url).searchParams.get("days") ?? "14", 10) || 14))
  const spend = spendSettings()
  return adminJson({
    enabled: visualizerEnabled(),
    dailyCapUsd: spend.dailyCapUsd,
    costPerRenderUsd: spend.costPerRenderUsd,
    days: await vizStore().usage(days),
  })
}
