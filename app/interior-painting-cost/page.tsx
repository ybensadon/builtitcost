import { GuideScreen, guideMetadata } from "@/components/guide-screen"

export const metadata = guideMetadata("painting")

export default function Page() {
  return <GuideScreen type="painting" />
}
