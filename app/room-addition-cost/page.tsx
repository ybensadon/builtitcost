import { GuideScreen, guideMetadata } from "@/components/guide-screen"

export const metadata = guideMetadata("addition")

export default function Page() {
  return <GuideScreen type="addition" />
}
