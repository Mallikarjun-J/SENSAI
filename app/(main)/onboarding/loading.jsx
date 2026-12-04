import { RouteLoading } from "@/components/skeletons/route-loading";
import { OnboardingSkeleton } from "@/components/skeletons/app-skeletons";

export default function Loading() {
  return <RouteLoading skeleton={OnboardingSkeleton} />;
}
