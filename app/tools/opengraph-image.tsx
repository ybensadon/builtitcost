import { ogContentType, ogSize, resourceOg } from "@/lib/resource-og"

export const alt = "BuildItCost calculators"
export const size = ogSize
export const contentType = ogContentType

export default function Image() {
  return resourceOg("CALCULATORS", "Count yards, bags, boards, and boxes")
}
