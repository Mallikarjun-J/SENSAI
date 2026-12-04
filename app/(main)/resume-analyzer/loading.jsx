import { RouteLoading } from "@/components/skeletons/route-loading";
import { ResumeAnalyzerSkeleton } from "@/components/skeletons/app-skeletons";

export default function Loading() {
  return <RouteLoading skeleton={ResumeAnalyzerSkeleton} />;
}
