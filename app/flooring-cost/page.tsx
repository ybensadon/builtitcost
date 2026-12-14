import { guideMetadata } from "@/components/guide-screen"
import { EstimatorPage } from "@/components/estimator/estimator-page"

export const metadata = guideMetadata("flooring")

export default function Page() {
  return <EstimatorPage job="flooring" />
}
