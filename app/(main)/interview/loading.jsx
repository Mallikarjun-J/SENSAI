import { RouteLoading } from "@/components/skeletons/route-loading";
import { InterviewQuizDashboardSkeleton } from "@/components/skeletons/interview-skeletons";

export default function Loading() {
  return (
    <RouteLoading skeleton={InterviewQuizDashboardSkeleton} withBarFallback />
  );
}
