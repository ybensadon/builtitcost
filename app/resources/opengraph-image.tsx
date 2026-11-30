import { ogContentType, ogSize, resourceOg } from "@/lib/resource-og"

export const alt = "BuildItCost resources"
export const size = ogSize
export const contentType = ogContentType

export default function Image() {
  return resourceOg("RESOURCES", "Tools, guides, and how the numbers are made")
}
