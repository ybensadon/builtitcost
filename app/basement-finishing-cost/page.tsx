import { GuideScreen, guideMetadata } from "@/components/guide-screen"

export const metadata = guideMetadata("basement")

export default function Page() {
  return <GuideScreen type="basement" />
}
