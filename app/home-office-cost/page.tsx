import { GuideScreen, guideMetadata } from "@/components/guide-screen"

export const metadata = guideMetadata("office")

export default function Page() {
  return <GuideScreen type="office" />
}
