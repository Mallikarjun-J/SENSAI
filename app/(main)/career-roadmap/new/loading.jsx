import { RouteLoading } from "@/components/skeletons/route-loading";
import { NewRoadmapSkeleton } from "@/components/skeletons/app-skeletons";

export default function Loading() {
  return <RouteLoading skeleton={NewRoadmapSkeleton} />;
}
