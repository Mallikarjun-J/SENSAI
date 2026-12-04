import { RouteLoading } from "@/components/skeletons/route-loading";
import { ResumeBuilderSkeleton } from "@/components/skeletons/app-skeletons";

export default function Loading() {
  return <RouteLoading skeleton={ResumeBuilderSkeleton} />;
}
