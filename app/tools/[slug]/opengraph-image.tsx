import { getTool } from "@/data/resources/tools"
import { ogContentType, ogSize, resourceOg } from "@/lib/resource-og"

export const alt = "BuildItCost calculator"
export const size = ogSize
export const contentType = ogContentType

export default async function Image(props: { params: Promise<{ slug: string }> }) {
  const { slug } = await props.params
  const tool = getTool(slug)
  return resourceOg("CALCULATOR", tool?.title ?? "Project calculator")
}
