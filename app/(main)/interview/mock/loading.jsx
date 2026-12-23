import { RouteLoading } from "@/components/skeletons/route-loading";
import { MockQuizSetupSkeleton } from "@/components/skeletons/interview-skeletons";

export default function Loading() {
  return <RouteLoading skeleton={MockQuizSetupSkeleton} withBarFallback />;
}
