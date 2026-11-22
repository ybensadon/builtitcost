import { GuideScreen, guideMetadata } from "@/components/guide-screen"

export const metadata = guideMetadata("drywall")

export default function Page() {
  return <GuideScreen type="drywall" />
}
