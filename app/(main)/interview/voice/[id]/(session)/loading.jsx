import { RouteLoading } from "@/components/skeletons/route-loading";
import { VoiceSessionSkeleton } from "@/components/skeletons/interview-skeletons";

export default function Loading() {
  return <RouteLoading skeleton={VoiceSessionSkeleton} withBarFallback />;
}
