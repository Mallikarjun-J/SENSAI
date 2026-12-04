import { RouteLoading } from "@/components/skeletons/route-loading";
import { MockQuizResultSkeleton } from "@/components/skeletons/interview-skeletons";

export default function Loading() {
  return <RouteLoading skeleton={MockQuizResultSkeleton} withBarFallback />;
}
