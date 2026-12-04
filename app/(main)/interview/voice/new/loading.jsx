import { RouteLoading } from "@/components/skeletons/route-loading";
import { VoiceInterviewSetupSkeleton } from "@/components/skeletons/interview-skeletons";

export default function Loading() {
  return (
    <RouteLoading skeleton={VoiceInterviewSetupSkeleton} withBarFallback />
  );
}
