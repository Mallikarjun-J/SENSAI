import { RouteLoading } from "@/components/skeletons/route-loading";
import { VoiceFeedbackSkeleton } from "@/components/skeletons/interview-skeletons";

export default function Loading() {
  return <RouteLoading skeleton={VoiceFeedbackSkeleton} withBarFallback />;
}
