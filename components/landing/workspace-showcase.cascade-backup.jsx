"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  motion,
  AnimatePresence,
  animate,
  useInView,
  useReducedMotion,
  useScroll,
  useSpring,
  useMotionValue,
  useTransform,
  useMotionValueEvent,
} from "framer-motion";
import {
  ArrowUpRight,
  ChevronLeft,
  ChevronRight,
  Pause,
  Play,
  Search,
  User,
  Mic,
  MicOff,
  Sparkles,
  Copy,
  Check,
  Save,
  Volume2,
  PhoneOff,
  TrendingUp,
  Briefcase,
  Brain,
} from "lucide-react";
import { PREVIEW_TABS } from "./constants";
import MiniGauge from "./mini-gauge";
import RoadmapShowcase from "./preview-tabs/roadmap-showcase";

const AUTO_CYCLE_MS = 5000;

const TAB_DETAILS = {
  insights: {
    href: "/dashboard",
    route: "Industry Insights",
    shortDesc: "Live salary bands, growth trends & top skills.",
  },
  resume: {
    href: "/resume",
    route: "Resume Builder",
    shortDesc: "Structured drafts, templates & A4 PDF export.",
  },
  analyzer: {
    href: "/resume-analyzer",
    route: "Resume Analyzer",
    shortDesc: "ATS score breakdown & targeted fixes.",
  },
  interview: {
    href: "/interview/voice",
    route: "Interview Prep",
    shortDesc: "Live AI voice rounds with instant feedback.",
  },
  "cover-letter": {
    href: "/ai-cover-letter",
    route: "Cover Letters",
    shortDesc: "Role-tailored drafts with one-click copy.",
  },
  roadmap: {
    href: "/career-roadmap",
    route: "Career Roadmap",
    shortDesc: "Visual skill graphs & progress tracking.",
  },
};

const CASCADE_STOPS = [
  { d: -2, x: -62, y: 210, scale: 0.72, opacity: 0 },
  { d: -1, x: -39, y: 62, scale: 0.85, opacity: 0.9 },
  { d: 0, x: 0, y: 0, scale: 1, opacity: 1 },
  { d: 1, x: 39, y: 114, scale: 0.81, opacity: 0.94 },
  { d: 2, x: 62, y: 210, scale: 0.72, opacity: 0 },
];

/** Wrap signed circular difference into (-count/2, count/2] for seamless looping. */
function wrapSigned(diff, count) {
  let d = ((diff % count) + count) % count;
  if (d > count / 2) d -= count;
  return d;
}

function smoothstep(t) {
  return t * t * (3 - 2 * t);
}

/** Smoothly sample x (%), y (px), scale, and opacity at continuous distance `d`. */
function sampleCascade(d, field) {
  if (d <= CASCADE_STOPS[0].d) return CASCADE_STOPS[0][field];
  const last = CASCADE_STOPS[CASCADE_STOPS.length - 1];
  if (d >= last.d) return last[field];

  for (let i = 0; i < CASCADE_STOPS.length - 1; i++) {
    const a = CASCADE_STOPS[i];
    const b = CASCADE_STOPS[i + 1];
    if (d >= a.d && d <= b.d) {
      const t = smoothstep((d - a.d) / (b.d - a.d));
      return a[field] + (b[field] - a[field]) * t;
    }
  }
  return 0;
}

/** GPU-composited desktop window driven continuously by a single MotionValue `displayPos`. */
function CascadeWindow({ index, count, displayPos, isCenter, isVisible, onSelect, children }) {
  const x = useTransform(displayPos, (pos) => `${sampleCascade(wrapSigned(index - pos, count), "x")}%`);
  const y = useTransform(displayPos, (pos) => sampleCascade(wrapSigned(index - pos, count), "y"));
  const scale = useTransform(displayPos, (pos) => sampleCascade(wrapSigned(index - pos, count), "scale"));
  const opacity = useTransform(displayPos, (pos) => sampleCascade(wrapSigned(index - pos, count), "opacity"));
  const zIndex = useTransform(displayPos, (pos) => {
    const d = Math.abs(wrapSigned(index - pos, count));
    return Math.round(100 - d * 20);
  });

  return (
    <motion.div
      style={{ x, y, scale, opacity, zIndex }}
      onClick={() => {
        if (!isCenter) onSelect();
      }}
      className={`absolute bottom-0 left-0 right-0 mx-auto h-[388px] w-[62%] max-w-[820px] origin-bottom transform-gpu [backface-visibility:hidden] will-change-transform xl:h-[425px] ${
        isCenter
          ? "pointer-events-auto"
          : isVisible
          ? "pointer-events-auto cursor-pointer"
          : "pointer-events-none"
      }`}
    >
      {children}
    </motion.div>
  );
}

/** Shortest circular integer distance in [-count/2, count/2]. */
function getRelativeOffset(index, activeIndex, count) {
  return Math.round(wrapSigned(index - activeIndex, count));
}

/**
 * Inspired by a layered SaaS feature showcase — adapted for desktop/laptop app windows
 * rising out of a crisp horizontal baseline divider above a 6-column bottom tab bar.
 * On desktop (`lg+`), scrolling through the sticky pinned track advances through all
 * six tools smoothly before releasing downward to Contact; auto-play yields automatically
 * while scrolling so the two controls never fight each other.
 */
export default function WorkspaceShowcase() {
  const trackRef = useRef(null);
  const autoPlayRef = useRef(true);
  const activeIndexRef = useRef(0);
  const manualScrollActiveRef = useRef(false);
  const programmaticScrollUntilRef = useRef(0);
  const posAnimRef = useRef(null);
  const pillAnimRef = useRef(null);
  const scrollCatchUpAnimRef = useRef(null);
  const prefersReducedMotion = useReducedMotion();
  const isInView = useInView(trackRef, { amount: 0.15 });

  const displayPos = useMotionValue(0);
  const pillPos = useMotionValue(0);
  const barScaleX = useMotionValue(0);
  const scrollCatchUp = useMotionValue(0);

  const [activeIndex, setActiveIndex] = useState(0);
  const [autoPlay, setAutoPlay] = useState(true);
  const [isHovered, setIsHovered] = useState(false);

  // Interactive demo states inside the laptop windows
  const [muted, setMuted] = useState(false);
  const [callSeconds, setCallSeconds] = useState(252);
  const [resumeTemplate, setResumeTemplate] = useState("Classic");
  const [letterFilled, setLetterFilled] = useState(false);
  const [letterCopied, setLetterCopied] = useState(false);

  const count = PREVIEW_TABS.length;
  const currentTab = PREVIEW_TABS[activeIndex] || PREVIEW_TABS[0];
  const currentDetail = TAB_DETAILS[currentTab.id] || TAB_DETAILS.insights;
  const CurrentIcon = currentTab.icon;
  const shouldAutoAdvance = autoPlay && !isHovered && !prefersReducedMotion && isInView;

  // Continuous GPU progress across the entire card width (1/count -> 1)
  const overallProgress = useTransform(displayPos, (p) => {
    const w = ((p % count) + count) % count;
    const minFill = 1 / count;
    if (w > count - 1) {
      // Smoothly taper back to the first step during circular wrap-around
      return Math.max(minFill, 1 - (w - (count - 1)) * (1 - minFill));
    }
    return Math.min(1, Math.max(minFill, (w + 1) / count));
  });

  // Double-layer clip-path snapped cleanly to activeIndex (never parks halfway between tabs)
  const activePillClip = useTransform(pillPos, (p) => {
    const w = ((p % count) + count) % count;
    const left = (w / count) * 100;
    const right = Math.max(0, 100 - ((w + 1) / count) * 100);
    return `inset(0 ${right.toFixed(3)}% 0 ${left.toFixed(3)}% round 6px)`;
  });

  const wrapPillClip = useTransform(pillPos, (p) => {
    const w = ((p % count) + count) % count;
    if (w <= count - 1) return "inset(0 100% 0 0 round 6px)";
    const overflow = w - (count - 1);
    const right = Math.max(0, 100 - (overflow / count) * 100);
    return `inset(0 ${right.toFixed(3)}% 0 0 round 6px)`;
  });

  useEffect(() => {
    autoPlayRef.current = autoPlay;
  }, [autoPlay]);

  useEffect(() => {
    activeIndexRef.current = activeIndex;
  }, [activeIndex]);

  // Zip the white tab pill crisply from the previous tab to activeIndex
  useEffect(() => {
    pillAnimRef.current?.stop();
    if (prefersReducedMotion) {
      pillPos.set(activeIndex);
      return;
    }
    const current = pillPos.get();
    const delta = wrapSigned(activeIndex - current, count);
    const target = current + delta;
    pillAnimRef.current = animate(pillPos, target, {
      duration: 0.3,
      ease: [0.22, 1, 0.36, 1],
      onComplete: () => {
        pillPos.set(((target % count) + count) % count);
      },
    });
  }, [activeIndex, count, pillPos, prefersReducedMotion]);

  useEffect(() => {
    return () => {
      posAnimRef.current?.stop();
      pillAnimRef.current?.stop();
      scrollCatchUpAnimRef.current?.stop();
    };
  }, []);

  // Let manual wheel/touch immediately cancel programmatic click-scroll protection
  useEffect(() => {
    const releaseGuard = () => {
      programmaticScrollUntilRef.current = 0;
    };
    window.addEventListener("wheel", releaseGuard, { passive: true });
    window.addEventListener("touchmove", releaseGuard, { passive: true });
    return () => {
      window.removeEventListener("wheel", releaseGuard);
      window.removeEventListener("touchmove", releaseGuard);
    };
  }, []);

  const animateDisplayPosTo = useCallback(
    (targetIndex) => {
      posAnimRef.current?.stop();
      scrollCatchUpAnimRef.current?.stop();
      scrollCatchUp.set(0);

      const current = displayPos.get();
      const delta = wrapSigned(targetIndex - current, count);
      const target = current + delta;

      if (prefersReducedMotion) {
        displayPos.set(targetIndex);
        return;
      }

      posAnimRef.current = animate(displayPos, target, {
        duration: 0.78,
        ease: [0.22, 1, 0.36, 1],
        onComplete: () => {
          displayPos.set(((target % count) + count) % count);
        },
      });
    },
    [count, displayPos, prefersReducedMotion, scrollCatchUp]
  );

  const { scrollYProgress } = useScroll({
    target: trackRef,
    offset: ["start start", "end end"],
  });

  // Slightly overdamped spring (zero bounce) eliminates choppy wheel steps and boundary wobble
  const smoothScrollProgress = useSpring(scrollYProgress, {
    stiffness: 140,
    damping: 26,
    mass: 0.5,
  });

  // Drive active laptop positions directly via MotionValues (zero per-frame React re-renders)
  useMotionValueEvent(smoothScrollProgress, "change", (latest) => {
    if (typeof window === "undefined" || window.innerWidth < 1024) return;
    if (Date.now() < programmaticScrollUntilRef.current) return;

    if (latest <= 0.002) {
      if (manualScrollActiveRef.current) {
        manualScrollActiveRef.current = false;
        scrollCatchUpAnimRef.current?.stop();
        scrollCatchUp.set(0);
        displayPos.set(0);
        barScaleX.set(autoPlayRef.current ? 0 : 1);
        if (activeIndexRef.current !== 0) {
          activeIndexRef.current = 0;
          setActiveIndex(0);
        }
      }
      return;
    }

    if (latest >= 0.998) {
      if (manualScrollActiveRef.current) {
        manualScrollActiveRef.current = false;
        scrollCatchUpAnimRef.current?.stop();
        scrollCatchUp.set(0);
        displayPos.set(count - 1);
        barScaleX.set(1);
        if (activeIndexRef.current !== count - 1) {
          activeIndexRef.current = count - 1;
          setActiveIndex(count - 1);
        }
      }
      return;
    }

    const continuousIdx = Math.min(count - 1, Math.max(0, latest * (count - 1)));

    // First frame entering manual scroll: smoothly absorb any gap from prior auto-play position
    if (!manualScrollActiveRef.current) {
      manualScrollActiveRef.current = true;
      posAnimRef.current?.stop();

      if (autoPlayRef.current) {
        autoPlayRef.current = false;
        setAutoPlay(false);
      }

      const gap = wrapSigned(displayPos.get() - continuousIdx, count);
      scrollCatchUpAnimRef.current?.stop();
      if (Math.abs(gap) > 0.08 && !prefersReducedMotion) {
        scrollCatchUp.set(gap);
        scrollCatchUpAnimRef.current = animate(scrollCatchUp, 0, {
          duration: 0.45,
          ease: [0.22, 1, 0.36, 1],
          onUpdate: (v) => {
            const cur = Math.min(
              count - 1,
              Math.max(0, smoothScrollProgress.get() * (count - 1))
            );
            displayPos.set(((cur + v) % count + count) % count);
          },
        });
      } else {
        scrollCatchUp.set(0);
      }
    }

    const catchUp = scrollCatchUp.get();
    displayPos.set((((continuousIdx + catchUp) % count) + count) % count);

    const roundedIdx = Math.round(continuousIdx);
    const segStart = Math.max(0, (roundedIdx - 0.5) / (count - 1));
    const segEnd = Math.min(1, (roundedIdx + 0.5) / (count - 1));
    const segSpan = Math.max(0.0001, segEnd - segStart);
    barScaleX.set(Math.min(1, Math.max(0, (latest - segStart) / segSpan)));

    if (activeIndexRef.current !== roundedIdx) {
      activeIndexRef.current = roundedIdx;
      setActiveIndex(roundedIdx);
    }
  });

  const goToIndex = (nextIdx, { syncScroll = true } = {}) => {
    const wrapped = ((nextIdx % count) + count) % count;
    const indexChanged = wrapped !== activeIndexRef.current;
    manualScrollActiveRef.current = false;
    activeIndexRef.current = wrapped;
    setActiveIndex(wrapped);
    if (indexChanged || !autoPlayRef.current) {
      barScaleX.set(autoPlayRef.current ? 0 : 1);
    }
    animateDisplayPosTo(wrapped);

    if (syncScroll && typeof window !== "undefined" && window.innerWidth >= 1024) {
      const track = trackRef.current;
      if (track) {
        const rect = track.getBoundingClientRect();
        const scrollable = track.offsetHeight - window.innerHeight;
        if (scrollable > 0) {
          const targetProgress = wrapped / (count - 1);
          programmaticScrollUntilRef.current = Date.now() + 1400;
          window.scrollTo({
            top: rect.top + window.scrollY + scrollable * targetProgress,
            behavior: "smooth",
          });
        }
      }
    }
  };

  const toggleAutoPlay = () => {
    setAutoPlay((prev) => {
      const next = !prev;
      autoPlayRef.current = next;
      if (next) {
        manualScrollActiveRef.current = false;
        barScaleX.set(0);
      }
      return next;
    });
  };

  // GPU-driven auto-advance progress bar & single transition trigger (zero per-tick React re-renders)
  useEffect(() => {
    if (!shouldAutoAdvance) return;

    let cancelled = false;
    const currentFill = barScaleX.get();
    if (currentFill >= 0.999) {
      barScaleX.set(0);
    }
    const remainingRatio = Math.max(0.01, 1 - barScaleX.get());

    const controls = animate(barScaleX, 1, {
      duration: (AUTO_CYCLE_MS / 1000) * remainingRatio,
      ease: "linear",
      onComplete: () => {
        if (cancelled) return;
        const nextIdx = (activeIndexRef.current + 1) % count;
        barScaleX.set(0);
        activeIndexRef.current = nextIdx;
        setActiveIndex(nextIdx);
        animateDisplayPosTo(nextIdx);
      },
    });

    return () => {
      cancelled = true;
      controls.stop();
    };
  }, [shouldAutoAdvance, activeIndex, count, barScaleX, animateDisplayPosTo]);

  // Live timer while Interview Prep window is frontmost
  useEffect(() => {
    if (currentTab.id !== "interview") return;
    const timer = setInterval(() => setCallSeconds((s) => s + 1), 1000);
    return () => clearInterval(timer);
  }, [currentTab.id]);

  const mins = String(Math.floor(callSeconds / 60)).padStart(2, "0");
  const secs = String(callSeconds % 60).padStart(2, "0");

  /** Compact desktop-proportioned content for each laptop window. */
  const renderDesktopBody = (tabId) => {
    if (tabId === "insights") {
      return (
        <div className="space-y-4">
          <div className="flex items-center justify-between gap-3">
            <div>
              <p className="text-base font-bold text-neutral-900">Market Overview</p>
              <p className="text-xs text-neutral-500">
                Software Engineering · Refreshed Weekly
              </p>
            </div>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-1 text-[11px] font-medium text-emerald-700">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
              Live Data
            </span>
          </div>

          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            <div className="rounded-xl border border-neutral-200/80 bg-[#F7F8FA] p-3">
              <div className="flex items-center justify-between text-[11px] text-neutral-500">
                <span>Outlook</span>
                <TrendingUp className="h-3.5 w-3.5 text-emerald-600" />
              </div>
              <p className="mt-2 text-lg font-bold text-neutral-900">Positive</p>
            </div>
            <div className="rounded-xl border border-neutral-200/80 bg-[#F7F8FA] p-3">
              <div className="flex items-center justify-between text-[11px] text-neutral-500">
                <span>Growth</span>
                <TrendingUp className="h-3.5 w-3.5 text-neutral-400" />
              </div>
              <p className="mt-2 text-lg font-bold text-neutral-900">24.5%</p>
            </div>
            <div className="rounded-xl border border-neutral-200/80 bg-[#F7F8FA] p-3">
              <div className="flex items-center justify-between text-[11px] text-neutral-500">
                <span>Demand</span>
                <Briefcase className="h-3.5 w-3.5 text-neutral-400" />
              </div>
              <p className="mt-2 text-lg font-bold text-neutral-900">High</p>
            </div>
            <div className="rounded-xl border border-neutral-200/80 bg-[#F7F8FA] p-3">
              <div className="flex items-center justify-between text-[11px] text-neutral-500">
                <span>Top Skills</span>
                <Brain className="h-3.5 w-3.5 text-neutral-400" />
              </div>
              <p className="mt-2 truncate text-sm font-semibold text-neutral-900">
                React · AI · SQL
              </p>
            </div>
          </div>

          <div className="rounded-xl border border-neutral-200/80 bg-white p-4">
            <div className="flex items-center justify-between">
              <p className="text-xs font-bold text-neutral-900">Salary Ranges by Role</p>
              <span className="text-[10px] text-neutral-400">Min · Median · Max</span>
            </div>
            <div className="mt-4 flex h-40 items-end justify-between gap-4 border-b border-l border-dashed border-neutral-200 px-4 pt-2 sm:h-44">
              {[
                { role: "Entry", min: 34, med: 52, max: 70 },
                { role: "Mid-Level", min: 48, med: 66, max: 85 },
                { role: "Senior", min: 58, med: 76, max: 94 },
                { role: "Lead", min: 66, med: 84, max: 100 },
              ].map((item, idx) => (
                <div key={item.role} className="flex h-full min-w-0 flex-1 flex-col items-center justify-end gap-1.5">
                  <div className="flex h-full w-full items-end justify-center gap-1">
                    <motion.div
                      key={`min-${item.role}`}
                      initial={{ height: 0 }}
                      animate={{ height: `${item.min}%` }}
                      transition={{ duration: 0.55, delay: idx * 0.05 }}
                      className="w-1/4 rounded-t bg-neutral-200"
                    />
                    <motion.div
                      key={`med-${item.role}`}
                      initial={{ height: 0 }}
                      animate={{ height: `${item.med}%` }}
                      transition={{ duration: 0.6, delay: idx * 0.05 + 0.05 }}
                      className="w-1/4 rounded-t bg-neutral-500"
                    />
                    <motion.div
                      key={`max-${item.role}`}
                      initial={{ height: 0 }}
                      animate={{ height: `${item.max}%` }}
                      transition={{ duration: 0.65, delay: idx * 0.05 + 0.1 }}
                      className="w-1/4 rounded-t bg-neutral-900"
                    />
                  </div>
                  <span className="text-[10px] font-medium text-neutral-500">{item.role}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      );
    }

    if (tabId === "resume") {
      return (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <p className="text-base font-bold text-neutral-900">Resume Builder</p>
              <p className="text-xs text-neutral-500">Live templates · crisp A4 PDF &amp; Markdown</p>
            </div>
            <div className="flex items-center gap-1.5 text-[11px]">
              {["Classic", "Modern", "Minimal"].map((tpl) => (
                <button
                  key={tpl}
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setResumeTemplate(tpl);
                  }}
                  className={`rounded-full border px-2.5 py-1 transition-colors cursor-pointer ${
                    resumeTemplate === tpl
                      ? "border-neutral-900 bg-neutral-900 font-medium text-white"
                      : "border-neutral-200 bg-white text-neutral-600 hover:text-neutral-900"
                  }`}
                >
                  {tpl}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="space-y-2.5 rounded-xl border border-neutral-200/80 bg-[#F7F8FA] p-3.5">
              <p className="text-xs font-semibold text-neutral-800">Sections</p>
              {["Personal Info & Links", "Work Experience", "Projects & Impact", "Education & Skills"].map(
                (label, idx) => (
                  <div
                    key={label}
                    className="flex items-center justify-between rounded-lg border border-neutral-200/80 bg-white px-3 py-2 text-xs text-neutral-700"
                  >
                    <span className="font-medium">{label}</span>
                    <span className="font-mono text-[10px] text-neutral-400">0{idx + 1}</span>
                  </div>
                )
              )}
            </div>

            <div className="rounded-xl border border-neutral-200/80 bg-white p-5 shadow-sm">
              <div
                className={`border-b border-neutral-200 pb-2.5 ${
                  resumeTemplate === "Classic" ? "text-center" : "text-left"
                }`}
              >
                <p className="text-sm font-bold text-neutral-900">Alex Morgan</p>
                <p className="text-[10px] text-neutral-500">
                  alex@domain.com · portfolio.dev · {resumeTemplate}
                </p>
              </div>
              <div className="mt-3 space-y-2.5">
                <div className="h-2 w-1/3 rounded bg-neutral-400" />
                <div className="h-1.5 w-full rounded bg-neutral-200" />
                <div className="h-1.5 w-5/6 rounded bg-neutral-100" />
                <div className="pt-2 h-2 w-1/4 rounded bg-neutral-400" />
                <div className="h-1.5 w-full rounded bg-neutral-200" />
                <div className="h-1.5 w-4/5 rounded bg-neutral-100" />
                <div className="flex flex-wrap gap-1 pt-2">
                  {["TypeScript", "React", "PostgreSQL", "System Design"].map((skill) => (
                    <span
                      key={skill}
                      className="rounded bg-neutral-100 px-2 py-0.5 text-[9.5px] font-medium text-neutral-700"
                    >
                      {skill}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      );
    }

    if (tabId === "analyzer") {
      return (
        <div className="space-y-4">
          <div className="flex items-center justify-between gap-2">
            <div>
              <p className="text-base font-bold text-neutral-900">Target Role Evaluation</p>
              <p className="text-xs text-neutral-500">ATS compatibility &amp; recruiter scan breakdown</p>
            </div>
            <span className="rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-1 text-[11px] font-semibold text-emerald-700">
              Excellent Resume
            </span>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-12">
            <div className="flex flex-col items-center justify-center rounded-xl border border-neutral-200/80 bg-[#F7F8FA] p-4 sm:col-span-5">
              <div className="w-full max-w-[180px]">
                <MiniGauge score={88} light />
              </div>
              <div className="-mt-2 flex items-baseline gap-1">
                <span className="text-3xl font-bold text-neutral-900">88</span>
                <span className="text-xs text-neutral-500">/100</span>
              </div>
              <p className="mt-1 text-[11px] text-neutral-500">Overall ATS Score</p>
            </div>

            <div className="grid grid-cols-2 gap-2.5 sm:col-span-7">
              {[
                { name: "ATS Match", score: 92 },
                { name: "Tone & Style", score: 85 },
                { name: "Content", score: 86 },
                { name: "Structure", score: 90 },
                { name: "Skills Fit", score: 82 },
                { name: "Impact", score: 88 },
              ].map((cat) => (
                <div
                  key={cat.name}
                  className="rounded-xl border border-neutral-200/80 bg-white p-3"
                >
                  <p className="text-[11px] text-neutral-500">{cat.name}</p>
                  <div className="mt-1.5 flex items-baseline justify-between">
                    <span className="text-lg font-bold text-neutral-900">
                      {cat.score}
                      <span className="text-[10px] font-normal text-neutral-400">/100</span>
                    </span>
                    <span className="text-[10px] font-medium text-emerald-600">Pass</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      );
    }

    if (tabId === "interview") {
      return (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <p className="text-base font-bold text-neutral-900">Live AI Voice Interview</p>
              <p className="text-xs text-neutral-500">Adaptive follow-ups · Real-time scoring</p>
            </div>
            <div className="flex items-center gap-2 text-[11px]">
              <span className="flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-1 font-mono font-medium text-emerald-700">
                <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-emerald-500" />
                Live · {mins}:{secs}
              </span>
              <span className="rounded-lg border border-neutral-200 bg-[#F7F8FA] px-2 py-1 font-mono text-neutral-600">
                Q3 / 6
              </span>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div className="relative flex h-40 flex-col items-center justify-center rounded-xl border border-neutral-200/80 bg-[#F7F8FA] p-4">
              <span className="absolute top-2.5 left-3 text-[10px] font-medium text-neutral-500">
                AI Interviewer
              </span>
              <span className="absolute top-2.5 right-3 flex items-center gap-1 text-[10px] font-semibold text-emerald-600">
                <Volume2 className="h-3 w-3" /> Speaking
              </span>
              <div className="relative flex h-14 w-14 items-center justify-center rounded-full bg-neutral-900 text-white">
                <span className="absolute inset-0 animate-ping rounded-full border border-neutral-900/25" />
                <Mic className="h-6 w-6" />
              </div>
              <div className="mt-3 flex h-4 items-center gap-1">
                {[40, 85, 60, 100, 50, 90, 45, 75].map((h, i) => (
                  <motion.span
                    key={i}
                    style={{ height: `${h}%` }}
                    animate={prefersReducedMotion ? undefined : { scaleY: [0.35, 1, 0.35] }}
                    transition={{
                      duration: 0.85,
                      repeat: Infinity,
                      delay: i * 0.08,
                      ease: "easeInOut",
                    }}
                    className="w-1 origin-center rounded-full bg-neutral-800"
                  />
                ))}
              </div>
            </div>

            <div className="relative flex h-40 flex-col items-center justify-center rounded-xl border border-neutral-200/80 bg-[#F7F8FA] p-4">
              <span className="absolute top-2.5 left-3 text-[10px] font-medium text-neutral-500">
                Candidate
              </span>
              <div className="flex h-14 w-14 items-center justify-center rounded-full border border-neutral-200 bg-white text-neutral-500">
                <User className="h-6 w-6" />
              </div>
              <p className="mt-3 text-xs font-semibold text-neutral-700">
                {muted ? "Microphone muted" : "Listening…"}
              </p>
            </div>
          </div>

          <div className="flex flex-col items-center justify-between gap-2.5 rounded-xl border border-neutral-200/80 bg-white px-4 py-2.5 sm:flex-row">
            <p className="text-center text-xs text-neutral-700 sm:text-left">
              <span className="font-semibold text-neutral-900">AI:</span> &ldquo;Tell me about a
              system bottleneck you solved and the trade-offs you weighed.&rdquo;
            </p>
            <div className="flex shrink-0 items-center gap-2">
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setMuted((m) => !m);
                }}
                className={`flex h-8 w-8 items-center justify-center rounded-full border transition-colors cursor-pointer ${
                  muted
                    ? "border-amber-300 bg-amber-50 text-amber-700"
                    : "border-neutral-200 bg-[#F7F8FA] text-neutral-800"
                }`}
                aria-label={muted ? "Unmute" : "Mute"}
              >
                {muted ? <MicOff className="h-3.5 w-3.5" /> : <Mic className="h-3.5 w-3.5" />}
              </button>
              <span className="flex items-center gap-1 rounded-full bg-red-600 px-3 py-1.5 text-[11px] font-medium text-white">
                <PhoneOff className="h-3 w-3" /> End
              </span>
            </div>
          </div>
        </div>
      );
    }

    if (tabId === "cover-letter") {
      return (
        <div className="space-y-3.5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <p className="text-base font-bold text-neutral-900">Tailored Cover Letter</p>
              <p className="text-xs text-neutral-500">Auto-fill profile details &amp; copy clean text</p>
            </div>
            <div className="flex items-center gap-1.5 text-[11px]">
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setLetterFilled((v) => !v);
                }}
                className="flex items-center gap-1 rounded-lg border border-neutral-200 bg-white px-2.5 py-1.5 font-medium text-neutral-800 hover:bg-neutral-50 cursor-pointer"
              >
                <Sparkles className="h-3 w-3" />
                {letterFilled ? "Reset" : "Fill Info"}
              </button>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  const name = letterFilled ? "Alex Morgan" : "[Your Name]";
                  navigator.clipboard?.writeText(`Dear Hiring Manager,\n\nSincerely,\n${name}`);
                  setLetterCopied(true);
                  setTimeout(() => setLetterCopied(false), 1800);
                }}
                className="flex items-center gap-1 rounded-lg border border-neutral-200 bg-white px-2.5 py-1.5 font-medium text-neutral-800 hover:bg-neutral-50 cursor-pointer"
              >
                {letterCopied ? (
                  <>
                    <Check className="h-3 w-3 text-emerald-600" /> Copied
                  </>
                ) : (
                  <>
                    <Copy className="h-3 w-3" /> Copy
                  </>
                )}
              </button>
              <span className="flex items-center gap-1 rounded-lg bg-neutral-900 px-3 py-1.5 font-medium text-white">
                <Save className="h-3 w-3" /> Save
              </span>
            </div>
          </div>

          <div className="rounded-xl border border-neutral-200/80 bg-white px-5 py-4 text-xs leading-relaxed text-neutral-700 shadow-sm">
            <div className="border-b border-neutral-200/80 pb-2.5">
              <p className="font-bold text-neutral-900">
                {letterFilled ? "Alex Morgan" : "[Your Name]"}
              </p>
              <p className="text-[11px] text-neutral-500">
                {letterFilled
                  ? "alex.morgan@email.com · +1 (555) 234-5678 · linkedin.com/in/alexmorgan"
                  : "[Your Email] · [Your Phone] · [Portfolio / LinkedIn URL]"}
              </p>
            </div>
            <div className="mt-3 space-y-2">
              <p className="font-medium text-neutral-900">Dear Hiring Manager,</p>
              <p>
                I am excited to apply for the{" "}
                <span className="font-semibold text-neutral-900">
                  {letterFilled ? "Software Engineer" : "[Target Role]"}
                </span>{" "}
                position at{" "}
                <span className="font-semibold text-neutral-900">
                  {letterFilled ? "Acme Corp" : "[Company Name]"}
                </span>
                . My experience shipping scalable products and turning complex problems into clear
                outcomes aligns closely with what your team is building.
              </p>
              <p className="text-neutral-500">
                In my recent work, I led end-to-end feature delivery with measurable impact across
                reliability, speed, and team velocity.
              </p>
              <p className="pt-1 font-semibold text-neutral-900">
                Sincerely, {letterFilled ? "Alex Morgan" : "[Your Name]"}
              </p>
            </div>
          </div>
        </div>
      );
    }

    return (
      <div className="origin-top scale-[0.94] sm:scale-100">
        <RoadmapShowcase />
      </div>
    );
  };

  /** Sleek desktop / laptop app window chrome wrapper (no mobile phone frames). */
  const renderLaptopWindow = (tab, { isCenter = true, onClick } = {}) => {
    const meta = TAB_DETAILS[tab.id] || TAB_DETAILS.insights;
    return (
      <div
        onClick={onClick}
        className="flex h-full w-full flex-col overflow-hidden rounded-t-xl border border-b-0 border-neutral-200/90 bg-white shadow-[0_28px_80px_rgba(0,0,0,0.65)]"
      >
        {/* Minimal Laptop Browser / App Top Bar */}
        <div className="flex h-11 shrink-0 items-center justify-between gap-3 border-b border-neutral-200/80 bg-[#F9FAFB] px-4">
          <div className="flex min-w-0 items-center gap-3">
            <div className="flex items-center gap-1.5" aria-hidden>
              <span className="h-2.5 w-2.5 rounded-full bg-neutral-300" />
              <span className="h-2.5 w-2.5 rounded-full bg-neutral-300" />
              <span className="h-2.5 w-2.5 rounded-full bg-neutral-300" />
            </div>
            <span className="h-3.5 w-px bg-neutral-200" />
            <div className="flex min-w-0 items-center gap-1.5">
              <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-md bg-neutral-900 text-[10px] font-bold text-white">
                S
              </span>
              <span className="truncate text-xs font-semibold text-neutral-900">
                SensAI
              </span>
              <span className="hidden text-xs text-neutral-400 sm:inline">/</span>
              <span className="hidden truncate text-xs text-neutral-500 sm:inline">
                {meta.route}
              </span>
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-2">
            <div className="hidden items-center gap-1.5 rounded-md border border-neutral-200 bg-white px-2.5 py-1 text-[10px] text-neutral-400 md:flex md:w-36">
              <Search className="h-3 w-3" />
              <span>Search...</span>
            </div>
            <Link
              href={meta.href}
              onClick={(e) => e.stopPropagation()}
              tabIndex={isCenter ? 0 : -1}
              aria-hidden={!isCenter}
              className={`inline-flex items-center gap-1 rounded-md bg-neutral-900 px-2.5 py-1 text-[11px] font-medium text-white transition-[opacity,background-color] duration-200 hover:bg-neutral-800 ${
                isCenter
                  ? "pointer-events-auto opacity-100"
                  : "pointer-events-none opacity-0"
              }`}
            >
              <span>Open</span>
              <ArrowUpRight className="h-3 w-3" />
            </Link>
          </div>
        </div>

        {/* Desktop App Body */}
        <div
          className={`flex-1 bg-white p-4 text-neutral-900 sm:p-5 ${
            isCenter ? "" : "pointer-events-none select-none"
          }`}
        >
          {renderDesktopBody(tab.id)}
        </div>
      </div>
    );
  };

  return (
    <section
      id="workspace"
      ref={trackRef}
      className="scroll-mt-20 overflow-x-clip border-t border-white/[0.08] py-16 sm:py-20 md:py-24 lg:relative lg:h-[300vh] lg:py-0"
    >
      <div className="mx-auto w-full max-w-[1480px] px-4 sm:px-6 lg:sticky lg:top-0 lg:flex lg:min-h-[100svh] lg:flex-col lg:justify-center lg:px-10 lg:py-8 xl:py-10">
        {/* Centered Dual-Tone Header (uniform alignment, distinct from FeaturesBento's bounding box) */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-80px" }}
          transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
          className="mx-auto mb-8 flex max-w-2xl flex-col items-center text-center sm:mb-10 lg:mb-6"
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
          <h2 className="text-balance mt-3 text-2xl font-semibold leading-[1.12] tracking-[-0.03em] text-[#FAFAFA] sm:text-3xl lg:mt-2.5 lg:text-4xl">
            See every tool{" "}
            <span className="text-[#71717A]">in one live flow.</span>
          </h2>
          <p className="text-pretty mt-2.5 max-w-lg text-sm leading-relaxed text-[#A1A1AA] lg:mt-2">
            Scroll through all six tools inside one pinned view, or let auto-play
            walk through the workspace.
          </p>
        </motion.div>

        {/* Showcase Card (matched to FeaturesBento & ContactSection tokens) */}
        <div
          className="relative overflow-hidden rounded-2xl border border-white/[0.08] bg-[#141416] transition-colors duration-300 hover:border-white/[0.14]"
          onMouseEnter={() => setIsHovered(true)}
          onMouseLeave={() => setIsHovered(false)}
        >
          {/* Minimal Integrated Toolbar (replaces disconnected top-right button & tall header) */}
          <div className="relative z-10 flex items-center justify-between gap-3 border-b border-white/[0.08] px-4 py-2.5 sm:px-6">
            <div className="flex min-w-0 items-center gap-2.5">
              <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-amber-400" />
              <span className="text-xs font-medium uppercase tracking-wider text-[#A1A1AA]">
                Product Tour
              </span>
              <span className="hidden text-white/20 sm:inline">·</span>
              <span className="hidden truncate text-xs text-[#E4E4E7] sm:inline">
                {currentTab.label}
              </span>
            </div>

            <div className="flex shrink-0 items-center gap-2">
              <span className="hidden font-mono text-[11px] tabular-nums text-[#71717A] sm:inline">
                0{activeIndex + 1} / 0{count}
              </span>
              <button
                type="button"
                onClick={toggleAutoPlay}
                aria-label={autoPlay ? "Pause feature cycle" : "Resume feature cycle"}
                className="inline-flex h-8 items-center gap-1.5 rounded-md border border-white/[0.08] bg-white/[0.03] px-2.5 text-[11px] font-medium text-[#D4D4D8] transition-colors hover:border-white/20 hover:bg-white/[0.06] hover:text-white cursor-pointer"
              >
                {autoPlay ? (
                  <>
                    <Pause className="h-3 w-3" />
                    <span className="hidden sm:inline">{isHovered ? "Paused" : "Auto"}</span>
                  </>
                ) : (
                  <>
                    <Play className="h-3 w-3" />
                    <span className="hidden sm:inline">Play</span>
                  </>
                )}
              </button>
              <button
                type="button"
                onClick={() => goToIndex(activeIndex - 1)}
                aria-label="Previous tool"
                className="flex h-8 w-8 items-center justify-center rounded-md border border-white/[0.08] bg-white/[0.03] text-[#D4D4D8] transition-colors hover:border-white/20 hover:bg-white/[0.06] hover:text-white cursor-pointer"
              >
                <ChevronLeft className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onClick={() => goToIndex(activeIndex + 1)}
                aria-label="Next tool"
                className="flex h-8 w-8 items-center justify-center rounded-md border border-white/[0.08] bg-white/[0.03] text-[#D4D4D8] transition-colors hover:border-white/20 hover:bg-white/[0.06] hover:text-white cursor-pointer"
              >
                <ChevronRight className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>

          {/* Subtle ambient glow matching hero beams */}
          <div
            aria-hidden
            className="pointer-events-none absolute top-14 left-1/2 h-[360px] w-[760px] -translate-x-1/2 rounded-full blur-[120px]"
            style={{
              background:
                "radial-gradient(ellipse, rgba(255,255,255,0.06) 0%, rgba(251,191,36,0.03) 45%, transparent 75%)",
            }}
          />

          {/* ── Desktop Continuous Scroll-Interpolated 3-Laptop-Window Cascade (lg+) ── */}
          <div className="relative z-10 hidden h-[405px] w-full overflow-hidden pt-4 lg:block xl:h-[445px]">
            {PREVIEW_TABS.map((tab, idx) => {
              const rel = getRelativeOffset(idx, activeIndex, count);
              const isCenter = rel === 0;
              const isVisible = Math.abs(rel) <= 1;

              return (
                <CascadeWindow
                  key={tab.id}
                  index={idx}
                  count={count}
                  displayPos={displayPos}
                  isCenter={isCenter}
                  isVisible={isVisible}
                  onSelect={() => goToIndex(idx)}
                >
                  {renderLaptopWindow(tab, { isCenter })}
                </CascadeWindow>
              );
            })}
          </div>

          {/* ── Tablet & Narrow Viewports: Landscape Laptop Window (< lg) ── */}
          <div className="relative z-10 overflow-hidden px-4 pt-6 sm:px-8 lg:hidden">
            <AnimatePresence mode="wait">
              <motion.div
                key={currentTab.id}
                initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: 16, scale: 0.985 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: -12, scale: 0.985 }}
                transition={{ duration: 0.52, ease: [0.22, 1, 0.36, 1] }}
                className="mx-auto w-full max-w-3xl"
              >
                {renderLaptopWindow(currentTab, { isCenter: true })}
              </motion.div>
            </AnimatePresence>
          </div>

          {/* ── Prominent Spotlight Readout + Continuous Sliding Pill Rail ── */}
          <div className="relative z-40 border-t border-white/[0.08] bg-[#141416]">
            {/* Full-width continuous scroll beam pinned to the top seam */}
            <div aria-hidden className="h-[2px] w-full bg-white/[0.06]">
              <motion.div
                className="h-full w-full origin-left transform-gpu bg-gradient-to-r from-white/70 via-white to-amber-300"
                style={{ scaleX: overallProgress }}
              />
            </div>

            {/* Active Feature Spotlight (big, readable, rolls smoothly on change) */}
            <div className="relative flex flex-col gap-3 px-4 py-3.5 sm:flex-row sm:items-center sm:justify-between sm:px-6 sm:py-4">
              <div className="min-w-0 flex-1 overflow-hidden">
                <AnimatePresence mode="wait" initial={false}>
                  <motion.div
                    key={currentTab.id}
                    initial={prefersReducedMotion ? false : { opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={prefersReducedMotion ? undefined : { opacity: 0, y: -10 }}
                    transition={{ duration: prefersReducedMotion ? 0 : 0.22, ease: [0.22, 1, 0.36, 1] }}
                    className="flex items-start gap-3.5 sm:items-center"
                  >
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-md bg-[#FAFAFA] text-neutral-950 shadow-sm">
                      <CurrentIcon className="h-4 w-4" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-x-2.5 gap-y-0.5">
                        <span className="font-mono text-[11px] font-semibold tabular-nums text-amber-400">
                          0{activeIndex + 1}
                        </span>
                        <span className="text-sm font-semibold tracking-[-0.01em] text-[#FAFAFA] sm:text-base">
                          {currentTab.label}
                        </span>
                        <span className="hidden font-mono text-[11px] tabular-nums text-[#71717A] sm:inline">
                          / 0{count}
                        </span>
                      </div>
                      <p className="mt-0.5 text-xs leading-relaxed text-[#A1A1AA] sm:truncate sm:text-sm">
                        {currentTab.description}
                      </p>
                    </div>
                  </motion.div>
                </AnimatePresence>
              </div>

              <div className="flex shrink-0 items-center gap-3">
                <div className="hidden h-1 w-16 overflow-hidden rounded-full bg-white/[0.08] md:block">
                  <motion.div
                    className="h-full w-full origin-left transform-gpu bg-[#FAFAFA]"
                    style={{ scaleX: barScaleX }}
                  />
                </div>
                <Link
                  href={currentDetail.href}
                  className="inline-flex h-9 shrink-0 items-center justify-center gap-1.5 rounded-md bg-[#FAFAFA] px-3.5 text-xs font-semibold text-neutral-950 transition-colors hover:bg-neutral-200"
                >
                  <span>Open tool</span>
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            </div>

            {/* Interactive 6-Tab Rail — Desktop snaps the white pill cleanly onto the active tab */}
            <div className="border-t border-white/[0.06] bg-white/[0.015] p-2">
              {/* Desktop (lg+): single row with pixel-exact gliding white pill */}
              <div className="relative hidden lg:block">
                <div className="grid grid-cols-6">
                  {PREVIEW_TABS.map((tab, idx) => {
                    const TabIcon = tab.icon;
                    const isActive = idx === activeIndex;
                    return (
                      <button
                        key={tab.id}
                        type="button"
                        onClick={() => goToIndex(idx)}
                        aria-current={isActive ? "true" : undefined}
                        className="group flex h-10 items-center justify-center gap-2 rounded-md px-3 text-xs font-medium text-[#A1A1AA] transition-colors hover:text-[#FAFAFA] cursor-pointer"
                      >
                        <span className="font-mono text-[10px] tabular-nums text-[#71717A] transition-colors group-hover:text-[#A1A1AA]">
                          0{idx + 1}
                        </span>
                        <TabIcon className="h-3.5 w-3.5 shrink-0" />
                        <span className="truncate">{tab.label}</span>
                      </button>
                    );
                  })}
                </div>

                {/* High-contrast white overlay clipped continuously to displayPos */}
                <motion.div
                  aria-hidden
                  style={{ clipPath: activePillClip }}
                  className="pointer-events-none absolute inset-0 grid grid-cols-6 bg-[#FAFAFA] text-neutral-950 shadow-sm will-change-[clip-path]"
                >
                  {PREVIEW_TABS.map((tab, idx) => {
                    const TabIcon = tab.icon;
                    return (
                      <div
                        key={tab.id}
                        className="flex h-10 items-center justify-center gap-2 px-3 text-xs font-semibold"
                      >
                        <span className="font-mono text-[10px] tabular-nums text-neutral-500">
                          0{idx + 1}
                        </span>
                        <TabIcon className="h-3.5 w-3.5 shrink-0" />
                        <span className="truncate">{tab.label}</span>
                      </div>
                    );
                  })}
                </motion.div>

                {/* Seamless left-edge wrap slice when auto-play cycles from 06 -> 01 */}
                <motion.div
                  aria-hidden
                  style={{ clipPath: wrapPillClip }}
                  className="pointer-events-none absolute inset-0 grid grid-cols-6 bg-[#FAFAFA] text-neutral-950 will-change-[clip-path]"
                >
                  {PREVIEW_TABS.map((tab, idx) => {
                    const TabIcon = tab.icon;
                    return (
                      <div
                        key={tab.id}
                        className="flex h-10 items-center justify-center gap-2 px-3 text-xs font-semibold"
                      >
                        <span className="font-mono text-[10px] tabular-nums text-neutral-500">
                          0{idx + 1}
                        </span>
                        <TabIcon className="h-3.5 w-3.5 shrink-0" />
                        <span className="truncate">{tab.label}</span>
                      </div>
                    );
                  })}
                </motion.div>
              </div>

              {/* Tablet & Narrow Viewports (< lg): clean wrapped grid with crisp white active pill */}
              <div className="grid grid-cols-2 gap-1.5 sm:grid-cols-3 lg:hidden">
                {PREVIEW_TABS.map((tab, idx) => {
                  const TabIcon = tab.icon;
                  const isActive = idx === activeIndex;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => goToIndex(idx)}
                      aria-current={isActive ? "true" : undefined}
                      className={`relative flex h-10 items-center justify-center gap-2 rounded-md px-3 text-xs transition-colors cursor-pointer ${
                        isActive
                          ? "bg-[#FAFAFA] font-semibold text-neutral-950 shadow-sm"
                          : "font-medium text-[#A1A1AA] hover:bg-white/[0.04] hover:text-[#FAFAFA]"
                      }`}
                    >
                      <span
                        className={`font-mono text-[10px] tabular-nums ${
                          isActive ? "text-neutral-500" : "text-[#71717A]"
                        }`}
                      >
                        0{idx + 1}
                      </span>
                      <TabIcon className="h-3.5 w-3.5 shrink-0" />
                      <span className="truncate">{tab.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
