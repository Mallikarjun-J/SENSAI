import { RouteLoading } from "@/components/skeletons/route-loading";
import { CoverLetterDetailSkeleton } from "@/components/skeletons/app-skeletons";

export default function Loading() {
  return <RouteLoading skeleton={CoverLetterDetailSkeleton} />;
}
