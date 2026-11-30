import { ogContentType, ogSize, resourceOg } from "@/lib/resource-og"

export const alt = "How BuildItCost estimates"
export const size = ogSize
export const contentType = ogContentType

export default function Image() {
  return resourceOg("METHODOLOGY", "How a measurement becomes a material list")
}