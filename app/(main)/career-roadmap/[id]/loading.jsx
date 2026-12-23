import { RouteLoading } from "@/components/skeletons/route-loading";
import { RoadmapViewerSkeleton } from "@/components/skeletons/app-skeletons";

export default function Loading() {
  return <RouteLoading skeleton={RoadmapViewerSkeleton} />;
}
