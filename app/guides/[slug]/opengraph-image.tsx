import { getGuide } from "@/data/resources"
import { ogContentType, ogSize, resourceOg } from "@/lib/resource-og"

export const alt = "BuildItCost guide"
export const size = ogSize
export const contentType = ogContentType

export default async function Image(props: { params: Promise<{ slug: string }> }) {
  const { slug } = await props.params
  const guide = getGuide(slug)
  return resourceOg("GUIDE", guide?.title ?? "Planning guide")
}
