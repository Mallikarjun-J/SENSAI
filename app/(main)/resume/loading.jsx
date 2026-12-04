import { RouteLoading } from "@/components/skeletons/route-loading";
import { ResumeListSkeleton } from "@/components/skeletons/app-skeletons";

export default function Loading() {
  return <RouteLoading skeleton={ResumeListSkeleton} />;
}
