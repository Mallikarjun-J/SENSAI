import { RouteLoading } from "@/components/skeletons/route-loading";
import { VoiceInterviewDashboardSkeleton } from "@/components/skeletons/interview-skeletons";

export default function Loading() {
  return (
    <RouteLoading skeleton={VoiceInterviewDashboardSkeleton} withBarFallback />
  );
}
