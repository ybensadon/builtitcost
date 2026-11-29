import { GuideScreen, guideMetadata } from "@/components/guide-screen"

export const metadata = guideMetadata("vanity")

export default function Page() {
  return <GuideScreen type="vanity" />
}
