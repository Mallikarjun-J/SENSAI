"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import {
  motion,
  useMotionValue,
  useMotionValueEvent,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
} from "framer-motion";
import {
  ArrowUpRight,
  Briefcase,
  Brain,
  Check,
  CheckCircle2,
  Circle,
  Copy,
  ExternalLink,
  FileDown,
  Mic,
  MicOff,
  PhoneOff,
  Play,
  Save,
  Sparkles,
  Target,
  TrendingUp,
  User,
  Volume2,
} from "lucide-react";
import MiniGauge from "./mini-gauge";

const CHAPTERS = [
  {
    id: "insights",
    num: "01",
    navLabel: "Industry Insights",
    eyebrow: "Market Intelligence",
    headline: "Know what roles pay before you apply.",
    summary:
      "Benchmark salary bands, hiring demand, and rising skills for your target track—refreshed weekly.",
    cta: "Explore Market Data",
    href: "/dashboard",
    route: "SensAI / Dashboard",
    backdropStyle: {
      background:
        "radial-gradient(120% 90% at 88% 12%, rgba(251, 191, 36, 0.16) 0%, rgba(24, 24, 27, 0.94) 45%, #0e0e11 100%)",
    },
    patternStyle: {
      backgroundImage:
        "radial-gradient(rgba(255,255,255,0.09) 1px, transparent 1px)",
      backgroundSize: "22px 22px",
    },
  },
  {
    id: "resume",
    num: "02",
    navLabel: "Resume Builder",
    eyebrow: "Drafting Studio",
    headline: "Build once. Switch layouts in a click.",
    summary:
      "Organize experience, projects, and skills cleanly, swap templates live, and export crisp A4 PDFs.",
    cta: "Open Resume Builder",
    href: "/resume",
    route: "SensAI / Resume Builder",
    backdropStyle: {
      background:
        "radial-gradient(110% 85% at 15% 15%, rgba(212, 212, 216, 0.13) 0%, rgba(20, 20, 23, 0.96) 52%, #0c0c0e 100%)",
    },
    patternStyle: {
      backgroundImage:
        "linear-gradient(to right, rgba(255,255,255,0.045) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.045) 1px, transparent 1px)",
      backgroundSize: "36px 36px",
    },
  },
  {
    id: "analyzer",
    num: "03",
    navLabel: "Resume Analyzer",
    eyebrow: "ATS Diagnostics",
    headline: "Catch what filters out strong resumes.",
    summary:
      "Score drafts against your target role across ATS match, tone, structure, and impact—then fix gaps fast.",
    cta: "Analyze a Resume",
    href: "/resume-analyzer",
    route: "SensAI / Resume Analyzer",
    backdropStyle: {
      background:
        "radial-gradient(100% 90% at 85% 80%, rgba(148, 163, 184, 0.16) 0%, rgba(18, 20, 26, 0.96) 50%, #0b0c10 100%)",
    },
    patternStyle: {
      backgroundImage:
        "repeating-linear-gradient(-45deg, rgba(255,255,255,0.03) 0px, rgba(255,255,255,0.03) 1px, transparent 1px, transparent 18px)",
    },
  },
  {
    id: "interview",
    num: "04",
    navLabel: "Interview Prep",
    eyebrow: "Voice Simulation",
    headline: "Practice under real conversation pressure.",
    summary:
      "Run live AI voice interviews with adaptive follow-ups, transcripts, and structured post-round feedback.",
    cta: "Start Voice Practice",
    href: "/interview/voice",
    route: "SensAI / Voice Interview",
    backdropStyle: {
      background:
        "radial-gradient(115% 85% at 20% 80%, rgba(16, 185, 129, 0.13) 0%, rgba(15, 21, 19, 0.96) 50%, #0b0e0d 100%)",
    },
    patternStyle: {
      backgroundImage:
        "radial-gradient(rgba(255,255,255,0.07) 1px, transparent 1px)",
      backgroundSize: "26px 26px",
    },
  },
  {
    id: "cover-letter",
    num: "05",
    navLabel: "Cover Letters",
    eyebrow: "Tailored Outreach",
    headline: "Write sharp letters without starting blank.",
    summary:
      "Generate role-specific drafts, auto-fill your profile details, and copy clean text in seconds.",
    cta: "Draft a Cover Letter",
    href: "/ai-cover-letter",
    route: "SensAI / Cover Letters",
    backdropStyle: {
      background:
        "radial-gradient(110% 90% at 80% 15%, rgba(244, 244, 245, 0.12) 0%, rgba(28, 25, 23, 0.95) 48%, #100f0e 100%)",
    },
    patternStyle: {
      backgroundImage:
        "linear-gradient(to bottom, rgba(255,255,255,0.04) 1px, transparent 1px)",
      backgroundSize: "100% 28px",
    },
  },
  {
    id: "roadmap",
    num: "06",
    navLabel: "Career Roadmap",
    eyebrow: "Execution Graph",
    headline: "Turn big career goals into clear steps.",
    summary:
      "Follow a visual phase-by-phase skill graph, inspect curated topics per node, and track milestones.",
    cta: "View Career Roadmap",
    href: "/career-roadmap",
    route: "SensAI / Career Roadmap",
    backdropStyle: {
      background:
        "radial-gradient(115% 85% at 50% 0%, rgba(251, 191, 36, 0.11) 0%, rgba(20, 20, 23, 0.96) 52%, #0b0b0d 100%)",
    },
    patternStyle: {
      backgroundImage:
        "radial-gradient(rgba(255,255,255,0.11) 1px, transparent 1px)",
      backgroundSize: "20px 20px",
    },
  },
];

const ROADMAP_PHASES = [
  {
    id: "p1",
    label: "Phase 1",
    title: "Foundations",
    steps: [
      {
        id: "ts",
        title: "TypeScript & Core JS",
        short: "TypeScript",
        topics: [
          "Generics, narrowing & utility types",
          "Async flows & event loop mental model",
          "Strict typing for API payloads",
        ],
        resource: "TypeScript Deep Dive Guide",
      },
      {
        id: "react",
        title: "React & State Patterns",
        short: "React Patterns",
        topics: [
          "Server vs Client component boundaries",
          "Derived state & effect hygiene",
          "Accessible form & dialog composition",
        ],
        resource: "Modern React Architecture Notes",
      },
      {
        id: "sql",
        title: "REST & SQL Basics",
        short: "REST & SQL",
        topics: [
          "Schema normalization & indexing",
          "Parameterized queries & joins",
          "Idempotent API error handling",
        ],
        resource: "PostgreSQL Practical Handbook",
      },
    ],
  },
  {
    id: "p2",
    label: "Phase 2",
    title: "Production Systems",
    steps: [
      {
        id: "nextjs",
        title: "Next.js App Router",
        short: "App Router",
        topics: [
          "Nested layouts & streaming Suspense",
          "Server Actions & validation",
          "Route segment caching rules",
        ],
        resource: "Full-Stack Next.js Walkthrough",
      },
      {
        id: "cache",
        title: "Caching & Performance",
        short: "Caching & Perf",
        topics: [
          "Tag-based revalidation & Redis TTLs",
          "Cutting LCP with bundle splitting",
          "Preventing N+1 database queries",
        ],
        resource: "Web Performance & Caching Playbook",
      },
      {
        id: "obs",
        title: "CI/CD & Observability",
        short: "Observability",
        topics: [
          "Structured logs & latency traces",
          "Preview checks & safe rollbacks",
          "Error budgets & alerting basics",
        ],
        resource: "Production Reliability Checklist",
      },
    ],
  },
  {
    id: "p3",
    label: "Phase 3",
    title: "Interview Readiness",
    steps: [
      {
        id: "sysdesign",
        title: "System Design Drills",
        short: "System Design",
        topics: [
          "Capacity estimation & trade-offs",
          "Queues, rate limits & fan-out",
          "Drawing clean component diagrams",
        ],
        resource: "System Design Case Walkthroughs",
      },
      {
        id: "mock",
        title: "Voice Mock Rounds",
        short: "Voice Mocks",
        topics: [
          "Clear STAR behavioral framing",
          "Thinking aloud under follow-ups",
          "Reviewing transcript feedback",
        ],
        resource: "SensAI Voice Practice Guide",
      },
    ],
  },
];

const ROADMAP_ALL_STEPS = ROADMAP_PHASES.flatMap((phase) =>
  phase.steps.map((step) => ({
    ...step,
    phaseLabel: `${phase.label} · ${phase.title}`,
  }))
);

const INITIAL_DONE_STEPS = {
  ts: true,
  react: true,
  sql: true,
  nextjs: true,
  cache: false,
  obs: false,
  sysdesign: false,
  mock: false,
};

const HOLD_FRACTION = 0.34;
const END_TAIL = 0.36;

/**
 * Map normalized scroll progress [0, 1] -> continuous card index [0, count - 1],
 * carving a brief, rock-still dwell plateau at every chapter stop before the next card rises.
 */
function mapScrollWithDwell(progress, count) {
  const segments = count - 1;
  const p = Math.min(1, Math.max(0, progress));
  const u = p * (segments + END_TAIL);
  if (u >= segments) return segments;
  const seg = Math.floor(u);
  const local = u - seg;
  if (local <= HOLD_FRACTION) return seg;
  const slideT = (local - HOLD_FRACTION) / (1 - HOLD_FRACTION);
  const eased = slideT * slideT * (3 - 2 * slideT);
  return seg + eased;
}

/**
 * Crisp white app window wrapped in the HeroPreview double display bezel
 * (outer metallic frame + inner pure-black display lip), flush to right & bottom.
 */
function WindowFrame({ route, children }) {
  return (
    <div className="flex h-full flex-col overflow-hidden rounded-tl-[22px] border border-r-0 border-b-0 border-white/[0.12] bg-gradient-to-b from-[#222225] to-[#161618] pt-2 pl-2 shadow-[inset_0_1px_0_rgba(255,255,255,0.12),0_28px_80px_rgba(0,0,0,0.65)] sm:rounded-tl-[28px] sm:pt-3 sm:pl-3 lg:rounded-tl-[34px] lg:pt-3.5 lg:pl-3.5">
      {/* Inner pure-black display lip */}
      <div className="flex h-full min-h-0 flex-col rounded-tl-[14px] bg-black pt-1.5 pl-1.5 ring-1 ring-white/[0.06] sm:rounded-tl-[20px] sm:pt-2 sm:pl-2 lg:rounded-tl-[24px]">
        <div className="flex h-full min-h-0 flex-col overflow-hidden rounded-tl-[10px] bg-white text-neutral-900 sm:rounded-tl-[14px] lg:rounded-tl-[16px]">
          <div className="flex h-10 shrink-0 items-center justify-between gap-3 border-b border-neutral-200/80 bg-[#F9FAFB] pl-4 pr-6 sm:pl-5 sm:pr-8">
            <div className="flex min-w-0 items-center gap-3">
              <div className="flex items-center gap-1.5" aria-hidden>
                <span className="h-2.5 w-2.5 rounded-full bg-neutral-300" />
                <span className="h-2.5 w-2.5 rounded-full bg-neutral-300" />
                <span className="h-2.5 w-2.5 rounded-full bg-neutral-300" />
              </div>
              <span className="h-3.5 w-px bg-neutral-200" />
              <span className="truncate font-mono text-[11px] text-neutral-500">
                {route}
              </span>
            </div>
            <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-md bg-neutral-900 text-[10px] font-bold text-white">
              S
            </span>
          </div>
          <div className="flex-1 min-h-0 overflow-hidden">{children}</div>
        </div>
      </div>
    </div>
  );
}

/** Shared chapter header + right-attached double-bezel stage. */
function ChapterCardContent({ chapter, children }) {
  return (
    <div className="flex h-full flex-col bg-[#101013]">
      <div className="mb-3 flex shrink-0 flex-col gap-2 sm:mb-3.5 md:flex-row md:items-end md:justify-between md:gap-8">
        <div className="max-w-lg">
          <div className="flex items-center gap-2.5 text-[11px]">
            <span className="font-mono tabular-nums text-amber-400">
              {chapter.num}
            </span>
            <span className="h-px w-5 bg-white/15" aria-hidden />
            <span className="font-medium uppercase tracking-[0.14em] text-[#A1A1AA]">
              {chapter.eyebrow}
            </span>
          </div>
          <h3 className="text-balance mt-1 text-xl font-semibold leading-[1.14] tracking-[-0.03em] text-[#FAFAFA] sm:text-2xl">
            {chapter.headline}
          </h3>
        </div>

        <div className="max-w-sm space-y-1 md:text-right">
          <p className="text-pretty text-xs leading-relaxed text-[#A1A1AA] sm:text-[13px]">
            {chapter.summary}
          </p>
          <Link
            href={chapter.href}
            className="group inline-flex items-center gap-1.5 text-xs font-medium text-[#FAFAFA] transition-colors hover:text-amber-300"
          >
            <span>{chapter.cta}</span>
            <ArrowUpRight className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
          </Link>
        </div>
      </div>

      {/* Double-bezel stage fills remaining height cleanly with zero bottom clipping */}
      <div className="relative flex-1 min-h-0 overflow-hidden">{children}</div>
    </div>
  );
}

/**
 * Overlapping stacked deck card driven purely by GPU MotionValues (`deckPos`).
 * Active card holds dead-still at `y: 0, scale: 1, opacity: 1`.
 * Incoming card rises smoothly right in front of it; covered card subtly recedes & dims back.
 */
function StackedDeckCard({ index, deckPos, isActive, prefersReducedMotion, children }) {
  const y = useTransform(deckPos, (pos) => {
    const d = index - pos;
    if (d >= 1) return "108%";
    if (d > 0) return `${(d * 108).toFixed(2)}%`;
    if (d > -1) return prefersReducedMotion ? "0px" : `${(d * 20).toFixed(2)}px`;
    return prefersReducedMotion ? "0px" : "-20px";
  });

  const scale = useTransform(deckPos, (pos) => {
    const d = index - pos;
    if (d >= 0) return 1;
    if (prefersReducedMotion) return 1;
    if (d > -1) return 1 + d * 0.055; // 1 -> 0.945 as covered
    return 0.945;
  });

  const opacity = useTransform(deckPos, (pos) => {
    const d = index - pos;
    if (d >= 1.02) return 0;
    if (d >= 0) return 1;
    if (d > -1) return 1 + d * 0.68; // 1 -> 0.32 while covered
    return 0;
  });

  return (
    <motion.div
      style={{ y, scale, opacity, zIndex: 10 + index }}
      className={`absolute inset-0 origin-top transform-gpu [backface-visibility:hidden] will-change-transform ${
        isActive ? "pointer-events-auto" : "pointer-events-none"
      }`}
    >
      {children}
    </motion.div>
  );
}

/**
 * Overlapping Stacked Deck Product Tour (`#workspace`):
 * - Desktop (`lg+`): pins cleanly below the floating pill navbar while scrolling deals each chapter
 *   up smoothly right in front of the previous card (which subtly dims and scales back).
 * - Every chapter fits completely inside laptop viewports (`1536×730`+) and pauses briefly before
 *   the next card rises into place, while the quiet left rail tracks progress with hairline rules.
 */
export default function WorkspaceShowcase() {
  const trackRef = useRef(null);
  const activeIndexRef = useRef(0);
  const prefersReducedMotion = useReducedMotion();
  const [activeIndex, setActiveIndex] = useState(0);

  // Interactive demo states inside the white app windows
  const [resumeTemplate, setResumeTemplate] = useState("Modern");
  const [muted, setMuted] = useState(false);
  const [callSeconds, setCallSeconds] = useState(252);
  const [letterFilled, setLetterFilled] = useState(true);
  const [letterCopied, setLetterCopied] = useState(false);
  const [selectedStepId, setSelectedStepId] = useState("cache");
  const [doneSteps, setDoneSteps] = useState(INITIAL_DONE_STEPS);

  const count = CHAPTERS.length;
  const deckPos = useMotionValue(0);

  // Hairline progress values for the 6 left-rail rows
  const p0 = useMotionValue(0.3);
  const p1 = useMotionValue(0);
  const p2 = useMotionValue(0);
  const p3 = useMotionValue(0);
  const p4 = useMotionValue(0);
  const p5 = useMotionValue(0);
  const progressList = useMemo(
    () => [p0, p1, p2, p3, p4, p5],
    [p0, p1, p2, p3, p4, p5]
  );

  const { scrollYProgress } = useScroll({
    target: trackRef,
    offset: ["start 92px", "end end"],
  });

  // Slightly overdamped spring (zero bounce) for buttery wheel & trackpad motion
  const smoothScroll = useSpring(scrollYProgress, {
    stiffness: 150,
    damping: 28,
    mass: 0.45,
  });

  useMotionValueEvent(smoothScroll, "change", (latest) => {
    const pos = mapScrollWithDwell(latest, count);
    deckPos.set(pos);

    const rounded = Math.round(pos);
    if (activeIndexRef.current !== rounded) {
      activeIndexRef.current = rounded;
      setActiveIndex(rounded);
    }

    // Fill left-rail hairline rules cleanly across each chapter's hold + slide span
    const totalUnits = count - 1 + END_TAIL;
    const u = Math.min(totalUnits, Math.max(0, latest * totalUnits));
    for (let i = 0; i < count; i++) {
      const start = i === 0 ? 0 : i;
      const span = i === count - 1 ? END_TAIL : 1;
      const val = Math.min(1, Math.max(0, (u - start) / span));
      progressList[i].set(i === 0 && latest <= 0.002 ? Math.max(0.25, val) : val);
    }
  });

  useEffect(() => {
    const timer = setInterval(() => setCallSeconds((s) => s + 1), 1000);
    return () => clearInterval(timer);
  }, []);

  const mins = String(Math.floor(callSeconds / 60)).padStart(2, "0");
  const secs = String(callSeconds % 60).padStart(2, "0");

  const jumpToChapter = (idx) => {
    const track = trackRef.current;
    if (typeof window !== "undefined" && window.innerWidth >= 1024 && track) {
      const rect = track.getBoundingClientRect();
      const startScroll = rect.top + window.scrollY - 92;
      const scrollable = track.offsetHeight - window.innerHeight + 92;
      if (scrollable > 0) {
        const totalUnits = count - 1 + END_TAIL;
        const targetUnit = idx === count - 1 ? idx + 0.14 : idx + 0.12;
        const targetProgress = Math.min(1, Math.max(0, targetUnit / totalUnits));
        window.scrollTo({
          top: startScroll + scrollable * targetProgress,
          behavior: prefersReducedMotion ? "auto" : "smooth",
        });
        return;
      }
    }

    activeIndexRef.current = idx;
    setActiveIndex(idx);
    const el = document.getElementById(`tour-mobile-${CHAPTERS[idx].id}`);
    el?.scrollIntoView({
      behavior: prefersReducedMotion ? "auto" : "smooth",
      block: "start",
    });
  };

  /** Renders the right-attached white window body for each chapter. */
  const renderChapterBody = (id) => {
    if (id === "insights") {
      return (
        <div className="h-full">
          <WindowFrame route={CHAPTERS[0].route}>
            <div className="flex h-full flex-col justify-between gap-3 p-5 pr-6 sm:p-5 sm:pr-8">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <p className="text-lg font-bold tracking-tight text-neutral-900 sm:text-xl">
                    Software Engineering
                  </p>
                  <p className="mt-0.5 text-xs text-neutral-500">
                    Weekly market snapshot · Salary bands, outlook &amp; skills
                  </p>
                </div>
                <span className="inline-flex items-center gap-1.5 rounded-md border border-emerald-200 bg-emerald-50 px-2.5 py-1 text-[11px] font-medium text-emerald-700">
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                  Updated Weekly
                </span>
              </div>

              <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
                <div className="rounded-xl border border-neutral-200/80 bg-[#F7F8FA] p-3">
                  <div className="flex items-center justify-between text-[11px] text-neutral-500">
                    <span>Outlook</span>
                    <TrendingUp className="h-3.5 w-3.5 text-emerald-600" />
                  </div>
                  <p className="mt-1 text-base font-bold text-neutral-900">Positive</p>
                </div>
                <div className="rounded-xl border border-neutral-200/80 bg-[#F7F8FA] p-3">
                  <div className="flex items-center justify-between text-[11px] text-neutral-500">
                    <span>Growth</span>
                    <span className="text-[10px] font-semibold text-emerald-600">YoY</span>
                  </div>
                  <p className="mt-1 text-base font-bold text-neutral-900">+24.5%</p>
                </div>
                <div className="rounded-xl border border-neutral-200/80 bg-[#F7F8FA] p-3">
                  <div className="flex items-center justify-between text-[11px] text-neutral-500">
                    <span>Demand</span>
                    <Briefcase className="h-3.5 w-3.5 text-neutral-400" />
                  </div>
                  <p className="mt-1 text-base font-bold text-neutral-900">High</p>
                </div>
                <div className="rounded-xl border border-neutral-200/80 bg-[#F7F8FA] p-3">
                  <div className="flex items-center justify-between text-[11px] text-neutral-500">
                    <span>Median Pay</span>
                    <Brain className="h-3.5 w-3.5 text-neutral-400" />
                  </div>
                  <p className="mt-1 text-base font-bold text-neutral-900">$142k</p>
                </div>
              </div>

              <div className="flex flex-1 min-h-0 flex-col rounded-xl border border-neutral-200/80 bg-[#FAFAFA] p-4">
                <div className="flex items-center justify-between">
                  <p className="text-xs font-semibold text-neutral-900 sm:text-sm">
                    Salary Ranges by Seniority (USD)
                  </p>
                  <div className="flex items-center gap-3 text-[10px] text-neutral-500">
                    <span className="flex items-center gap-1">
                      <span className="h-2 w-2 rounded-sm bg-neutral-300" />
                      Min
                    </span>
                    <span className="flex items-center gap-1">
                      <span className="h-2 w-2 rounded-sm bg-neutral-500" />
                      Median
                    </span>
                    <span className="flex items-center gap-1">
                      <span className="h-2 w-2 rounded-sm bg-neutral-900" />
                      Max
                    </span>
                  </div>
                </div>

                <div className="relative mt-3 flex flex-1 min-h-[140px] gap-2">
                  <div className="flex flex-col justify-between pb-6 text-right font-mono text-[10px] text-neutral-400">
                    <span>$200k</span>
                    <span>$150k</span>
                    <span>$100k</span>
                    <span>$50k</span>
                  </div>

                  <div className="relative flex flex-1 items-end justify-between gap-4 border-b border-l border-neutral-200 px-4 pt-1 pb-6 sm:gap-6">
                    <div aria-hidden className="pointer-events-none absolute inset-x-0 top-1 bottom-6 flex flex-col justify-between">
                      <span className="border-t border-dashed border-neutral-200/80" />
                      <span className="border-t border-dashed border-neutral-200/80" />
                      <span className="border-t border-dashed border-neutral-200/80" />
                      <span className="h-0" />
                    </div>

                    {[
                      { role: "Entry", min: 34, med: 50, max: 64, peak: "$128k" },
                      { role: "Mid-Level", min: 48, med: 64, max: 76, peak: "$152k" },
                      { role: "Senior", min: 58, med: 74, max: 89, peak: "$178k" },
                      { role: "Lead", min: 66, med: 82, max: 98, peak: "$196k" },
                    ].map((item) => (
                      <div
                        key={item.role}
                        className="relative z-10 flex h-full min-w-0 flex-1 flex-col items-center justify-end"
                      >
                        <div className="relative flex h-full w-full items-end justify-center gap-1.5">
                          <span
                            style={{ bottom: `calc(${item.max}% + 4px)` }}
                            className="pointer-events-none absolute left-1/2 -translate-x-1/2 font-mono text-[9.5px] font-medium text-neutral-500"
                          >
                            {item.peak}
                          </span>
                          <div
                            style={{ height: `${item.min}%` }}
                            className="w-1/4 max-w-[20px] rounded-t-sm bg-neutral-300"
                          />
                          <div
                            style={{ height: `${item.med}%` }}
                            className="w-1/4 max-w-[20px] rounded-t-sm bg-neutral-500"
                          />
                          <div
                            style={{ height: `${item.max}%` }}
                            className="w-1/4 max-w-[20px] rounded-t-sm bg-neutral-900"
                          />
                        </div>
                        <span className="absolute -bottom-5 text-[11px] font-medium text-neutral-500">
                          {item.role}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-1.5">
                <span className="mr-1 text-[10px] font-semibold uppercase tracking-wider text-neutral-400">
                  Top Skills
                </span>
                {["TypeScript", "React", "Next.js", "PostgreSQL", "AWS", "System Design", "AI / LLMs"].map(
                  (skill) => (
                    <span
                      key={skill}
                      className="rounded-md border border-neutral-200 bg-[#F7F8FA] px-2 py-0.5 text-[10.5px] font-medium text-neutral-700"
                    >
                      {skill}
                    </span>
                  )
                )}
              </div>
            </div>
          </WindowFrame>
        </div>
      );
    }

    if (id === "resume") {
      return (
        <div className="relative h-full">
          <WindowFrame route={CHAPTERS[1].route}>
            <div className="flex h-full flex-col justify-between gap-3 p-5 pr-6 sm:p-5 sm:pr-8">
              <div className="flex shrink-0 flex-wrap items-center justify-between gap-3">
                <div>
                  <p className="text-lg font-bold tracking-tight text-neutral-900 sm:text-xl">
                    Resume Builder
                  </p>
                  <p className="mt-0.5 text-xs text-neutral-500">
                    Switch templates live without retyping a single line
                  </p>
                </div>
                <div className="flex items-center gap-1 rounded-md border border-neutral-200 bg-[#F7F8FA] p-1">
                  {["Classic", "Modern", "Minimal"].map((tpl) => (
                    <button
                      key={tpl}
                      type="button"
                      onClick={() => setResumeTemplate(tpl)}
                      className={`rounded-md px-2.5 py-1 text-xs transition-colors cursor-pointer ${
                        resumeTemplate === tpl
                          ? "bg-neutral-900 font-medium text-white shadow-sm"
                          : "text-neutral-600 hover:text-neutral-900"
                      }`}
                    >
                      {tpl}
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid flex-1 min-h-0 grid-cols-1 gap-4 md:grid-cols-12">
                <div className="flex flex-col justify-center space-y-2 md:col-span-5">
                  {[
                    { label: "Personal Info & Links", meta: "Complete", done: true },
                    { label: "Work Experience", meta: "3 roles", done: true },
                    { label: "Projects & Impact", meta: "2 shipped", done: true },
                    { label: "Education & Skills", meta: "12 tags", done: true },
                  ].map((row, idx) => (
                    <div
                      key={row.label}
                      className={`flex items-center justify-between rounded-xl border px-3.5 py-3 text-xs sm:text-sm ${
                        idx === 1
                          ? "border-neutral-900 bg-neutral-50 font-medium text-neutral-900 shadow-sm"
                          : "border-neutral-200/80 bg-white text-neutral-700"
                      }`}
                    >
                      <div className="flex items-center gap-2.5">
                        <span
                          className={`flex h-5 w-5 items-center justify-center rounded-md text-[10px] ${
                            idx === 1
                              ? "bg-neutral-900 text-white"
                              : "bg-emerald-50 text-emerald-600"
                          }`}
                        >
                          <Check className="h-3 w-3" />
                        </span>
                        <span>{row.label}</span>
                      </div>
                      <span className="text-[11px] text-neutral-400">{row.meta}</span>
                    </div>
                  ))}
                </div>

                {/* Real rendered resume sheet preview (reacts visually to template switch) */}
                <div className="flex flex-col justify-between rounded-xl border border-neutral-200 bg-white p-5 shadow-sm md:col-span-7">
                  <div
                    className={`pb-3 ${
                      resumeTemplate === "Classic"
                        ? "border-b-2 border-neutral-900 text-center"
                        : resumeTemplate === "Modern"
                        ? "border-l-2 border-neutral-900 pl-3 text-left"
                        : "border-b border-neutral-200 text-left"
                    }`}
                  >
                    <p
                      className={`text-base font-bold tracking-tight text-neutral-900 sm:text-lg ${
                        resumeTemplate === "Classic" ? "font-serif" : ""
                      }`}
                    >
                      Alex Morgan
                    </p>
                    <p className="mt-0.5 text-[11px] text-neutral-500">
                      San Francisco, CA · alex@domain.com · github.com/alexmorgan
                    </p>
                  </div>

                  <div className="mt-3 space-y-3 text-[11px] leading-relaxed text-neutral-700">
                    <div>
                      <p className="text-[9.5px] font-bold uppercase tracking-[0.14em] text-neutral-400">
                        Experience
                      </p>
                      <div className="mt-1 flex items-baseline justify-between gap-2">
                        <span className="font-semibold text-neutral-900">
                          Senior Frontend Engineer · Northstar Labs
                        </span>
                        <span className="shrink-0 font-mono text-[10px] text-neutral-400">
                          2022–Now
                        </span>
                      </div>
                      <ul className="mt-1 space-y-1 text-neutral-600">
                        <li className="flex gap-1.5">
                          <span className="text-neutral-400">•</span>
                          <span>Reduced dashboard LCP by 42% through route splitting and caching.</span>
                        </li>
                        <li className="flex gap-1.5">
                          <span className="text-neutral-400">•</span>
                          <span>Led UI component migration across 4 core customer workflows.</span>
                        </li>
                      </ul>
                    </div>

                    <div>
                      <p className="text-[9.5px] font-bold uppercase tracking-[0.14em] text-neutral-400">
                        Education
                      </p>
                      <div className="mt-1 flex items-baseline justify-between gap-2">
                        <span className="font-medium text-neutral-900">
                          B.S. Computer Science · UC Davis
                        </span>
                        <span className="shrink-0 font-mono text-[10px] text-neutral-400">
                          2018–2022
                        </span>
                      </div>
                    </div>

                    <div className="flex flex-wrap gap-1.5 pt-1">
                      {["TypeScript", "React", "Next.js", "PostgreSQL", "System Design"].map(
                        (skill) => (
                          <span
                            key={skill}
                            className="rounded-md border border-neutral-200 bg-[#F7F8FA] px-2 py-0.5 text-[10px] font-medium text-neutral-700"
                          >
                            {skill}
                          </span>
                        )
                      )}
                    </div>
                  </div>
                </div>
              </div>

              <div className="flex shrink-0 justify-end">
                <div className="inline-flex items-center gap-2 rounded-md border border-neutral-200 bg-[#F7F8FA] px-3 py-1.5 text-xs font-medium text-neutral-900">
                  <FileDown className="h-3.5 w-3.5 text-neutral-700" />
                  <span>A4 PDF &amp; Markdown ready</span>
                </div>
              </div>
            </div>
          </WindowFrame>
        </div>
      );
    }

    if (id === "analyzer") {
      return (
        <div className="h-full">
          <WindowFrame route={CHAPTERS[2].route}>
            <div className="flex h-full flex-col justify-between gap-3 p-5 pr-6 sm:p-5 sm:pr-8">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <p className="text-lg font-bold tracking-tight text-neutral-900 sm:text-xl">
                    Target Role Evaluation
                  </p>
                  <p className="mt-0.5 text-xs text-neutral-500">
                    Software Engineer · ATS compatibility &amp; recruiter scan
                  </p>
                </div>
                <span className="inline-flex items-center gap-1.5 rounded-md border border-emerald-200 bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-700">
                  <Check className="h-3.5 w-3.5" />
                  Strong Match
                </span>
              </div>

              <div className="grid flex-1 min-h-0 grid-cols-1 gap-3.5 md:grid-cols-12">
                <div className="flex flex-col items-center justify-center rounded-xl border border-neutral-200/80 bg-[#F7F8FA] p-3.5 md:col-span-5">
                  <div className="w-full max-w-[195px]">
                    <MiniGauge score={88} light />
                  </div>
                  <div className="-mt-2 flex items-baseline gap-1">
                    <span className="text-4xl font-bold tracking-tight text-neutral-900">
                      88
                    </span>
                    <span className="text-xs text-neutral-500">/100</span>
                  </div>
                  <p className="mt-1 text-xs font-medium text-neutral-600">
                    Overall ATS Score
                  </p>
                  <p className="mt-0.5 text-center text-[10.5px] text-neutral-400">
                    Passes automated keyword &amp; format screening
                  </p>
                </div>

                <div className="grid min-h-0 grid-cols-2 gap-2 md:col-span-7">
                  {[
                    { name: "ATS Match", score: 92, bar: "bg-emerald-500", tone: "text-emerald-700", label: "Strong" },
                    { name: "Structure", score: 90, bar: "bg-emerald-500", tone: "text-emerald-700", label: "Strong" },
                    { name: "Impact", score: 88, bar: "bg-emerald-500", tone: "text-emerald-700", label: "Strong" },
                    { name: "Content", score: 86, bar: "bg-lime-500", tone: "text-lime-700", label: "Good" },
                    { name: "Tone & Style", score: 85, bar: "bg-lime-500", tone: "text-lime-700", label: "Good" },
                    { name: "Skills Fit", score: 82, bar: "bg-amber-500", tone: "text-amber-700", label: "Fair" },
                  ].map((cat) => (
                    <div
                      key={cat.name}
                      className="flex flex-col justify-center rounded-xl border border-neutral-200/80 bg-white p-2.5"
                    >
                      <div className="flex items-center justify-between text-[11px]">
                        <span className="text-neutral-500">{cat.name}</span>
                        <span className={`font-medium ${cat.tone}`}>{cat.label}</span>
                      </div>
                      <p className="mt-0.5 text-lg font-bold tracking-tight text-neutral-900 sm:text-xl">
                        {cat.score}
                        <span className="text-[11px] font-normal text-neutral-400">/100</span>
                      </p>
                      <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-neutral-100">
                        <div
                          style={{ width: `${cat.score}%` }}
                          className={`h-full rounded-full ${cat.bar}`}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="flex shrink-0 items-start gap-2.5 rounded-xl border border-amber-200/80 bg-amber-50/70 px-3.5 py-2 text-xs text-amber-900 sm:items-center">
                <Sparkles className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-600 sm:mt-0" />
                <p className="min-w-0 leading-snug">
                  <span className="font-semibold">Top suggestion:</span> Add quantified scale or latency numbers to your second role to lift Skills Fit.
                </p>
              </div>
            </div>
          </WindowFrame>
        </div>
      );
    }

    if (id === "interview") {
      return (
        <div className="h-full">
          <WindowFrame route={CHAPTERS[3].route}>
            <div className="flex h-full flex-col justify-between gap-3 p-5 pr-6 sm:p-5 sm:pr-8">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <p className="text-lg font-bold tracking-tight text-neutral-900 sm:text-xl">
                    Live AI Voice Session
                  </p>
                  <p className="mt-0.5 text-xs text-neutral-500">
                    System Design Round · Adaptive follow-up interview
                  </p>
                </div>
                <div className="flex items-center gap-2 text-xs">
                  <span className="inline-flex items-center gap-1.5 rounded-md border border-emerald-200 bg-emerald-50 px-2.5 py-1 font-mono font-medium text-emerald-700">
                    <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-emerald-500" />
                    {mins}:{secs}
                  </span>
                  <span className="rounded-md border border-neutral-200 bg-[#F7F8FA] px-2.5 py-1 font-mono text-neutral-600">
                    Q3 / 6
                  </span>
                </div>
              </div>

              <div className="grid flex-1 min-h-0 overflow-hidden grid-cols-1 gap-3.5 md:grid-cols-12">
                {/* Left: Contrast Studio Stage */}
                <div className="grid min-h-[160px] grid-cols-2 gap-3 md:col-span-7 md:min-h-0">
                  <div className="relative flex flex-col items-center justify-center rounded-xl bg-[#111216] p-4 text-white">
                    <span className="absolute top-3 left-3.5 text-[10.5px] font-medium text-neutral-400">
                      AI Interviewer
                    </span>
                    <span className="absolute top-3 right-3 flex items-center gap-1 text-[10px] font-medium text-emerald-400">
                      <Volume2 className="h-3 w-3" /> Live
                    </span>
                    <div className="relative flex h-14 w-14 items-center justify-center rounded-full bg-white text-neutral-900">
                      <span className="absolute inset-0 animate-ping rounded-full border border-white/25" />
                      <Mic className="h-6 w-6" />
                    </div>
                    <div className="mt-4 flex h-5 items-center gap-1">
                      {[36, 82, 56, 100, 48, 88, 42, 70].map((h, i) => (
                        <motion.span
                          key={i}
                          style={{ height: `${h}%` }}
                          animate={
                            prefersReducedMotion
                              ? undefined
                              : { scaleY: [0.3, 1, 0.3] }
                          }
                          transition={{
                            duration: 0.85,
                            repeat: Infinity,
                            delay: i * 0.08,
                            ease: "easeInOut",
                          }}
                          className="w-1 origin-center rounded-full bg-emerald-400"
                        />
                      ))}
                    </div>
                  </div>

                  <div className="relative flex flex-col items-center justify-center rounded-xl border border-neutral-200/80 bg-[#F7F8FA] p-4">
                    <span className="absolute top-3 left-3.5 text-[10.5px] font-medium text-neutral-500">
                      You
                    </span>
                    <div className="flex h-14 w-14 items-center justify-center rounded-full border border-neutral-200 bg-white text-neutral-600 shadow-sm">
                      <User className="h-6 w-6" />
                    </div>
                    <p className="mt-4 text-[11px] font-medium text-neutral-700">
                      {muted ? "Mic muted" : "Listening…"}
                    </p>
                  </div>
                </div>

                {/* Right: Real Live Transcript */}
                <div className="flex min-h-0 flex-col overflow-hidden rounded-xl border border-neutral-200/80 bg-[#FAFAFA] p-3 md:col-span-5">
                  <p className="shrink-0 text-[10px] font-semibold uppercase tracking-[0.14em] text-neutral-400">
                    Live Transcript
                  </p>
                  <div className="mt-2 min-h-0 flex-1 space-y-1.5 overflow-y-auto text-[11px] leading-snug">
                    <div className="rounded-lg border border-neutral-200/80 bg-white px-2.5 py-1.5">
                      <div className="flex items-center justify-between text-[10px] text-neutral-400">
                        <span className="font-semibold text-neutral-700">AI</span>
                        <span className="font-mono">03:48</span>
                      </div>
                      <p className="mt-0.5 text-neutral-600">
                        How did you handle cache invalidation under peak traffic?
                      </p>
                    </div>
                    <div className="rounded-lg border border-neutral-200/60 bg-neutral-100/80 px-2.5 py-1.5">
                      <div className="flex items-center justify-between text-[10px] text-neutral-400">
                        <span className="font-semibold text-neutral-700">You</span>
                        <span className="font-mono">04:01</span>
                      </div>
                      <p className="mt-0.5 text-neutral-600">
                        We added tag-based revalidation with short TTL fallback…
                      </p>
                    </div>
                    <div className="rounded-lg border border-emerald-200 bg-emerald-50/70 px-2.5 py-1.5">
                      <div className="flex items-center justify-between text-[10px] text-emerald-700">
                        <span className="font-semibold">AI · Current</span>
                        <span className="font-mono">04:12</span>
                      </div>
                      <p className="mt-0.5 text-neutral-800">
                        Walk me through the trade-offs you weighed on stale reads.
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              <div className="flex shrink-0 items-center justify-between gap-3 rounded-xl border border-neutral-200/80 bg-[#F7F8FA] px-4 py-2.5">
                <p className="truncate text-xs text-neutral-600">
                  Real-time transcript saved for your post-interview scorecard
                </p>
                <div className="flex shrink-0 items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setMuted((m) => !m)}
                    aria-label={muted ? "Unmute" : "Mute"}
                    className={`flex h-8 w-8 items-center justify-center rounded-md border transition-colors cursor-pointer ${
                      muted
                        ? "border-amber-300 bg-amber-50 text-amber-700"
                        : "border-neutral-200 bg-white text-neutral-800 hover:bg-neutral-50"
                    }`}
                  >
                    {muted ? (
                      <MicOff className="h-3.5 w-3.5" />
                    ) : (
                      <Mic className="h-3.5 w-3.5" />
                    )}
                  </button>
                  <span className="flex h-8 items-center gap-1.5 rounded-md bg-red-600 px-3 text-xs font-medium text-white">
                    <PhoneOff className="h-3.5 w-3.5" /> End
                  </span>
                </div>
              </div>
            </div>
          </WindowFrame>
        </div>
      );
    }

    if (id === "cover-letter") {
      const displayName = letterFilled ? "Alex Morgan" : "[Your Name]";
      const displayContact = letterFilled
        ? "alex@domain.com · linkedin.com/in/alexmorgan"
        : "[Your Email] · [LinkedIn URL]";
      const displayRole = letterFilled ? "Software Engineer" : "[Target Role]";
      const displayCompany = letterFilled ? "Acme Corp" : "[Company Name]";

      return (
        <div className="h-full">
          <WindowFrame route={CHAPTERS[4].route}>
            <div className="flex h-full flex-col justify-between gap-3 p-5 pr-6 sm:p-5 sm:pr-8">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <p className="text-lg font-bold tracking-tight text-neutral-900 sm:text-xl">
                    Cover Letter Editor
                  </p>
                  <p className="mt-0.5 text-xs text-neutral-500">
                    Markdown source with live preview &amp; one-click profile fill
                  </p>
                </div>
                <div className="flex items-center gap-1.5 text-xs">
                  <button
                    type="button"
                    onClick={() => setLetterFilled((v) => !v)}
                    className="flex h-8 items-center gap-1.5 rounded-md border border-neutral-200 bg-white px-2.5 font-medium text-neutral-800 hover:bg-neutral-50 cursor-pointer"
                  >
                    <Sparkles className="h-3.5 w-3.5" />
                    {letterFilled ? "Placeholders" : "Fill Info"}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      navigator.clipboard?.writeText(
                        `Dear Hiring Manager,\n\nSincerely,\n${displayName}`
                      );
                      setLetterCopied(true);
                      setTimeout(() => setLetterCopied(false), 1800);
                    }}
                    className="flex h-8 items-center gap-1.5 rounded-md border border-neutral-200 bg-white px-2.5 font-medium text-neutral-800 hover:bg-neutral-50 cursor-pointer"
                  >
                    {letterCopied ? (
                      <>
                        <Check className="h-3.5 w-3.5 text-emerald-600" /> Copied
                      </>
                    ) : (
                      <>
                        <Copy className="h-3.5 w-3.5" /> Copy
                      </>
                    )}
                  </button>
                  <span className="flex h-8 items-center gap-1.5 rounded-md bg-neutral-900 px-3 font-medium text-white">
                    <Save className="h-3.5 w-3.5" /> Save
                  </span>
                </div>
              </div>

              <div className="grid flex-1 min-h-0 grid-cols-1 gap-3.5 md:grid-cols-12">
                {/* Left: Clean Markdown Source Pane */}
                <div className="flex flex-col overflow-hidden rounded-xl border border-neutral-200/80 bg-[#F7F8FA] md:col-span-5">
                  <div className="flex h-8 items-center justify-between border-b border-neutral-200/80 bg-white px-3 text-[10px] font-medium text-neutral-500">
                    <span>Markdown</span>
                    <div className="flex items-center gap-2 font-mono text-neutral-400">
                      <span>H1</span>
                      <span className="font-bold">B</span>
                      <span className="italic">I</span>
                    </div>
                  </div>
                  <div className="flex-1 p-3.5 font-mono text-[10.5px] leading-relaxed text-neutral-600">
                    <p className="text-neutral-900"># {displayName}</p>
                    <p className="text-neutral-400">{displayContact}</p>
                    <p className="mt-2.5 text-neutral-900">
                      ## {displayRole} — {displayCompany}
                    </p>
                    <p className="mt-2.5">Dear Hiring Manager,</p>
                    <p className="mt-2">
                      I am excited to apply for **{displayRole}** at {displayCompany}.
                    </p>
                    <p className="mt-2 text-neutral-500">
                      My work delivering reliable web systems aligns closely with your roadmap.
                    </p>
                    <p className="mt-2.5">Sincerely, {displayName}</p>
                  </div>
                </div>

                {/* Right: Live Formatted Preview Sheet */}
                <div className="flex flex-col justify-center rounded-xl border border-neutral-200 bg-white p-5 text-xs leading-relaxed text-neutral-700 shadow-sm md:col-span-7 sm:p-6">
                  <div className="border-b border-neutral-200/80 pb-3">
                    <p className="text-base font-bold text-neutral-900">
                      {displayName}
                    </p>
                    <p className="mt-0.5 text-[11px] text-neutral-500">
                      {displayContact}
                    </p>
                  </div>
                  <div className="mt-3.5 space-y-2.5">
                    <p className="font-medium text-neutral-900">
                      Dear Hiring Manager,
                    </p>
                    <p>
                      I am excited to apply for the{" "}
                      <span className="font-semibold text-neutral-900">
                        {displayRole}
                      </span>{" "}
                      role at{" "}
                      <span className="font-semibold text-neutral-900">
                        {displayCompany}
                      </span>
                      . My experience shipping scalable products and turning complex
                      constraints into clear outcomes aligns closely with what your
                      team is building.
                    </p>
                    <p className="text-neutral-500">
                      Recently, I led end-to-end delivery across reliability,
                      performance, and developer tooling—keeping stakeholders aligned
                      from design review through launch.
                    </p>
                    <p className="pt-1 font-semibold text-neutral-900">
                      Sincerely, {displayName}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </WindowFrame>
        </div>
      );
    }

    const selectedStep =
      ROADMAP_ALL_STEPS.find((s) => s.id === selectedStepId) || ROADMAP_ALL_STEPS[4];
    const isSelectedDone = !!doneSteps[selectedStep.id];
    const completedCount = ROADMAP_ALL_STEPS.filter((s) => doneSteps[s.id]).length;
    const totalSteps = ROADMAP_ALL_STEPS.length;
    const roadmapPct = Math.round((completedCount / totalSteps) * 100);

    return (
      <div className="h-full">
        <WindowFrame route={CHAPTERS[5].route}>
          <div className="flex h-full flex-col justify-between gap-3 p-5 pr-6 sm:p-5 sm:pr-8">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="text-lg font-bold tracking-tight text-neutral-900 sm:text-xl">
                  Full-Stack Engineer Roadmap
                </p>
                <p className="mt-0.5 text-xs text-neutral-500">
                  Click any milestone to inspect topics or update progress
                </p>
              </div>
              <div className="flex items-center gap-2.5 rounded-md border border-neutral-200 bg-[#F7F8FA] px-3 py-1.5">
                <span className="font-mono text-[11px] font-medium text-neutral-600">
                  {completedCount}/{totalSteps}
                </span>
                <div className="h-1.5 w-20 overflow-hidden rounded-full bg-neutral-200">
                  <div
                    style={{ width: `${roadmapPct}%` }}
                    className="h-full rounded-full bg-emerald-600 transition-all duration-300"
                  />
                </div>
                <span className="font-mono text-[11px] font-semibold text-neutral-900">
                  {roadmapPct}%
                </span>
              </div>
            </div>

            <div className="grid flex-1 min-h-0 grid-cols-1 gap-3.5 md:grid-cols-12">
              {/* Left: Crisp unscaled dot-matrix phase graph */}
              <div
                className="flex flex-col justify-center rounded-xl border border-neutral-200/80 bg-[#F8FAFC] p-4 md:col-span-7"
                style={{
                  backgroundImage:
                    "radial-gradient(rgba(15,23,42,0.12) 1px, transparent 1px)",
                  backgroundSize: "16px 16px",
                }}
              >
                {ROADMAP_PHASES.map((phase, pIdx) => {
                  const phaseDone = phase.steps.filter((s) => doneSteps[s.id]).length;
                  const allPhaseDone = phaseDone === phase.steps.length;

                  return (
                    <div key={phase.id} className="flex flex-col items-center">
                      {pIdx > 0 && (
                        <div className="flex h-4 items-center justify-center" aria-hidden>
                          <span
                            className={`h-full w-[2px] ${
                              ROADMAP_PHASES[pIdx - 1].steps.every((s) => doneSteps[s.id])
                                ? "bg-emerald-500"
                                : "bg-neutral-300"
                            }`}
                          />
                        </div>
                      )}

                      <div className="w-full rounded-xl border border-neutral-200/90 bg-white/95 p-2.5 shadow-sm">
                        <div className="mb-2 flex items-center justify-between px-0.5">
                          <div className="flex items-center gap-1.5">
                            <span
                              className={`flex h-5 w-5 items-center justify-center rounded-md ${
                                allPhaseDone
                                  ? "bg-emerald-600 text-white"
                                  : "bg-neutral-900 text-white"
                              }`}
                            >
                              <Target className="h-3 w-3" />
                            </span>
                            <span className="text-[11px] font-bold text-neutral-900">
                              {phase.label} · {phase.title}
                            </span>
                          </div>
                          <span
                            className={`font-mono text-[10px] font-medium ${
                              allPhaseDone ? "text-emerald-600" : "text-neutral-500"
                            }`}
                          >
                            {phaseDone}/{phase.steps.length}
                          </span>
                        </div>

                        <div
                          className={`grid gap-2 ${
                            phase.steps.length === 3 ? "grid-cols-3" : "grid-cols-2"
                          }`}
                        >
                          {phase.steps.map((step) => {
                            const done = !!doneSteps[step.id];
                            const selected = selectedStepId === step.id;
                            return (
                              <button
                                key={step.id}
                                type="button"
                                onClick={() => setSelectedStepId(step.id)}
                                className={`flex items-center justify-between gap-1.5 rounded-lg border px-2.5 py-2 text-left text-[11px] font-medium transition-all cursor-pointer ${
                                  selected
                                    ? "border-neutral-900 bg-neutral-900 text-white shadow-sm"
                                    : done
                                    ? "border-emerald-200 bg-emerald-50/80 text-emerald-900 hover:border-emerald-400"
                                    : "border-neutral-200 bg-white text-neutral-700 hover:border-neutral-400"
                                }`}
                              >
                                <span className="truncate">{step.short}</span>
                                {done ? (
                                  <CheckCircle2
                                    className={`h-3.5 w-3.5 shrink-0 ${
                                      selected ? "text-emerald-300" : "text-emerald-600"
                                    }`}
                                  />
                                ) : (
                                  <Circle
                                    className={`h-3.5 w-3.5 shrink-0 ${
                                      selected ? "text-neutral-400" : "text-neutral-300"
                                    }`}
                                  />
                                )}
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Right: Clean native-scale step inspector */}
              <div className="flex flex-col justify-between rounded-xl border border-neutral-200/80 bg-white p-4 shadow-sm md:col-span-5">
                <div className="space-y-3">
                  <div className="border-b border-neutral-200/80 pb-2.5">
                    <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-neutral-400">
                      {selectedStep.phaseLabel}
                    </p>
                    <p className="mt-1 text-base font-bold tracking-tight text-neutral-900">
                      {selectedStep.title}
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() =>
                      setDoneSteps((prev) => ({
                        ...prev,
                        [selectedStep.id]: !prev[selectedStep.id],
                      }))
                    }
                    className={`flex h-9 w-full items-center justify-center gap-1.5 rounded-md border text-xs font-semibold transition-colors cursor-pointer ${
                      isSelectedDone
                        ? "border-emerald-300 bg-emerald-50 text-emerald-700 hover:bg-emerald-100"
                        : "border-neutral-900 bg-neutral-900 text-white hover:bg-neutral-800"
                    }`}
                  >
                    {isSelectedDone ? (
                      <>
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        <span>Completed · click to undo</span>
                      </>
                    ) : (
                      <>
                        <Circle className="h-3.5 w-3.5" />
                        <span>Mark as Complete</span>
                      </>
                    )}
                  </button>

                  <div>
                    <p className="mb-1.5 text-[10px] font-semibold uppercase tracking-[0.14em] text-neutral-400">
                      Key Topics
                    </p>
                    <ul className="space-y-1.5 text-xs text-neutral-700">
                      {selectedStep.topics.map((topic) => (
                        <li key={topic} className="flex items-start gap-2">
                          <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-neutral-400" />
                          <span className="leading-snug">{topic}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>

                <div className="mt-3 flex items-center justify-between gap-2 rounded-lg border border-neutral-200/80 bg-[#F7F8FA] p-2.5">
                  <div className="flex min-w-0 items-center gap-2.5">
                    <div className="flex h-7 w-9 shrink-0 items-center justify-center rounded-md bg-red-50 text-red-600">
                      <Play className="h-3 w-3 fill-current" />
                    </div>
                    <p className="truncate text-[11px] font-medium text-neutral-800">
                      {selectedStep.resource}
                    </p>
                  </div>
                  <ExternalLink className="h-3.5 w-3.5 shrink-0 text-neutral-400" />
                </div>
              </div>
            </div>
          </div>
        </WindowFrame>
      </div>
    );
  };

  return (
    <section
      id="workspace"
      className="relative scroll-mt-20 overflow-x-clip bg-[#101013] py-20 sm:py-24 lg:snap-start lg:py-28"
    >
      {/* Short smooth crossfades blend #0A0A0A <-> #101013 without a harsh seam */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-x-0 top-0 h-14 bg-gradient-to-b from-[#0A0A0A] to-transparent sm:h-16 lg:h-20"
      />
      <div
        aria-hidden
        className="pointer-events-none absolute inset-x-0 top-8 h-56 bg-[radial-gradient(ellipse_65%_100%_at_50%_0%,rgba(255,255,255,0.025),transparent_72%)]"
      />
      <div
        aria-hidden
        className="pointer-events-none absolute inset-x-0 bottom-0 h-14 bg-gradient-to-t from-[#0A0A0A] to-transparent sm:h-16 lg:h-20"
      />
      <div className="relative z-10 mx-auto w-full max-w-[1440px] px-4 sm:px-6 lg:px-10">
        {/* Centered section header (uniform across landing page) */}
        <motion.div
          initial={prefersReducedMotion ? false : { opacity: 0, y: 28, scale: 0.98 }}
          whileInView={{ opacity: 1, y: 0, scale: 1 }}
          viewport={{ once: true, margin: "-80px" }}
          transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
          className="mx-auto mb-12 flex max-w-2xl flex-col items-center text-center sm:mb-14 lg:mb-16"
        >
          <div className="flex items-center justify-center gap-3">
            <span
              aria-hidden
              className="h-px w-8 bg-gradient-to-r from-transparent to-amber-400/70"
            />
            <span className="text-xs font-medium uppercase tracking-[0.16em] text-[#A1A1AA]">
              Product Tour
            </span>
            <span
              aria-hidden
              className="h-px w-8 bg-gradient-to-l from-transparent to-amber-400/70"
            />
          </div>
          <h2 className="text-balance mt-3.5 text-3xl font-semibold leading-[1.1] tracking-[-0.03em] text-[#FAFAFA] sm:text-4xl lg:text-[2.75rem]">
            See how it all{" "}
            <span className="text-[#71717A]">works together.</span>
          </h2>
          <p className="text-pretty mt-3 max-w-lg text-sm leading-relaxed text-[#A1A1AA] sm:text-base">
            Walk through market insights, resumes, voice interviews, cover
            letters, and your roadmap—all in one place.
          </p>
        </motion.div>

        {/* Desktop (lg+): Single pinned overlapping stacked deck */}
        <div ref={trackRef} className="relative hidden lg:block lg:h-[440vh]">
          <div className="sticky top-[92px] grid h-[calc(100svh-116px)] max-h-[660px] grid-cols-12 items-center gap-10 xl:gap-14">
            {/* Quiet Left Navigation Rail */}
            <motion.aside
              initial={prefersReducedMotion ? false : { opacity: 0, x: -20 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true, amount: 0.15 }}
              transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
              className="col-span-3"
            >
              <nav aria-label="Product tour chapters">
                <p className="mb-5 text-[11px] font-medium uppercase tracking-[0.16em] text-[#71717A]">
                  In this workspace
                </p>
                <ul className="divide-y divide-white/[0.08]">
                  {CHAPTERS.map((chapter, idx) => {
                    const isActive = activeIndex === idx;
                    return (
                      <li key={chapter.id} className="relative">
                        <button
                          type="button"
                          onClick={() => jumpToChapter(idx)}
                          aria-current={isActive ? "true" : undefined}
                          className="group flex w-full items-center justify-between gap-3 py-3.5 text-left transition-colors cursor-pointer"
                        >
                          <div className="flex min-w-0 items-center gap-3">
                            <span
                              className={`font-mono text-[11px] tabular-nums transition-colors ${
                                isActive
                                  ? "text-amber-400"
                                  : "text-[#52525B] group-hover:text-[#A1A1AA]"
                              }`}
                            >
                              {chapter.num}
                            </span>
                            <span
                              className={`truncate text-[15px] tracking-[-0.01em] transition-colors ${
                                isActive
                                  ? "font-medium text-[#FAFAFA]"
                                  : "text-[#71717A] group-hover:text-[#D4D4D8]"
                              }`}
                            >
                              {chapter.navLabel}
                            </span>
                          </div>

                          <ArrowUpRight
                            className={`h-3.5 w-3.5 shrink-0 transition-all duration-200 ${
                              isActive
                                ? "translate-x-0 text-[#FAFAFA] opacity-100"
                                : "-translate-x-1 text-[#71717A] opacity-0 group-hover:translate-x-0 group-hover:opacity-60"
                            }`}
                          />
                        </button>

                        <motion.span
                          aria-hidden
                          style={{ scaleX: progressList[idx] }}
                          className={`pointer-events-none absolute inset-x-0 bottom-0 h-[1.5px] origin-left transform-gpu bg-gradient-to-r from-white/70 to-amber-300 transition-opacity duration-300 ${
                            isActive ? "opacity-100" : "opacity-25"
                          }`}
                        />
                      </li>
                    );
                  })}
                </ul>
              </nav>
            </motion.aside>

            {/* Right Overlapping Stacked Deck Stage */}
            <motion.div
              initial={prefersReducedMotion ? false : { opacity: 0, y: 34, scale: 0.97 }}
              whileInView={{ opacity: 1, y: 0, scale: 1 }}
              viewport={{ once: true, amount: 0.1 }}
              transition={{ duration: 0.72, delay: 0.08, ease: [0.22, 1, 0.36, 1] }}
              className="relative col-span-9 h-full overflow-hidden"
            >
              {CHAPTERS.map((chapter, idx) => (
                <StackedDeckCard
                  key={chapter.id}
                  index={idx}
                  deckPos={deckPos}
                  isActive={activeIndex === idx}
                  prefersReducedMotion={prefersReducedMotion}
                >
                  <ChapterCardContent chapter={chapter}>
                    {renderChapterBody(chapter.id)}
                  </ChapterCardContent>
                </StackedDeckCard>
              ))}
            </motion.div>
          </div>
        </div>

        {/* Tablet & Mobile (< lg): crisp vertical stack */}
        <div className="lg:hidden">
          <nav
            aria-label="Product tour chapters"
            className="mb-8 grid grid-cols-2 gap-2 sm:grid-cols-3"
          >
            {CHAPTERS.map((chapter, idx) => {
              const isActive = activeIndex === idx;
              return (
                <button
                  key={chapter.id}
                  type="button"
                  onClick={() => jumpToChapter(idx)}
                  className={`flex items-center gap-2 rounded-md border px-3 py-2 text-left text-xs transition-colors cursor-pointer ${
                    isActive
                      ? "border-white/25 bg-white/[0.08] font-medium text-[#FAFAFA]"
                      : "border-white/[0.08] bg-white/[0.02] text-[#A1A1AA] hover:text-[#FAFAFA]"
                  }`}
                >
                  <span
                    className={`font-mono text-[10px] tabular-nums ${
                      isActive ? "text-amber-400" : "text-[#71717A]"
                    }`}
                  >
                    {chapter.num}
                  </span>
                  <span className="truncate">{chapter.navLabel}</span>
                </button>
              );
            })}
          </nav>

          <div className="space-y-14 sm:space-y-16">
            {CHAPTERS.map((chapter) => (
              <article
                key={chapter.id}
                id={`tour-mobile-${chapter.id}`}
                className="scroll-mt-24 min-h-[520px] sm:min-h-[540px]"
              >
                <ChapterCardContent chapter={chapter}>
                  {renderChapterBody(chapter.id)}
                </ChapterCardContent>
              </article>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
