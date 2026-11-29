import { photoPool, type StockPhoto } from "@/data/stock-photos"
import { hashString } from "@/lib/hash"
import type { ProjectType } from "@/lib/types"

export function pickProjectPhoto(
  projectType: ProjectType,
  variant: string,
  slug: string,
  avoidId?: string,
  floorMaterial?: string,
): StockPhoto | null {
  const pool = photoPool(projectType, variant || "", floorMaterial)
  if (pool.length === 0) return null
  let index = hashString(`${slug}|${projectType}|${variant}|${floorMaterial || ""}`) % pool.length
  if (avoidId && pool[index]?.id === avoidId) index = (index + 1) % pool.length
  return pool[index] ?? null
}

export function assignCardPhotos<T extends { slug: string; projectType: ProjectType; variant: string; floorMaterial?: string }>(
  items: T[],
): Array<StockPhoto | null> {
  const chosen: Array<StockPhoto | null> = []
  let previous = ""
  for (const item of items) {
    const photo = pickProjectPhoto(item.projectType, item.variant, item.slug, previous, item.floorMaterial)
    chosen.push(photo)
    if (photo) previous = photo.id
  }
  return chosen
}
