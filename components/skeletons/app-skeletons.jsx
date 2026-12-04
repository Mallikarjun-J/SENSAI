import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";

function ListHeaderSkeleton({ withSubtitle = false }) {
  return (
    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
      <div className="space-y-2">
        <Skeleton className="h-10 sm:h-12 w-64 sm:w-80" />
        {withSubtitle && <Skeleton className="h-4 w-80 max-w-full" />}
      </div>
      <Skeleton className="h-9 w-36" />
    </div>
  );
}

/** Skeleton for /ai-cover-letter list page. */
export function CoverLettersSkeleton() {
  return (
    <div className="space-y-6">
      <ListHeaderSkeleton />
      <div className="space-y-4">
        {Array.from({ length: 3 }).map((_, i) => (
          <Card key={i} className="border-white/10 bg-white/[0.02]">
            <CardHeader className="flex flex-row items-start justify-between space-y-0">
              <div className="space-y-2">
                <Skeleton className="h-6 w-56" />
                <Skeleton className="h-4 w-36" />
              </div>
              <div className="flex gap-2">
                <Skeleton className="h-8 w-8" />
                <Skeleton className="h-8 w-8" />
              </div>
            </CardHeader>
            <CardContent className="space-y-2">
              <Skeleton className="h-4 w-full" />
              <Skeleton className="h-4 w-3/4" />
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}

/** Skeleton for /ai-cover-letter/[id] detail/editor page. */
export function CoverLetterDetailSkeleton() {
  return (
    <div className="container mx-auto py-2 space-y-6">
      <div className="space-y-3">
        <Skeleton className="h-8 w-44" />
        <Skeleton className="h-10 w-80 max-w-full" />
      </div>
      <Skeleton className="h-[520px] w-full rounded-xl" />
    </div>
  );
}

/** Skeleton for /career-roadmap list page. */
export function RoadmapsSkeleton() {
  return (
    <div className="space-y-8">
      <ListHeaderSkeleton withSubtitle />
      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: 3 }).map((_, i) => (
          <div key={i} className="rounded-xl border border-white/10 bg-white/[0.03] p-6 space-y-4">
            <div className="flex justify-between items-start">
              <Skeleton className="h-6 w-44" />
              <Skeleton className="h-8 w-8" />
            </div>
            <Skeleton className="h-4 w-28" />
            <Skeleton className="h-2 w-full rounded-full" />
            <div className="flex justify-between pt-2">
              <Skeleton className="h-4 w-24" />
              <Skeleton className="h-8 w-24" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

/** Skeleton for /career-roadmap/[id] viewer page. */
export function RoadmapViewerSkeleton() {
  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <Skeleton className="h-8 w-28" />
          <Skeleton className="h-7 w-56" />
        </div>
        <Skeleton className="h-9 w-36" />
      </div>
      <Skeleton className="h-[72vh] w-full rounded-xl" />
    </div>
  );
}

/** Skeleton for /resume-analyzer list page. */
export function ResumeAnalyzerSkeleton() {
  return (
    <div className="space-y-8">
      <ListHeaderSkeleton withSubtitle />
      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: 3 }).map((_, i) => (
          <div key={i} className="rounded-2xl border border-white/10 bg-white/[0.03] p-5 space-y-4">
            <div className="flex justify-between items-start">
              <Skeleton className="h-9 w-9" />
              <Skeleton className="h-6 w-20" />
            </div>
            <Skeleton className="aspect-[4/3] w-full rounded-lg" />
            <div className="flex justify-between items-center">
              <Skeleton className="h-5 w-36" />
              <Skeleton className="h-5 w-14" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

/** Skeleton for /resume-analyzer/[id] detail page. */
export function ResumeAnalysisDetailSkeleton() {
  return (
    <div className="space-y-6 -mt-4 pb-12">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Skeleton className="h-8 w-44" />
        <Skeleton className="h-9 w-36" />
      </div>
      <div className="flex max-lg:flex-col gap-6">
        <aside className="lg:w-[290px] xl:w-[320px] shrink-0 space-y-4">
          <Skeleton className="aspect-[3/4] w-full rounded-xl" />
          <Skeleton className="h-9 w-full" />
        </aside>
        <div className="flex-1 space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Skeleton className="h-44 rounded-xl" />
            <Skeleton className="h-44 md:col-span-2 rounded-xl" />
          </div>
          <Skeleton className="h-80 w-full rounded-xl" />
        </div>
      </div>
    </div>
  );
}

/** Skeleton for /resume list page. */
export function ResumeListSkeleton() {
  return (
    <div className="container mx-auto px-4 py-10 space-y-8">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="space-y-2">
          <Skeleton className="h-10 w-52" />
          <Skeleton className="h-4 w-64" />
        </div>
        <div className="flex gap-2">
          <Skeleton className="h-9 w-24" />
          <Skeleton className="h-9 w-32" />
        </div>
      </div>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: 3 }).map((_, i) => (
          <Skeleton key={i} className="h-44 w-full" />
        ))}
      </div>
    </div>
  );
}

/** Skeleton for /resume/builder/[id] split editor/preview page. */
export function ResumeBuilderSkeleton() {
  return (
    <div className="space-y-4 p-4 sm:p-6">
      <div className="flex items-center justify-between border-b border-white/10 pb-3">
        <Skeleton className="h-8 w-48" />
        <div className="flex gap-2">
          <Skeleton className="h-8 w-20" />
          <Skeleton className="h-8 w-20" />
          <Skeleton className="h-8 w-24" />
        </div>
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="space-y-4">
          <div className="flex gap-2">
            {Array.from({ length: 5 }).map((_, i) => (
              <Skeleton key={i} className="h-8 w-24" />
            ))}
          </div>
          <Skeleton className="h-[540px] w-full rounded-md" />
        </div>
        <Skeleton className="hidden lg:block h-[620px] w-full rounded-md" />
      </div>
    </div>
  );
}

function FormPageSkeleton({ withContainer = false, centeredCard = false }) {
  return (
    <div className={withContainer ? "container mx-auto py-6 space-y-6" : "space-y-6"}>
      <div className="flex flex-col gap-2">
        <Skeleton className="h-8 w-36" />
        <Skeleton className="h-10 sm:h-12 w-72 max-w-full" />
        <Skeleton className="h-4 w-96 max-w-full" />
      </div>
      <div className={centeredCard ? "max-w-2xl mx-auto" : undefined}>
        <Skeleton className="h-[420px] w-full rounded-xl" />
      </div>
    </div>
  );
}

export function NewCoverLetterSkeleton() {
  return <FormPageSkeleton withContainer />;
}

export function NewRoadmapSkeleton() {
  return <FormPageSkeleton />;
}

export function NewResumeAnalysisSkeleton() {
  return <FormPageSkeleton centeredCard />;
}

/** Skeleton for /onboarding form page. */
export function OnboardingSkeleton() {
  return (
    <div className="flex items-center justify-center bg-background">
      <Card className="w-full max-w-lg mt-10 mx-2">
        <CardHeader className="space-y-2">
          <Skeleton className="h-9 w-64 max-w-full" />
          <Skeleton className="h-4 w-full" />
        </CardHeader>
        <CardContent className="space-y-6">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="space-y-2">
              <Skeleton className="h-4 w-28" />
              <Skeleton className="h-9 w-full" />
            </div>
          ))}
          <Skeleton className="h-9 w-full" />
        </CardContent>
      </Card>
    </div>
  );
}
