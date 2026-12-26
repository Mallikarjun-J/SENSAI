"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { formatDistanceToNow } from "date-fns";
import {
  ArrowUpRight,
  Calendar,
  ChevronDown,
  ChevronRight,
  ChevronUp,
  ClipboardList,
  Command,
  FileSearch,
  FileText,
  FolderOpen,
  Gauge,
  GraduationCap,
  LayoutDashboard,
  Map,
  PenBox,
  Plus,
  Search,
  TrendingUp,
} from "lucide-react";
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Input } from "@/components/ui/input";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

const NEW_SESSION_LINKS = [
  {
    label: "Cover Letter",
    hint: "Tailored role application draft",
    href: "/ai-cover-letter/new",
    icon: PenBox,
  },
  {
    label: "Career Roadmap",
    hint: "Visual skill milestone graph",
    href: "/career-roadmap/new",
    icon: Map,
  },
  {
    label: "Voice Interview",
    hint: "Live AI practice round",
    href: "/interview/voice/new",
    icon: GraduationCap,
  },
  {
    label: "Mock Quiz",
    hint: "Rapid technical & behavioral drill",
    href: "/interview/mock",
    icon: ClipboardList,
  },
  {
    label: "New Resume",
    hint: "Draft or switch templates",
    href: "/resume",
    icon: FileText,
  },
  {
    label: "Resume Analysis",
    hint: "Score against a job description",
    href: "/resume-analyzer/new",
    icon: FileSearch,
  },
];

const QUICK_JUMP_TOOLS = [
  { label: "Industry Insights", href: "/dashboard", icon: TrendingUp },
  { label: "Cover Letters", href: "/ai-cover-letter", icon: PenBox },
  { label: "Career Roadmap", href: "/career-roadmap", icon: Map },
  { label: "Interview Prep", href: "/interview", icon: GraduationCap },
  { label: "Resume Builder", href: "/resume", icon: FileText },
  { label: "Resume Analyzer", href: "/resume-analyzer", icon: FileSearch },
];

const MODULE_FILTERS = [
  "All",
  "Cover Letter",
  "Career Roadmap",
  "Voice Interview",
  "Mock Quiz",
  "Resume Analysis",
];

const STATUS_BADGE_CLASSES = {
  emerald: "border-emerald-500/30 bg-emerald-500/15 text-emerald-400",
  amber: "border-amber-500/30 bg-amber-500/15 text-amber-400",
  red: "border-red-500/30 bg-red-500/15 text-red-400",
  neutral: "border-white/20 bg-white/10 text-zinc-300",
};

const HEATMAP_LEVEL_CLASSES = [
  "bg-white/[0.06] border-white/[0.06]",
  "bg-white/25 border-white/15",
  "bg-white/55 border-white/25",
  "bg-primary border-primary/80",
];

function getModuleIcon(moduleName) {
  switch (moduleName) {
    case "Resume Analysis":
      return FileSearch;
    case "Voice Interview":
      return GraduationCap;
    case "Career Roadmap":
      return Map;
    case "Cover Letter":
      return PenBox;
    case "Mock Quiz":
      return ClipboardList;
    case "Resume Builder":
      return FileText;
    default:
      return LayoutDashboard;
  }
}

function formatRelative(iso) {
  if (!iso) return "No activity yet";
  try {
    return formatDistanceToNow(new Date(iso), { addSuffix: true });
  } catch {
    return "";
  }
}

export default function OverviewView({ data }) {
  const { user, weeklySync, kpis, activity, heatmap, plan, searchItems } = data;

  const [activeFilter, setActiveFilter] = useState("All");
  const [showAllActivity, setShowAllActivity] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");

  // Keyboard shortcut: ⌘K / Ctrl+K opens workspace quick search
  useEffect(() => {
    const onKeyDown = (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setSearchOpen((prev) => !prev);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  const filteredActivity = useMemo(() => {
    const base =
      activeFilter === "All"
        ? activity
        : activity.filter((item) => item.module === activeFilter);
    return showAllActivity ? base : base.slice(0, 6);
  }, [activity, activeFilter, showAllActivity]);

  const totalMatching = useMemo(() => {
    if (activeFilter === "All") return activity.length;
    return activity.filter((item) => item.module === activeFilter).length;
  }, [activity, activeFilter]);

  const filteredSearchItems = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return searchItems.slice(0, 8);
    return searchItems
      .filter(
        (item) =>
          item.title.toLowerCase().includes(q) ||
          item.module.toLowerCase().includes(q) ||
          item.subtitle.toLowerCase().includes(q)
      )
      .slice(0, 12);
  }, [searchItems, searchQuery]);

  // Group 70 flat days into 10 week columns (each 7 rows)
  const heatmapColumns = useMemo(() => {
    const cols = [];
    for (let i = 0; i < heatmap.days.length; i += 7) {
      cols.push(heatmap.days.slice(i, i + 7));
    }
    return cols;
  }, [heatmap.days]);

  const readinessText =
    typeof kpis.avgReadiness === "number" ? `${kpis.avgReadiness}%` : "—";

  const interviewCount = kpis.interviewCount ?? 0;
  const quizCount = kpis.quizCount ?? 0;
  const practiceBreakdown =
    kpis.practiceSessions > 0
      ? `${interviewCount} voice · ${quizCount} ${quizCount === 1 ? "quiz" : "quizzes"}`
      : "No sessions yet";

  const roadmapValue =
    kpis.roadmapTotal > 0
      ? `${kpis.roadmapCompleted}/${kpis.roadmapTotal}`
      : "0/0";
  const roadmapPct =
    kpis.roadmapTotal > 0
      ? Math.round((kpis.roadmapCompleted / kpis.roadmapTotal) * 100)
      : 0;
  const roadmapMeta =
    kpis.roadmapTotalPhases > 0
      ? `Phase ${kpis.roadmapCurrentPhase} of ${kpis.roadmapTotalPhases}`
      : kpis.roadmapCount > 0
      ? "Roadmap initialized"
      : "Create your first roadmap";

  const welcomeLine =
    kpis.activeResumes === 0 && kpis.practiceSessions === 0 && kpis.roadmapCount === 0
      ? "Pick any tool below to build your resume, run a mock round, or map your next role."
      : kpis.sessionsThisWeek > 0
      ? `Nice pace — ${kpis.sessionsThisWeek} practice ${
          kpis.sessionsThisWeek === 1 ? "session" : "sessions"
        } logged this week across your workspace.`
      : "Pick up right where you left off, or start a fresh session to keep momentum going.";

  return (
    <div className="space-y-8">
      {/* ── Plain Open Header (matches other app pages) ─────────────────────── */}
      <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <div className="min-w-0">
          <h1 className="text-balance text-3xl font-bold leading-tight gradient-title sm:text-4xl md:text-5xl lg:text-6xl">
            Welcome back, {user.firstName}
          </h1>
          <p className="mt-2 text-sm text-muted-foreground sm:text-base">
            {welcomeLine}
          </p>
        </div>

        <div className="flex shrink-0 flex-wrap items-center gap-2">
          <Button variant="outline" size="default" asChild className="border-white/20">
            <Link href="/dashboard">
              <Calendar className="h-4 w-4 text-muted-foreground" />
              <span>{weeklySync.active ? "Weekly Sync · Active" : "Market Insights"}</span>
            </Link>
          </Button>

          <Button
            type="button"
            variant="outline"
            onClick={() => setSearchOpen(true)}
            className="cursor-pointer border-white/20"
          >
            <Search className="h-4 w-4 text-muted-foreground" />
            <span>Search</span>
            <kbd className="hidden items-center gap-0.5 rounded border border-white/20 bg-white/10 px-1.5 py-0.5 font-mono text-[10px] font-medium leading-none text-zinc-200 sm:inline-flex">
              <Command className="h-2.5 w-2.5" />
              <span>K</span>
            </kbd>
          </Button>

          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button className="cursor-pointer">
                <Plus className="h-4 w-4" />
                <span>New Session</span>
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent
              align="end"
              sideOffset={8}
              className="w-64 rounded-xl border border-white/10 bg-[#121212]/95 p-1.5 text-[#FAFAFA] shadow-2xl backdrop-blur-md"
            >
              {NEW_SESSION_LINKS.map((item) => {
                const Icon = item.icon;
                return (
                  <DropdownMenuItem
                    key={item.href}
                    asChild
                    className="cursor-pointer rounded-lg px-2.5 py-2 text-[#D4D4D8] transition-colors hover:bg-white hover:text-[#0A0A0A] focus:bg-white focus:text-[#0A0A0A] data-[highlighted]:bg-white data-[highlighted]:text-[#0A0A0A] hover:[&_svg]:text-[#0A0A0A] focus:[&_svg]:text-[#0A0A0A] data-[highlighted]:[&_svg]:text-[#0A0A0A] hover:[&_.hint]:text-neutral-600 focus:[&_.hint]:text-neutral-600 data-[highlighted]:[&_.hint]:text-neutral-600"
                  >
                    <Link href={item.href} className="flex items-start gap-2.5">
                      <Icon className="mt-0.5 h-4 w-4 shrink-0 text-[#A1A1AA] transition-colors" />
                      <div className="min-w-0">
                        <p className="text-sm font-medium leading-tight">{item.label}</p>
                        <p className="hint mt-0.5 text-[11px] text-[#71717A] transition-colors">
                          {item.hint}
                        </p>
                      </div>
                    </Link>
                  </DropdownMenuItem>
                );
              })}
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>

      {/* ── Overview KPI Cards (matches Industry Insights & Interview) ──────── */}
      <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 sm:gap-4 lg:grid-cols-4">
        <Card className="min-w-0 border border-white/50">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-bold sm:text-base">
              Active Resumes
            </CardTitle>
            <FileText className="h-4 w-4 shrink-0 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-xl font-bold sm:text-2xl">
              {kpis.activeResumes}
            </div>
            <p suppressHydrationWarning className="truncate text-xs text-muted-foreground">
              {kpis.latestResumeUpdatedIso
                ? `Updated ${formatRelative(kpis.latestResumeUpdatedIso)}`
                : "Start your first draft"}
            </p>
          </CardContent>
        </Card>

        <Card className="min-w-0 border border-white/50">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-bold sm:text-base">
              Practice Sessions
            </CardTitle>
            <GraduationCap className="h-4 w-4 shrink-0 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-xl font-bold sm:text-2xl">
              {kpis.practiceSessions}
            </div>
            <p className="truncate text-xs text-muted-foreground">
              {kpis.sessionsThisWeek > 0
                ? `+${kpis.sessionsThisWeek} this week`
                : practiceBreakdown}
            </p>
          </CardContent>
        </Card>

        <Card className="min-w-0 border border-white/50">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-bold sm:text-base">
              Avg. Readiness
            </CardTitle>
            <Gauge className="h-4 w-4 shrink-0 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-xl font-bold sm:text-2xl">{readinessText}</div>
            {typeof kpis.avgReadiness === "number" ? (
              <Progress value={kpis.avgReadiness} className="mt-2" />
            ) : (
              <p className="truncate text-xs text-muted-foreground">
                Complete a quiz or analysis
              </p>
            )}
          </CardContent>
        </Card>

        <Card className="min-w-0 border border-white/50">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-bold sm:text-base">
              Roadmap Progress
            </CardTitle>
            <Map className="h-4 w-4 shrink-0 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-xl font-bold sm:text-2xl">
              {roadmapValue}{" "}
              <span className="text-sm font-normal text-muted-foreground">steps</span>
            </div>
            {kpis.roadmapTotal > 0 ? (
              <Progress value={roadmapPct} className="mt-2" />
            ) : (
              <p className="truncate text-xs text-muted-foreground">{roadmapMeta}</p>
            )}
          </CardContent>
        </Card>
      </div>

      {/* ── Main 2-Column Workspace Grid ────────────────────────────────────── */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12 lg:items-start">
        {/* Left: Recent Workspace Activity (8 cols) */}
        <Card className="min-w-0 border border-white/50 lg:col-span-8">
          <CardHeader className="gap-1.5">
            <CardTitle className="text-base font-bold">
              Recent Workspace Activity
            </CardTitle>
            <CardDescription>
              Latest analyses, interviews, drafts, quizzes, and roadmaps
            </CardDescription>
            {totalMatching > 6 && (
              <CardAction>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => setShowAllActivity((prev) => !prev)}
                  className="border-white/20 cursor-pointer"
                >
                  <span>{showAllActivity ? "Show less" : `View all (${totalMatching})`}</span>
                  {showAllActivity ? (
                    <ChevronUp className="h-3.5 w-3.5" />
                  ) : (
                    <ChevronDown className="h-3.5 w-3.5" />
                  )}
                </Button>
              </CardAction>
            )}
          </CardHeader>

          <CardContent className="space-y-4">
            {/* shadcn Tabs filter bar */}
            {activity.length > 0 && (
              <Tabs
                value={activeFilter}
                onValueChange={(value) => {
                  setActiveFilter(value);
                  setShowAllActivity(false);
                }}
              >
                <TabsList className="grid h-auto w-full grid-cols-2 gap-1 rounded-lg border border-white/10 bg-white/[0.03] p-1 sm:grid-cols-3 xl:grid-cols-6">
                  {MODULE_FILTERS.map((filter) => (
                    <TabsTrigger
                      key={filter}
                      value={filter}
                      className="w-full cursor-pointer rounded-md px-2.5 py-1.5 text-xs data-[state=active]:bg-white data-[state=active]:text-black dark:data-[state=active]:bg-white dark:data-[state=active]:text-black dark:data-[state=active]:border-transparent"
                    >
                      {filter}
                    </TabsTrigger>
                  ))}
                </TabsList>
              </Tabs>
            )}

            {/* Activity table or app-native empty state */}
            {filteredActivity.length === 0 ? (
              <div className="space-y-4 rounded-xl border border-white/10 bg-gradient-to-b from-[#1A1C20] to-[#08090D] p-10 text-center">
                <div className="mx-auto flex size-14 items-center justify-center rounded-xl border border-white/10 bg-white/[0.06]">
                  <FolderOpen className="h-6 w-6 text-foreground" />
                </div>
                <div>
                  <p className="font-semibold text-foreground">
                    {activity.length === 0
                      ? "No workspace activity yet"
                      : `No items in ${activeFilter}`}
                  </p>
                  <p className="mx-auto mt-1 max-w-sm text-sm text-muted-foreground">
                    {activity.length === 0
                      ? "Start with an ATS resume analysis, a voice interview round, or a personalized career roadmap."
                      : "Try another tab or launch a new session from the button above."}
                  </p>
                </div>
                {activity.length === 0 && (
                  <Button asChild>
                    <Link href="/resume-analyzer/new">
                      <Plus className="h-4 w-4" />
                      Analyze Your Resume
                    </Link>
                  </Button>
                )}
              </div>
            ) : (
              <>
                {/* Mobile stacked list (zero horizontal clipping at 375px) */}
                <div className="divide-y divide-white/10 sm:hidden">
                  {filteredActivity.map((item) => {
                    const Icon = getModuleIcon(item.module);
                    const badgeClass =
                      STATUS_BADGE_CLASSES[item.statusTone] ||
                      STATUS_BADGE_CLASSES.neutral;
                    return (
                      <Link
                        key={item.key}
                        href={item.href}
                        className="group block py-3.5 transition-colors hover:bg-white/[0.04]"
                      >
                        <div className="flex min-w-0 items-start gap-3">
                          <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-white/10 bg-white/[0.05] text-muted-foreground transition-colors group-hover:border-white/25 group-hover:text-foreground">
                            <Icon className="h-4 w-4" />
                          </span>
                          <div className="min-w-0 flex-1 space-y-2">
                            <div className="min-w-0">
                              <p className="truncate text-sm font-medium text-foreground">
                                {item.title}
                              </p>
                              <p className="truncate text-xs text-muted-foreground">
                                {item.subtitle}
                              </p>
                            </div>
                            <div className="flex flex-wrap items-center justify-between gap-2">
                              <Badge variant="outline" className={`rounded-md ${badgeClass}`}>
                                {item.status}
                              </Badge>
                              <span className="text-xs text-muted-foreground">
                                {item.module} ·{" "}
                                <span suppressHydrationWarning>
                                  {formatRelative(item.updatedAtIso)}
                                </span>
                              </span>
                            </div>
                          </div>
                        </div>
                      </Link>
                    );
                  })}
                </div>

                {/* Tablet & desktop fixed-layout table (no overflow on View all) */}
                <div className="hidden overflow-x-auto sm:block">
                  <table className="w-full table-fixed border-collapse text-left">
                    <thead>
                      <tr className="border-b border-white/10 text-xs font-medium text-muted-foreground">
                        <th className="w-[42%] pb-3 pr-3 font-medium">Session / Item</th>
                        <th className="w-[20%] px-2.5 pb-3 font-medium">Module</th>
                        <th className="w-[19%] px-2.5 pb-3 font-medium">Status</th>
                        <th className="w-[19%] pb-3 pl-2.5 text-right font-medium">Updated</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-white/10">
                      {filteredActivity.map((item) => {
                        const Icon = getModuleIcon(item.module);
                        const badgeClass =
                          STATUS_BADGE_CLASSES[item.statusTone] ||
                          STATUS_BADGE_CLASSES.neutral;
                        return (
                          <tr
                            key={item.key}
                            className="group transition-colors hover:bg-white/[0.04]"
                          >
                            <td className="min-w-0 py-3.5 pr-3">
                              <Link
                                href={item.href}
                                className="flex min-w-0 items-center gap-3"
                              >
                                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-white/10 bg-white/[0.05] text-muted-foreground transition-colors group-hover:border-white/25 group-hover:text-foreground">
                                  <Icon className="h-4 w-4" />
                                </span>
                                <div className="min-w-0">
                                  <p className="truncate text-sm font-medium text-foreground">
                                    {item.title}
                                  </p>
                                  <p className="truncate text-xs text-muted-foreground">
                                    {item.subtitle}
                                  </p>
                                </div>
                              </Link>
                            </td>
                            <td className="truncate px-2.5 py-3.5 text-sm text-muted-foreground">
                              {item.module}
                            </td>
                            <td className="whitespace-nowrap px-2.5 py-3.5">
                              <Badge variant="outline" className={`rounded-md ${badgeClass}`}>
                                {item.status}
                              </Badge>
                            </td>
                            <td
                              suppressHydrationWarning
                              className="truncate py-3.5 pl-2.5 text-right text-xs text-muted-foreground"
                            >
                              {formatRelative(item.updatedAtIso)}
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </>
            )}
          </CardContent>
        </Card>

        {/* Right: Prep Consistency Heatmap + This Week's Focus (4 cols) */}
        <div className="space-y-4 lg:col-span-4">
          <Card className="border border-white/50">
            <CardHeader className="gap-1.5">
              <CardTitle className="text-base font-bold">Prep Consistency</CardTitle>
              <CardDescription>Activity over the last 10 weeks</CardDescription>
              <CardAction>
                <Badge variant="secondary" className="rounded-md font-mono text-xs">
                  {heatmap.streakDays}-day streak
                </Badge>
              </CardAction>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="grid max-w-[320px] grid-cols-10 gap-1.5 sm:max-w-[360px] lg:max-w-none">
                {heatmapColumns.map((week, wIdx) => (
                  <div key={wIdx} className="grid grid-rows-7 gap-1.5">
                    {week.map((day) => (
                      <div
                        key={day.dateKey}
                        title={`${day.dateKey}: ${day.count} ${
                          day.count === 1 ? "activity" : "activities"
                        }`}
                        className={`aspect-square w-full rounded-[4px] border ${
                          HEATMAP_LEVEL_CLASSES[day.level] || HEATMAP_LEVEL_CLASSES[0]
                        }`}
                      />
                    ))}
                  </div>
                ))}
              </div>

              <div className="flex items-center justify-between text-xs text-muted-foreground">
                <span>10 wks ago · {heatmap.activeDays} active</span>
                <div className="flex items-center gap-1">
                  <span>Less</span>
                  {HEATMAP_LEVEL_CLASSES.map((cls, i) => (
                    <span
                      key={i}
                      className={`h-2.5 w-2.5 rounded-[2px] border ${cls}`}
                    />
                  ))}
                  <span>More</span>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="border border-white/50">
            <CardHeader className="gap-1.5">
              <CardTitle className="text-base font-bold">
                This Week&apos;s Focus
              </CardTitle>
              <CardDescription>Suggested from your latest progress</CardDescription>
              <CardAction>
                <Badge variant="outline" className="rounded-md border-white/15 bg-white/[0.03] text-xs text-zinc-300">
                  {plan.length} tips
                </Badge>
              </CardAction>
            </CardHeader>
            <CardContent className="space-y-2.5">
              {plan.map((item, idx) => (
                <Link
                  key={item.id}
                  href={item.href}
                  className="group flex items-start justify-between gap-3 rounded-xl border border-white/[0.08] bg-white/[0.025] px-3.5 py-3 transition-all hover:border-white/25 hover:bg-white/[0.06]"
                >
                  <div className="flex min-w-0 items-start gap-3">
                    <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-md border border-white/10 bg-white/[0.05] font-mono text-[10px] font-medium text-muted-foreground transition-colors group-hover:border-white/25 group-hover:text-foreground">
                      0{idx + 1}
                    </span>
                    <div className="min-w-0">
                      <p className="text-sm font-medium leading-snug text-foreground">
                        {item.title}
                      </p>
                      <p className="mt-1 text-xs text-muted-foreground">{item.meta}</p>
                    </div>
                  </div>
                  <ChevronRight className="mt-1 h-4 w-4 shrink-0 text-muted-foreground transition-transform group-hover:translate-x-0.5 group-hover:text-foreground" />
                </Link>
              ))}
            </CardContent>
          </Card>
        </div>
      </div>

      {/* ── ⌘K Quick Search Dialog (shadcn Dialog + Input) ──────────────────── */}
      <Dialog open={searchOpen} onOpenChange={setSearchOpen}>
        <DialogContent className="max-w-lg overflow-hidden rounded-xl border border-white/15 bg-card p-0 shadow-2xl">
          <DialogHeader className="sr-only">
            <DialogTitle>Search workspace</DialogTitle>
            <DialogDescription>
              Jump to saved resumes, analyses, interviews, cover letters, and tools.
            </DialogDescription>
          </DialogHeader>

          <div className="relative border-b border-white/10 p-3">
            <Search className="pointer-events-none absolute top-1/2 left-6 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              autoFocus
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search sessions, resumes, roadmaps, or tools…"
              className="border-0 bg-transparent pl-9 shadow-none focus-visible:ring-0"
            />
          </div>

          <div className="max-h-[340px] space-y-4 overflow-y-auto p-3">
            <div>
              <p className="mb-1.5 px-2 text-xs font-medium text-muted-foreground">
                Workspace Items
              </p>
              {filteredSearchItems.length === 0 ? (
                <p className="px-2 py-4 text-sm text-muted-foreground">
                  No saved items match &ldquo;{searchQuery}&rdquo;.
                </p>
              ) : (
                <div className="space-y-1">
                  {filteredSearchItems.map((item) => {
                    const Icon = getModuleIcon(item.module);
                    return (
                      <Link
                        key={item.key}
                        href={item.href}
                        onClick={() => setSearchOpen(false)}
                        className="flex items-center justify-between gap-3 rounded-lg px-2.5 py-2 text-sm text-foreground transition-colors hover:bg-white hover:text-[#0A0A0A] hover:[&_svg]:text-[#0A0A0A] hover:[&_.sub]:text-neutral-600"
                      >
                        <div className="flex min-w-0 items-center gap-2.5">
                          <Icon className="h-4 w-4 shrink-0 text-muted-foreground transition-colors" />
                          <div className="min-w-0">
                            <p className="truncate font-medium leading-tight">
                              {item.title}
                            </p>
                            <p className="sub truncate text-xs text-muted-foreground transition-colors">
                              {item.module} · {item.subtitle}
                            </p>
                          </div>
                        </div>
                        <ArrowUpRight className="h-3.5 w-3.5 shrink-0 text-muted-foreground" />
                      </Link>
                    );
                  })}
                </div>
              )}
            </div>

            <div className="border-t border-white/10 pt-3">
              <p className="mb-1.5 px-2 text-xs font-medium text-muted-foreground">
                Quick Jump
              </p>
              <div className="grid grid-cols-2 gap-1">
                {QUICK_JUMP_TOOLS.map((tool) => {
                  const Icon = tool.icon;
                  return (
                    <Link
                      key={tool.href}
                      href={tool.href}
                      onClick={() => setSearchOpen(false)}
                      className="flex items-center gap-2 rounded-lg px-2.5 py-2 text-sm font-medium text-foreground transition-colors hover:bg-white hover:text-[#0A0A0A] hover:[&_svg]:text-[#0A0A0A]"
                    >
                      <Icon className="h-3.5 w-3.5 text-muted-foreground transition-colors" />
                      <span className="truncate">{tool.label}</span>
                    </Link>
                  );
                })}
              </div>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
