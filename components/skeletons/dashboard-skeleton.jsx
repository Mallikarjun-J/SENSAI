import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";

const BAR_HEIGHTS = ["42%", "68%", "55%", "82%", "64%", "90%", "50%", "74%"];

/** Skeleton placeholder matching DashboardView layout under /dashboard. */
export function DashboardSkeleton() {
  return (
    <div className="container mx-auto space-y-6">
      {/* Top status badge & Edit Profile button */}
      <div className="flex flex-wrap justify-between items-center gap-2">
        <Skeleton className="h-6 w-44" />
        <Skeleton className="h-9 w-28" />
      </div>

      {/* Industry / Specialization strip */}
      <Skeleton className="h-9 w-72 sm:w-96" />

      {/* Market Overview KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <Card key={i} className="border border-white/50">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <Skeleton className="h-4 w-28" />
              <Skeleton className="h-4 w-4 rounded-sm" />
            </CardHeader>
            <CardContent className="space-y-2.5">
              <Skeleton className="h-7 w-24" />
              <Skeleton className="h-3 w-32" />
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Salary Ranges Chart Card */}
      <Card className="border border-white/50">
        <CardHeader className="space-y-2">
          <Skeleton className="h-5 w-48" />
          <Skeleton className="h-4 w-80 max-w-full" />
        </CardHeader>
        <CardContent>
          <div className="h-[280px] sm:h-[400px] flex items-end gap-3 sm:gap-5 pt-6 pb-8 px-2 border-b border-l border-white/10">
            {BAR_HEIGHTS.map((height, i) => (
              <div key={i} className="flex-1 h-full flex items-end gap-1">
                <Skeleton className="flex-1 rounded-t-sm" style={{ height }} />
                <Skeleton className="flex-1 rounded-t-sm opacity-75 hidden sm:block" style={{ height: "60%" }} />
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Bottom 2-column Trends & Skills */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Card className="border border-white/50">
          <CardHeader className="space-y-2">
            <Skeleton className="h-5 w-40" />
            <Skeleton className="h-4 w-56" />
          </CardHeader>
          <CardContent className="space-y-3.5">
            {Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="flex items-start gap-2.5">
                <Skeleton className="h-2 w-2 mt-1.5 rounded-full shrink-0" />
                <Skeleton className="h-4 w-full" />
              </div>
            ))}
          </CardContent>
        </Card>

        <Card className="border border-white/50">
          <CardHeader className="space-y-2">
            <Skeleton className="h-5 w-40" />
            <Skeleton className="h-4 w-48" />
          </CardHeader>
          <CardContent className="flex flex-wrap gap-2">
            {Array.from({ length: 8 }).map((_, i) => (
              <Skeleton key={i} className="h-7 w-24" />
            ))}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
