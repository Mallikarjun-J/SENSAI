import { RouteLoading } from "@/components/skeletons/route-loading";
import { ResumeAnalysisDetailSkeleton } from "@/components/skeletons/app-skeletons";

export default function Loading() {
  return <RouteLoading skeleton={ResumeAnalysisDetailSkeleton} />;
}
