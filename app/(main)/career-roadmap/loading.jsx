import { RouteLoading } from "@/components/skeletons/route-loading";
import { RoadmapsSkeleton } from "@/components/skeletons/app-skeletons";

export default function Loading() {
  return <RouteLoading skeleton={RoadmapsSkeleton} />;
}
