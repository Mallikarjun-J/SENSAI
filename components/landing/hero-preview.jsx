"use client";

import { useRef } from "react";
import { motion, useScroll, useTransform, useReducedMotion } from "framer-motion";
import {
  LayoutDashboard,
  TrendingUp,
  FileText,
  Sparkles,
  Mic,
  Edit3,
  Target,
  Search,
  User,
  Calendar,
  ArrowUpRight,
  Clock,
  CheckCircle2,
  ClipboardList,
  Plus,
} from "lucide-react";

const SIDEBAR_ITEMS = [
  { label: "Overview", icon: LayoutDashboard, active: true },
  { label: "Industry Insights", icon: TrendingUp },
  { label: "Resume Builder", icon: FileText },
  { label: "Resume Analyzer", icon: Sparkles },
  { label: "Interview Prep", icon: Mic },
  { label: "Cover Letters", icon: Edit3 },
  { label: "Career Roadmap", icon: Target },
];

const SUMMARY_METRICS = [
  { label: "Active Resumes", value: "4", delta: "Updated 2h ago" },
  { label: "Practice Sessions", value: "12", delta: "+3 this week" },
  { label: "Avg. Readiness", value: "88%", delta: "+9% vs last mo" },
  { label: "Roadmap Progress", value: "18/24", delta: "Phase 4 of 6" },
];

const RECENT_SESSIONS = [
  {
    title: "Software Engineer — Stripe",
    module: "Resume Analysis",
    detail: "92 / 100 ATS",
    status: "Completed",
    updated: "2h ago",
    tone: "emerald",
    icon: Sparkles,
  },
  {
    title: "Full Stack Developer — Google",
    module: "Voice Interview",
    detail: "84 / 100 Score",
    status: "Feedback Ready",
    updated: "Yesterday",
    tone: "neutral",
    icon: Mic,
  },
  {
    title: "Backend Engineering Path",
    module: "Career Roadmap",
    detail: "12 / 16 steps",
    status: "In Progress",
    updated: "2d ago",
    tone: "amber",
    icon: Target,
  },
  {
    title: "Product Engineer — Vercel",
    module: "Cover Letter",
    detail: "Tailored Draft",
    status: "Ready",
    updated: "3d ago",
    tone: "emerald",
    icon: Edit3,
  },
  {
    title: "System Design Quiz #4",
    module: "Mock Quiz",
    detail: "9 / 10 Correct",
    status: "Completed",
    updated: "5d ago",
    tone: "emerald",
    icon: ClipboardList,
  },
];

const STATUS_BADGE_STYLES = {
  emerald: "border-emerald-200 bg-emerald-50 text-emerald-700",
  amber: "border-amber-200 bg-amber-50 text-amber-700",
  neutral: "border-neutral-200 bg-neutral-100 text-neutral-700",
};

const UPCOMING_PLAN = [
  {
    day: "Today",
    title: "Refine 2 keywords on Stripe resume",
    tag: "Analyzer",
    done: true,
  },
  {
    day: "Tomorrow",
    title: "Run 5-question System Design voice round",
    tag: "Voice AI",
    done: false,
  },
  {
    day: "Thu",
    title: "Complete Caching & Queues milestone",
    tag: "Roadmap",
    done: false,
  },
  {
    day: "Fri",
    title: "Export final PDF & send tailored cover letter",
    tag: "Builder",
    done: false,
  },
];

// Deterministic 10-week prep activity intensity matrix (0..3)
const HEATMAP_WEEKS = [
  [0, 1, 2, 1, 3, 1, 0],
  [1, 2, 1, 2, 2, 0, 0],
  [0, 1, 3, 2, 1, 2, 1],
  [2, 2, 1, 3, 3, 1, 0],
  [1, 0, 2, 2, 2, 1, 1],
  [2, 3, 2, 1, 3, 2, 0],
  [1, 2, 3, 3, 2, 1, 1],
  [0, 2, 2, 3, 1, 2, 0],
  [2, 3, 1, 2, 3, 2, 1],
  [1, 2, 3, 2, 3, 3, 2],
];

const HEATMAP_COLORS = [
  "bg-neutral-100",
  "bg-neutral-300",
  "bg-neutral-600",
  "bg-neutral-900",
];

/**
 * Full-scale crisp white SensAI Workspace Overview hero preview.
 * Intentionally distinct from every individual screen inside `Product Tour`
 * and `FeaturesBento` — showcasing real SensAI workspace records, prep streak,
 * and weekly study plan at full desktop scale.
 */
export default function HeroPreview() {
  const containerRef = useRef(null);
  const prefersReducedMotion = useReducedMotion();

  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start end", "center start"],
  });

  // Gentle flagship entrance scale & lift on scroll (no harsh skewing)
  const scale = useTransform(scrollYProgress, [0, 0.5], [0.975, 1]);
  const y = useTransform(scrollYProgress, [0, 0.5], [18, 0]);

  return (
    <div
      ref={containerRef}
      className="mx-auto mt-10 w-full sm:mt-12 lg:mt-14"
    >
      <motion.div
        data-beam-collider
        initial={{ opacity: 0, y: 34 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.75, delay: 0.14, ease: [0.22, 1, 0.36, 1] }}
        style={prefersReducedMotion ? undefined : { scale, y }}
        className="w-full rounded-[22px] border border-white/[0.12] bg-gradient-to-b from-[#222225] to-[#161618] p-2 shadow-[inset_0_1px_0_rgba(255,255,255,0.12),0_40px_120px_rgba(0,0,0,0.8)] sm:rounded-[28px] sm:p-3 lg:rounded-[34px] lg:p-3.5"
      >
        {/* Inner pure-black display lip */}
        <div className="rounded-[14px] bg-black p-1.5 ring-1 ring-white/[0.06] sm:rounded-[20px] sm:p-2 lg:rounded-[24px]">
          <div className="flex min-h-[540px] w-full flex-col overflow-hidden rounded-[10px] bg-[#F7F8FA] text-neutral-900 sm:min-h-[620px] sm:rounded-[14px] lg:min-h-[680px] lg:flex-row lg:rounded-[16px]">
          {/* Static Left White Sidebar (Desktop lg+) */}
          <aside className="hidden w-56 shrink-0 flex-col border-r border-neutral-200/80 bg-white lg:flex xl:w-64">
            <div className="flex h-16 items-center gap-2.5 border-b border-neutral-200/80 px-5">
              <div className="flex h-7 w-7 items-center justify-center rounded-md bg-neutral-900 text-xs font-bold text-white">
                S
              </div>
              <span className="text-base font-bold tracking-tight text-neutral-900">
                SensAI
              </span>
              <span className="ml-auto rounded-md border border-neutral-200 bg-[#F7F8FA] px-1.5 py-0.5 font-mono text-[10px] text-neutral-500">
                PRO
              </span>
            </div>

            <div className="flex-1 p-3.5">
              <p className="mb-2 px-2.5 text-[10px] font-semibold uppercase tracking-wider text-neutral-400">
                Workspace
              </p>
              <div className="space-y-1">
                {SIDEBAR_ITEMS.map((item) => {
                  const Icon = item.icon;
                  return (
                    <div
                      key={item.label}
                      className={`flex items-center gap-2.5 rounded-md px-2.5 py-2 text-[13px] ${
                        item.active
                          ? "bg-neutral-900 font-medium text-white"
                          : "text-neutral-600"
                      }`}
                    >
                      <Icon
                        className={`h-4 w-4 shrink-0 ${
                          item.active ? "text-white" : "text-neutral-400"
                        }`}
                      />
                      <span className="truncate">{item.label}</span>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Sidebar Footer Summary */}
            <div className="border-t border-neutral-200/80 p-3.5">
              <div className="rounded-xl border border-neutral-200/80 bg-[#F7F8FA] p-3">
                <div className="flex items-center justify-between text-[11px]">
                  <span className="font-semibold text-neutral-800">Weekly Goal</span>
                  <span className="font-mono font-semibold text-neutral-900">4 / 5</span>
                </div>
                <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-neutral-200">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: "80%" }}
                    transition={{ duration: 0.9, delay: 0.35, ease: [0.22, 1, 0.36, 1] }}
                    className="h-full rounded-full bg-neutral-900"
                  />
                </div>
                <p className="mt-1.5 text-[10px] text-neutral-500">
                  1 practice session left this week
                </p>
              </div>
            </div>
          </aside>

          {/* Main Crisp White / #F7F8FA Content Area */}
          <div className="flex min-w-0 flex-1 flex-col">
            {/* Top Bar */}
            <div className="flex h-16 shrink-0 items-center justify-between gap-3 border-b border-neutral-200/80 bg-white px-4 sm:px-6 lg:px-8">
              <div className="flex min-w-0 items-center gap-3">
                <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md bg-neutral-900 text-xs font-bold text-white lg:hidden">
                  S
                </div>
                <div className="min-w-0">
                  <p className="truncate text-sm font-bold tracking-tight text-neutral-900 sm:text-base">
                    Workspace Overview
                  </p>
                  <p className="hidden text-[11px] text-neutral-500 sm:block">
                    Target track · Senior Software Engineer
                  </p>
                </div>
              </div>

              <div className="flex shrink-0 items-center gap-2.5 sm:gap-3">
                <div className="hidden items-center gap-2 rounded-md border border-neutral-200 bg-[#F7F8FA] px-3 py-1.5 text-xs text-neutral-400 md:flex md:w-52 lg:w-60">
                  <Search className="h-3.5 w-3.5 shrink-0" />
                  <span className="truncate">Search sessions, resumes...</span>
                  <span className="ml-auto rounded border border-neutral-200 bg-white px-1 font-mono text-[10px] text-neutral-400">
                    ⌘K
                  </span>
                </div>
                <span className="hidden items-center gap-1.5 rounded-md bg-neutral-900 px-3 py-1.5 text-xs font-medium text-white sm:inline-flex">
                  <Plus className="h-3.5 w-3.5" />
                  <span>New Session</span>
                </span>
                <div className="flex h-8 w-8 items-center justify-center rounded-md border border-neutral-200 bg-[#F7F8FA] text-neutral-600">
                  <User className="h-4 w-4" />
                </div>
              </div>
            </div>

            {/* Canvas Body */}
            <div className="flex flex-1 flex-col gap-5 p-4 sm:p-6 lg:gap-6 lg:p-8">
              {/* Top Greeting & Snapshot Bar */}
              <div className="flex flex-wrap items-end justify-between gap-3">
                <div>
                  <h3 className="text-lg font-bold tracking-tight text-neutral-900 sm:text-xl lg:text-2xl">
                    Welcome back, Jordan
                  </h3>
                  <p className="mt-0.5 text-xs text-neutral-500 sm:text-sm">
                    Here is everything saved across your resumes, interviews, and roadmaps.
                  </p>
                </div>
                <span className="inline-flex items-center gap-1.5 rounded-md border border-neutral-200 bg-white px-2.5 py-1.5 text-[11px] font-medium text-neutral-600">
                  <Calendar className="h-3.5 w-3.5 text-neutral-400" />
                  Weekly Sync · Active
                </span>
              </div>

              {/* 4 Clean Monochrome KPI Strip */}
              <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
                {SUMMARY_METRICS.map((metric, idx) => (
                  <motion.div
                    key={metric.label}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{
                      duration: 0.45,
                      delay: 0.2 + idx * 0.06,
                      ease: [0.22, 1, 0.36, 1],
                    }}
                    className="rounded-xl border border-neutral-200/80 bg-white p-4 shadow-[0_1px_2px_rgba(0,0,0,0.03)]"
                  >
                    <p className="text-[11px] font-medium text-neutral-500 sm:text-xs">
                      {metric.label}
                    </p>
                    <p className="mt-2 font-mono text-2xl font-bold tracking-tight text-neutral-900 sm:text-[1.7rem]">
                      {metric.value}
                    </p>
                    <p className="mt-1 text-[11px] text-neutral-400">{metric.delta}</p>
                  </motion.div>
                ))}
              </div>

              {/* Main 12-Col Split: Recent Workspace Activity Table + Right Agenda & Heatmap */}
              <div className="grid flex-1 grid-cols-1 gap-4 sm:gap-5 xl:grid-cols-12">
                {/* LEFT (8 cols): Clean Enterprise Saved-Sessions Table */}
                <div className="flex flex-col overflow-hidden rounded-xl border border-neutral-200/80 bg-white shadow-[0_1px_2px_rgba(0,0,0,0.03)] xl:col-span-8">
                  <div className="flex items-center justify-between gap-3 border-b border-neutral-200/80 px-4 py-3.5 sm:px-5">
                    <div>
                      <p className="text-sm font-bold text-neutral-900">
                        Recent Workspace Activity
                      </p>
                      <p className="text-[11px] text-neutral-500">
                        Latest analyses, interviews, drafts, and roadmaps
                      </p>
                    </div>
                    <span className="inline-flex items-center gap-1 rounded-md border border-neutral-200 bg-[#F7F8FA] px-2.5 py-1 text-[11px] font-medium text-neutral-600">
                      <span>View all</span>
                      <ArrowUpRight className="h-3 w-3" />
                    </span>
                  </div>

                  {/* Table Header (Desktop sm+) */}
                  <div className="hidden grid-cols-12 gap-3 border-b border-neutral-100 bg-[#FAFAFB] px-5 py-2.5 text-[10px] font-semibold uppercase tracking-wider text-neutral-400 sm:grid">
                    <span className="col-span-5">Session / Item</span>
                    <span className="col-span-3">Module</span>
                    <span className="col-span-2">Status</span>
                    <span className="col-span-2 text-right">Updated</span>
                  </div>

                  <div className="divide-y divide-neutral-100">
                    {RECENT_SESSIONS.map((row, idx) => {
                      const RowIcon = row.icon;
                      return (
                        <motion.div
                          key={row.title}
                          initial={{ opacity: 0, y: 6 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{
                            duration: 0.35,
                            delay: 0.28 + idx * 0.05,
                            ease: [0.22, 1, 0.36, 1],
                          }}
                          className="grid grid-cols-1 items-center gap-2 px-4 py-3.5 sm:grid-cols-12 sm:gap-3 sm:px-5"
                        >
                          <div className="flex min-w-0 items-center gap-3 sm:col-span-5">
                            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md border border-neutral-200 bg-[#F7F8FA] text-neutral-700">
                              <RowIcon className="h-4 w-4" />
                            </span>
                            <div className="min-w-0">
                              <p className="truncate text-[13px] font-semibold text-neutral-900">
                                {row.title}
                              </p>
                              <p className="truncate text-[11px] text-neutral-500">
                                {row.detail}
                              </p>
                            </div>
                          </div>

                          <span className="text-xs text-neutral-600 sm:col-span-3">
                            {row.module}
                          </span>

                          <div className="sm:col-span-2">
                            <span
                              className={`inline-flex rounded-md border px-2 py-0.5 text-[10px] font-semibold ${
                                STATUS_BADGE_STYLES[row.tone]
                              }`}
                            >
                              {row.status}
                            </span>
                          </div>

                          <span className="flex items-center gap-1 font-mono text-[11px] text-neutral-400 sm:col-span-2 sm:justify-end">
                            <Clock className="h-3 w-3 sm:hidden" />
                            {row.updated}
                          </span>
                        </motion.div>
                      );
                    })}
                  </div>
                </div>

                {/* RIGHT (4 cols): Study Streak Heatmap + This Week's Prep Plan */}
                <div className="flex flex-col gap-4 sm:gap-5 xl:col-span-4">
                  {/* Weekly Prep Consistency Heatmap */}
                  <div className="rounded-xl border border-neutral-200/80 bg-white p-4 shadow-[0_1px_2px_rgba(0,0,0,0.03)] sm:p-5">
                    <div className="flex items-center justify-between gap-2">
                      <p className="text-sm font-bold text-neutral-900">
                        Prep Consistency
                      </p>
                      <span className="rounded-md border border-neutral-200 bg-[#F7F8FA] px-2 py-0.5 font-mono text-[10px] font-medium text-neutral-700">
                        14-day streak
                      </span>
                    </div>
                    <p className="mt-0.5 text-[11px] text-neutral-500">
                      Sessions completed over the last 10 weeks
                    </p>

                    <div className="mt-4 grid grid-cols-10 gap-1.5" aria-hidden>
                      {HEATMAP_WEEKS.map((week, wi) => (
                        <div key={wi} className="grid gap-1.5">
                          {week.map((level, di) => (
                            <span
                              key={`${wi}-${di}`}
                              className={`aspect-square w-full rounded-[3px] ${HEATMAP_COLORS[level]}`}
                            />
                          ))}
                        </div>
                      ))}
                    </div>

                    <div className="mt-3 flex items-center justify-between text-[10px] text-neutral-400">
                      <span>10 wks ago</span>
                      <div className="flex items-center gap-1">
                        <span>Less</span>
                        {HEATMAP_COLORS.map((cls) => (
                          <span
                            key={cls}
                            className={`h-2.5 w-2.5 rounded-[2px] ${cls}`}
                          />
                        ))}
                        <span>More</span>
                      </div>
                    </div>
                  </div>

                  {/* Upcoming Prep Agenda */}
                  <div className="flex-1 rounded-xl border border-neutral-200/80 bg-white p-4 shadow-[0_1px_2px_rgba(0,0,0,0.03)] sm:p-5">
                    <div className="flex items-center justify-between gap-2">
                      <p className="text-sm font-bold text-neutral-900">
                        This Week&apos;s Plan
                      </p>
                      <span className="font-mono text-[10px] text-neutral-400">
                        1 / 4 done
                      </span>
                    </div>

                    <div className="mt-3.5 space-y-2.5">
                      {UPCOMING_PLAN.map((task) => (
                        <div
                          key={task.title}
                          className="flex items-start gap-2.5 rounded-md border border-neutral-100 bg-[#FAFAFB] px-3 py-2"
                        >
                          <CheckCircle2
                            className={`mt-0.5 h-3.5 w-3.5 shrink-0 ${
                              task.done ? "text-emerald-600" : "text-neutral-300"
                            }`}
                          />
                          <div className="min-w-0 flex-1">
                            <p
                              className={`truncate text-xs font-medium ${
                                task.done
                                  ? "text-neutral-400 line-through"
                                  : "text-neutral-800"
                              }`}
                            >
                              {task.title}
                            </p>
                            <div className="mt-0.5 flex items-center gap-2 text-[10px] text-neutral-400">
                              <span>{task.day}</span>
                              <span>·</span>
                              <span className="font-medium text-neutral-500">
                                {task.tag}
                              </span>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
        </div>
      </motion.div>
    </div>
  );
}
