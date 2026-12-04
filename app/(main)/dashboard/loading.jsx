import { RouteLoading } from "@/components/skeletons/route-loading";
import { DashboardSkeleton } from "@/components/skeletons/dashboard-skeleton";

export default function Loading() {
  return <RouteLoading skeleton={DashboardSkeleton} withBarFallback />;
}
