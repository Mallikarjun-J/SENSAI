import { RouteLoading } from "@/components/skeletons/route-loading";
import { NewResumeAnalysisSkeleton } from "@/components/skeletons/app-skeletons";

export default function Loading() {
  return <RouteLoading skeleton={NewResumeAnalysisSkeleton} />;
}
