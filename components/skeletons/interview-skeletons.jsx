import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";

function InterviewShellSkeleton({ children }) {
  return (
    <div className="space-y-8">
      {/* Page title & subtitle */}
      <div className="space-y-2">
        <Skeleton className="h-10 sm:h-12 w-72 sm:w-96" />
        <Skeleton className="h-4 w-80 max-w-full" />
      </div>

      {/* InterviewNav tabs */}
      <div className="flex items-center gap-2 p-1 rounded-md bg-white/[0.03] border border-white/8 w-full sm:w-fit">
        <Skeleton className="h-10 w-36 flex-1 sm:flex-none" />
        <Skeleton className="h-10 w-40 flex-1 sm:flex-none opacity-60" />
      </div>

      <div className="h-px bg-white/8" />

      <section className="space-y-6">
        {/* Section header + CTA */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div className="flex items-center gap-3">
            <Skeleton className="w-10 h-10 rounded-xl shrink-0" />
            <div className="space-y-2">
              <Skeleton className="h-6 w-40" />
              <Skeleton className="h-4 w-64" />
            </div>
          </div>
          <Skeleton className="h-9 w-40" />
        </div>

        {children}
      </section>
    </div>
  );
}

function StatsRowSkeleton() {
  return (
    <div className="grid gap-4 md:grid-cols-3">
      {Array.from({ length: 3 }).map((_, i) => (
        <Card key={i} className="border border-white/20">
          <CardHeader className="flex flex-row items-center justify-between space-y-0">
            <Skeleton className="h-4 w-32" />
            <Skeleton className="h-4 w-4 rounded-sm" />
          </CardHeader>
          <CardContent className="space-y-2">
            <Skeleton className="h-7 w-20" />
            <Skeleton className="h-3 w-36" />
          </CardContent>
        </Card>
      ))}
    </div>
  );
}

function TrendChartSkeleton() {
  return (
    <Card className="border border-white/20">
      <CardHeader className="space-y-2">
        <Skeleton className="h-8 w-52" />
        <Skeleton className="h-4 w-48" />
      </CardHeader>
      <CardContent>
        <div className="h-[300px] flex flex-col justify-end gap-4 pt-4">
          <Skeleton className="h-full w-full rounded-md opacity-60" />
        </div>
      </CardContent>
    </Card>
  );
}

/** Skeleton for /interview (Quiz Practice dashboard). */
export function InterviewQuizDashboardSkeleton() {
  return (
    <InterviewShellSkeleton>
      <StatsRowSkeleton />
      <TrendChartSkeleton />
      <Card className="border border-white/20">
        <CardHeader className="flex flex-row items-center justify-between">
          <div className="space-y-2">
            <Skeleton className="h-8 w-44" />
            <Skeleton className="h-4 w-56" />
          </div>
          <Skeleton className="h-9 w-32" />
        </CardHeader>
        <CardContent className="space-y-4">
          {Array.from({ length: 3 }).map((_, i) => (
            <Card key={i} className="border border-white/20">
              <CardHeader className="space-y-2">
                <Skeleton className="h-6 w-24" />
                <div className="flex justify-between">
                  <Skeleton className="h-4 w-24" />
                  <Skeleton className="h-4 w-36" />
                </div>
              </CardHeader>
              <CardContent className="space-y-2">
                <Skeleton className="h-4 w-full" />
                <Skeleton className="h-4 w-4/5" />
              </CardContent>
            </Card>
          ))}
        </CardContent>
      </Card>
    </InterviewShellSkeleton>
  );
}

/** Skeleton for /interview/voice (Voice Interviews dashboard). */
export function VoiceInterviewDashboardSkeleton() {
  return (
    <InterviewShellSkeleton>
      <StatsRowSkeleton />
      <TrendChartSkeleton />
      <div className="rounded-xl border border-white/20 bg-card text-card-foreground shadow-sm">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 p-6 pb-4">
          <div className="space-y-2">
            <Skeleton className="h-8 w-48" />
            <Skeleton className="h-4 w-64" />
          </div>
          <Skeleton className="h-9 w-44" />
        </div>
        <div className="px-6 pb-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {Array.from({ length: 3 }).map((_, i) => (
            <div
              key={i}
              className="rounded-xl border border-white/20 bg-card p-6 flex flex-col justify-between min-h-[320px]"
            >
              <div className="space-y-4">
                <div className="flex justify-between items-start">
                  <Skeleton className="size-14 rounded-full" />
                  <Skeleton className="h-5 w-16" />
                </div>
                <Skeleton className="h-6 w-44" />
                <div className="flex gap-4">
                  <Skeleton className="h-4 w-24" />
                  <Skeleton className="h-4 w-16" />
                </div>
                <div className="space-y-2">
                  <Skeleton className="h-4 w-full" />
                  <Skeleton className="h-4 w-3/4" />
                </div>
              </div>
              <div className="flex items-center justify-between pt-4">
                <div className="flex gap-1.5">
                  <Skeleton className="size-8 rounded-full" />
                  <Skeleton className="size-8 rounded-full" />
                  <Skeleton className="size-8 rounded-md" />
                </div>
                <Skeleton className="h-8 w-28" />
              </div>
            </div>
          ))}
        </div>
      </div>
    </InterviewShellSkeleton>
  );
}

/** Skeleton for /interview/mock (Mock Quiz setup form). */
export function MockQuizSetupSkeleton() {
  return (
    <div className="w-full max-w-4xl lg:max-w-5xl mx-auto space-y-6">
      <div className="space-y-2">
        <Skeleton className="h-8 w-52" />
        <Skeleton className="h-10 w-48" />
        <Skeleton className="h-4 w-80 max-w-full" />
      </div>

      <div className="rounded-xl border border-white/20 bg-card p-5 sm:p-8 md:p-10 space-y-6">
        <div className="space-y-2">
          <Skeleton className="h-4 w-28" />
          <Skeleton className="h-11 w-full" />
          <div className="flex flex-wrap gap-2">
            {Array.from({ length: 6 }).map((_, i) => (
              <Skeleton key={i} className="h-7 w-20" />
            ))}
          </div>
        </div>
        <div className="space-y-2">
          <Skeleton className="h-4 w-24" />
          <div className="flex gap-3">
            <Skeleton className="h-10 w-24" />
            <Skeleton className="h-10 w-24" />
            <Skeleton className="h-10 w-24" />
          </div>
        </div>
        <div className="space-y-2">
          <Skeleton className="h-4 w-24" />
          <div className="flex gap-3">
            <Skeleton className="h-10 w-28" />
            <Skeleton className="h-10 w-28" />
            <Skeleton className="h-10 w-24" />
          </div>
        </div>
        <Skeleton className="h-12 w-full" />
      </div>
    </div>
  );
}

/** Skeleton for /interview/mock/[id] (Quiz Results page). */
export function MockQuizResultSkeleton() {
  return (
    <div className="w-full max-w-4xl lg:max-w-5xl mx-auto space-y-6 pb-12">
      <Skeleton className="h-8 w-20" />

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-white/10 pb-5">
        <div className="flex items-center gap-3.5">
          <Skeleton className="w-12 h-12 rounded-xl shrink-0" />
          <div className="space-y-2">
            <Skeleton className="h-7 w-40" />
            <Skeleton className="h-4 w-64" />
          </div>
        </div>
        <Skeleton className="h-6 w-28" />
      </div>

      {/* 3 Score Overview Cards */}
      <div className="space-y-3">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-4">
          {Array.from({ length: 3 }).map((_, i) => (
            <div key={i} className="p-4 rounded-xl border border-white/10 bg-white/[0.02] space-y-3">
              <Skeleton className="h-3.5 w-28" />
              <Skeleton className="h-8 w-20" />
            </div>
          ))}
        </div>
        <Skeleton className="h-2.5 w-full rounded-full" />
      </div>

      {/* Improvement Tips Box */}
      <div className="rounded-xl border border-white/10 bg-white/[0.03] p-5 space-y-3">
        <Skeleton className="h-4 w-56" />
        <Skeleton className="h-4 w-full" />
        <Skeleton className="h-4 w-5/6" />
      </div>

      {/* Question Review Cards */}
      <div className="space-y-4">
        <Skeleton className="h-5 w-36" />
        {Array.from({ length: 2 }).map((_, i) => (
          <div key={i} className="border border-white/10 bg-white/[0.02] rounded-xl p-4 sm:p-6 space-y-4">
            <div className="flex justify-between">
              <Skeleton className="h-6 w-24" />
              <Skeleton className="h-6 w-20" />
            </div>
            <Skeleton className="h-5 w-4/5" />
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <Skeleton className="h-16 w-full rounded-lg" />
              <Skeleton className="h-16 w-full rounded-lg" />
            </div>
          </div>
        ))}
      </div>

      <div className="flex flex-col sm:flex-row gap-4">
        <Skeleton className="h-9 flex-1" />
        <Skeleton className="h-9 flex-1" />
      </div>
    </div>
  );
}

/** Skeleton for /interview/voice/new (Voice Interview setup form). */
export function VoiceInterviewSetupSkeleton() {
  return (
    <div className="space-y-6">
      <div className="space-y-2">
        <Skeleton className="h-8 w-48" />
        <Skeleton className="h-9 w-72" />
        <Skeleton className="h-4 w-96 max-w-full" />
      </div>
      <div className="w-full flex items-center justify-center px-4 py-10">
        <div className="w-full max-w-4xl rounded-xl border border-white/20 bg-card p-8 space-y-7">
          <div className="space-y-2">
            <Skeleton className="h-3.5 w-36" />
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 p-1.5 rounded-md bg-white/5 border border-white/10">
              <Skeleton className="h-11 w-full" />
              <Skeleton className="h-11 w-full opacity-60" />
            </div>
          </div>
          <Skeleton className="h-11 w-full" />
          <div className="flex gap-3">
            {Array.from({ length: 4 }).map((_, i) => (
              <Skeleton key={i} className="h-9 w-20" />
            ))}
          </div>
          <div className="flex gap-3">
            {Array.from({ length: 3 }).map((_, i) => (
              <Skeleton key={i} className="h-9 w-24" />
            ))}
          </div>
          <Skeleton className="h-12 w-full" />
        </div>
      </div>
    </div>
  );
}

/** Skeleton for /interview/voice/[id] (Live Voice Session screen). */
export function VoiceSessionSkeleton() {
  return (
    <div className="space-y-8">
      <div className="space-y-4">
        <Skeleton className="h-8 w-44" />
        <div className="flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <Skeleton className="h-8 w-56" />
            <Skeleton className="size-8 rounded-full" />
            <Skeleton className="size-8 rounded-full" />
          </div>
          <Skeleton className="h-8 w-20" />
        </div>
        <Skeleton className="h-4 w-52" />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {Array.from({ length: 2 }).map((_, i) => (
          <div
            key={i}
            className="flex flex-col items-center justify-center gap-4 p-10 min-h-[220px] sm:min-h-[420px] rounded-3xl border border-white/10 bg-white/[0.03]"
          >
            <Skeleton className="size-24 sm:size-32 rounded-full" />
            <Skeleton className="h-5 w-36" />
            <Skeleton className="h-4 w-20" />
          </div>
        ))}
      </div>

      <div className="flex justify-center">
        <Skeleton className="h-12 w-40" />
      </div>
    </div>
  );
}

/** Skeleton for /interview/voice/[id]/feedback (Voice Feedback page). */
export function VoiceFeedbackSkeleton() {
  return (
    <div className="space-y-8 max-w-5xl mx-auto pb-12">
      <div className="space-y-2">
        <Skeleton className="h-8 w-20" />
        <Skeleton className="h-10 w-72" />
        <Skeleton className="h-4 w-56" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-5 gap-4">
        <Card className="lg:col-span-2 border-white/10 bg-white/[0.03]">
          <CardContent className="p-5 flex flex-col items-center gap-4">
            <Skeleton className="h-4 w-24 self-start" />
            <Skeleton className="h-36 w-64 rounded-t-full" />
            <Skeleton className="h-12 w-28" />
            <Skeleton className="h-6 w-20" />
          </CardContent>
        </Card>
        <div className="lg:col-span-3 grid grid-cols-2 gap-3 content-start">
          {Array.from({ length: 4 }).map((_, i) => (
            <Card key={i} className="border-white/10 bg-white/[0.03]">
              <CardContent className="p-4 space-y-3">
                <Skeleton className="h-4 w-32" />
                <div className="flex justify-between items-center">
                  <Skeleton className="h-7 w-16" />
                  <Skeleton className="h-5 w-14" />
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>

      <Card className="border-white/10 bg-white/[0.03]">
        <CardContent className="p-6 space-y-6">
          <Skeleton className="h-6 w-44" />
          <div className="flex flex-wrap gap-2 p-1 rounded-md border border-white/10 bg-white/[0.03]">
            {Array.from({ length: 5 }).map((_, i) => (
              <Skeleton key={i} className="h-9 flex-1 min-w-[120px]" />
            ))}
          </div>
          <div className="space-y-3">
            <Skeleton className="h-7 w-52" />
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-4/5" />
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
