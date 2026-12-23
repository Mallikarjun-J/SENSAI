import { RouteLoading } from "@/components/skeletons/route-loading";
import { OverviewSkeleton } from "@/components/skeletons/overview-skeleton";

export default function Loading() {
  return <RouteLoading skeleton={OverviewSkeleton} withBarFallback />;
}
