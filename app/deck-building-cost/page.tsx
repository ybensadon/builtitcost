import { GuideScreen, guideMetadata } from "@/components/guide-screen"

export const metadata = guideMetadata("deck")

export default function Page() {
  return <GuideScreen type="deck" />
}
