import { USE_SKELETON_LOADING } from "@/lib/loading-config";
import { BarLoaderFallback } from "@/components/skeletons/bar-loader-fallback";

/**
 * Renders the route skeleton when `USE_SKELETON_LOADING` is enabled, or the
 * original fallback (`BarLoaderFallback` or nothing) so skeletons can be reverted globally.
 */
export function RouteLoading({
  skeleton: SkeletonComponent,
  withBarFallback = false,
}) {
  if (USE_SKELETON_LOADING) {
    return <SkeletonComponent />;
  }

  return withBarFallback ? <BarLoaderFallback /> : null;
}
