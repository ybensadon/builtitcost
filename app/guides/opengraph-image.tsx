import { ogContentType, ogSize, resourceOg } from "@/lib/resource-og"

export const alt = "BuildItCost cost guides"
export const size = ogSize
export const contentType = ogContentType

export default function Image() {
  return resourceOg("GUIDES", "Cost guides with the source named")
}
