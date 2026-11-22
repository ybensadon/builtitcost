import { GuideScreen, guideMetadata } from "@/components/guide-screen"

export const metadata = guideMetadata("kitchen")

export default function Page() {
  return <GuideScreen type="kitchen" />
}
