import { RouteLoading } from "@/components/skeletons/route-loading";
import { CoverLettersSkeleton } from "@/components/skeletons/app-skeletons";

export default function Loading() {
  return <RouteLoading skeleton={CoverLettersSkeleton} />;
}
