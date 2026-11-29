import { GuideScreen, guideMetadata } from "@/components/guide-screen"

export const metadata = guideMetadata("windows")

export default function Page() {
  return <GuideScreen type="windows" />
}
