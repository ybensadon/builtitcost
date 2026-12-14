import { guideMetadata } from "@/components/guide-screen"
import { EstimatorPage } from "@/components/estimator/estimator-page"

export const metadata = guideMetadata("roofing")

export default function Page() {
  return <EstimatorPage job="roofing" />
}
