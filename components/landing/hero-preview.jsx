"use client";

import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  TrendingUp,
  Briefcase,
  Mic,
  MicOff,
  Brain,
  Pencil,
  Sparkles,
  Copy,
  Check,
  Save,
  Volume2,
  PhoneOff,
  User,
  Search,
} from "lucide-react";
import { PREVIEW_TABS } from "./constants";
import MiniGauge from "./mini-gauge";
import RoadmapShowcase from "./preview-tabs/roadmap-showcase";

export default function HeroPreview() {
  const [activeTab, setActiveTab] = useState("insights");
  const [muted, setMuted] = useState(false);
  const [callSeconds, setCallSeconds] = useState(252);
  const [resumeTemplate, setResumeTemplate] = useState("Classic");
  const [letterFilled, setLetterFilled] = useState(false);
  const [letterCopied, setLetterCopied] = useState(false);

  useEffect(() => {
    if (activeTab !== "interview") return;
    const timer = setInterval(() => setCallSeconds((s) => s + 1), 1000);
    return () => clearInterval(timer);
  }, [activeTab]);

  const mins = String(Math.floor(callSeconds / 60)).padStart(2, "0");
  const secs = String(callSeconds % 60).padStart(2, "0");
  const currentTab =
    PREVIEW_TABS.find((t) => t.id === activeTab) || PREVIEW_TABS[0];

  return (
    <motion.div
      data-beam-collider
      initial={{ opacity: 0, y: 40 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.8, delay: 0.15, ease: [0.22, 1, 0.36, 1] }}
      className="mt-16 w-full rounded-[32px] border border-white/[0.12] bg-gradient-to-b from-[#222225] to-[#161618] p-4 shadow-[inset_0_1px_0_rgba(255,255,255,0.12),0_40px_120px_rgba(0,0,0,0.8)] sm:p-5 lg:rounded-[36px] lg:p-6"
    >
      {/* Inner pure-black display lip */}
      <div className="rounded-[22px] bg-black p-2 ring-1 ring-white/[0.06] sm:p-2.5 lg:rounded-[24px]">
        {/* Full-Scale Desktop App Display */}
        <div className="flex min-h-[640px] flex-col overflow-hidden rounded-[16px] bg-[#F7F8FA] text-neutral-900 md:flex-row lg:min-h-[720px]">
          {/* Left Pure-White Sidebar (Desktop) */}
          <aside className="hidden w-64 shrink-0 flex-col border-r border-neutral-200/80 bg-white md:flex lg:w-72">
            <div className="flex h-20 items-center gap-3 border-b border-neutral-200/80 px-6">
              <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-neutral-900 text-xs font-bold text-white">
                S
              </div>
              <span className="text-lg font-bold tracking-tight text-neutral-900">
                SensAI
              </span>
            </div>

            <nav className="flex-1 space-y-1.5 p-4">
              {PREVIEW_TABS.map((tab) => {
                const Icon = tab.icon;
                const isActive = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setActiveTab(tab.id)}
                    className={`flex w-full items-center gap-3 rounded-xl px-3.5 py-2.5 text-left text-[14.5px] transition-colors cursor-pointer ${
                      isActive
                        ? "bg-neutral-100 font-semibold text-neutral-900"
                        : "font-medium text-neutral-600 hover:bg-neutral-50 hover:text-neutral-900"
                    }`}
                  >
                    <Icon
                      className={`h-[18px] w-[18px] ${
                        isActive ? "text-neutral-900" : "text-neutral-500"
                      }`}
                    />
                    <span>{tab.label}</span>
                  </button>
                );
              })}
            </nav>

            <div className="border-t border-neutral-200/80 p-4">
              <div className="flex items-center gap-3 rounded-xl bg-[#F7F8FA] px-3.5 py-3">
                <span className="h-2.5 w-2.5 rounded-full bg-emerald-500" />
                <div className="min-w-0">
                  <p className="truncate text-xs font-semibold text-neutral-900">
                    Workspace Active
                  </p>
                  <p className="truncate text-[11px] text-neutral-500">
                    Weekly insights synced
                  </p>
                </div>
              </div>
            </div>
          </aside>

          {/* Right Main Area: Pure-White Header + #F7F8FA Canvas */}
          <div className="flex min-w-0 flex-1 flex-col">
            {/* Pure-White Top Header */}
            <div className="flex h-20 items-center justify-between gap-4 border-b border-neutral-200/80 bg-white px-6 lg:px-9">
              <div className="flex items-center gap-3">
                <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-neutral-900 text-xs font-bold text-white md:hidden">
                  S
                </div>
                <h3 className="text-xl font-bold tracking-tight text-neutral-900">
                  {currentTab.label}
                </h3>
              </div>

              <div className="flex items-center gap-4">
                <div className="hidden items-center gap-2.5 rounded-xl border border-neutral-200 bg-white px-3.5 py-2 text-sm text-neutral-400 sm:flex sm:w-64">
                  <Search className="h-4 w-4" />
                  <span>Search workspace...</span>
                </div>
                <div className="flex h-9 w-9 items-center justify-center rounded-full border border-neutral-200 bg-[#F7F8FA] text-neutral-600">
                  <User className="h-4 w-4" />
                </div>
              </div>
            </div>

            {/* Mobile Horizontal Tab Switcher */}
            <div className="flex items-center gap-1.5 overflow-x-auto border-b border-neutral-200/80 bg-white px-4 py-2.5 md:hidden">
              {PREVIEW_TABS.map((tab) => {
                const Icon = tab.icon;
                const isActive = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setActiveTab(tab.id)}
                    className={`flex shrink-0 items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                      isActive
                        ? "bg-neutral-900 text-white"
                        : "text-neutral-600 hover:bg-neutral-100"
                    }`}
                  >
                    <Icon className="h-3.5 w-3.5" />
                    <span>{tab.label}</span>
                  </button>
                );
              })}
            </div>

            {/* Soft #F7F8FA Workspace Canvas with Floating Pure-White Cards */}
            <div className="flex-1 bg-[#F7F8FA] p-6 sm:p-8 lg:p-10">
              <AnimatePresence mode="wait">
                {/* 1. INDUSTRY INSIGHTS */}
                {activeTab === "insights" && (
                  <motion.div
                    key="insights"
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -8 }}
                    transition={{ duration: 0.2 }}
                  >
                    <div className="flex flex-wrap items-center justify-between gap-4">
                      <div>
                        <p className="text-lg font-bold text-neutral-900">
                          Market Overview
                        </p>
                        <p className="mt-1 text-sm text-neutral-500">
                          Your Industry / Specialization · Updated Weekly
                        </p>
                      </div>
                      <span className="inline-flex items-center gap-2 rounded-lg bg-neutral-900 px-4 py-2.5 text-sm font-medium text-white">
                        <Pencil className="h-3.5 w-3.5" />
                        <span>Edit Profile</span>
                      </span>
                    </div>

                    <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
                      <div className="rounded-xl border border-neutral-200/80 bg-white p-5 shadow-[0_1px_2px_rgba(0,0,0,0.03)]">
                        <div className="flex items-center justify-between text-xs font-medium text-neutral-500">
                          <span>Market Outlook</span>
                          <TrendingUp className="h-4 w-4 text-emerald-600" />
                        </div>
                        <p className="mt-4 text-2xl font-bold text-neutral-900">Positive</p>
                        <p className="mt-1 text-xs text-neutral-500">
                          Refreshed automatically
                        </p>
                      </div>

                      <div className="rounded-xl border border-neutral-200/80 bg-white p-5 shadow-[0_1px_2px_rgba(0,0,0,0.03)]">
                        <div className="flex items-center justify-between text-xs font-medium text-neutral-500">
                          <span>Industry Growth</span>
                          <TrendingUp className="h-4 w-4 text-neutral-400" />
                        </div>
                        <p className="mt-4 text-2xl font-bold text-neutral-900">24.5%</p>
                        <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-neutral-100">
                          <motion.div
                            initial={{ width: 0 }}
                            animate={{ width: "36%" }}
                            transition={{ duration: 0.7, ease: "easeOut" }}
                            className="h-full rounded-full bg-neutral-900"
                          />
                        </div>
                      </div>

                      <div className="rounded-xl border border-neutral-200/80 bg-white p-5 shadow-[0_1px_2px_rgba(0,0,0,0.03)]">
                        <div className="flex items-center justify-between text-xs font-medium text-neutral-500">
                          <span>Demand Level</span>
                          <Briefcase className="h-4 w-4 text-neutral-400" />
                        </div>
                        <p className="mt-4 text-2xl font-bold text-neutral-900">High</p>
                        <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-neutral-100">
                          <motion.div
                            initial={{ width: 0 }}
                            animate={{ width: "100%" }}
                            transition={{ duration: 0.7, ease: "easeOut" }}
                            className="h-full rounded-full bg-emerald-500"
                          />
                        </div>
                      </div>

                      <div className="rounded-xl border border-neutral-200/80 bg-white p-5 shadow-[0_1px_2px_rgba(0,0,0,0.03)]">
                        <div className="flex items-center justify-between text-xs font-medium text-neutral-500">
                          <span>Top Skills</span>
                          <Brain className="h-4 w-4 text-neutral-400" />
                        </div>
                        <div className="mt-3.5 flex flex-wrap gap-1.5">
                          {["Domain Tools", "Analytics", "Strategy", "Leadership"].map(
                            (skill) => (
                              <span
                                key={skill}
                                className="rounded-md border border-neutral-200 bg-[#F7F8FA] px-2.5 py-1 text-[11px] font-medium text-neutral-700"
                              >
                                {skill}
                              </span>
                            )
                          )}
                        </div>
                      </div>
                    </div>

                    <div className="mt-5 rounded-xl border border-neutral-200/80 bg-white p-6 shadow-[0_1px_2px_rgba(0,0,0,0.03)]">
                      <p className="text-sm font-bold text-neutral-900">
                        Salary Ranges by Role
                      </p>
                      <p className="mt-1 text-xs text-neutral-500">
                        Comparing minimum, median, and maximum compensation across career levels
                      </p>
                      <div className="mt-6 flex h-52 items-end justify-between gap-6 border-b border-l border-dashed border-neutral-200 px-6 pt-3">
                        {[
                          { role: "Entry Level", min: 34, med: 52, max: 70 },
                          { role: "Mid-Level", min: 46, med: 66, max: 86 },
                          { role: "Senior", min: 56, med: 76, max: 94 },
                          { role: "Lead / Staff", min: 64, med: 84, max: 100 },
                        ].map((item, idx) => (
                          <div
                            key={item.role}
                            className="flex h-full flex-1 flex-col items-center justify-end gap-2"
                          >
                            <div className="flex h-full w-full items-end justify-center gap-1.5">
                              <motion.div
                                initial={{ height: 0 }}
                                animate={{ height: `${item.min}%` }}
                                transition={{ duration: 0.6, delay: idx * 0.06 }}
                                className="w-1/4 rounded-t-md bg-neutral-200"
                              />
                              <motion.div
                                initial={{ height: 0 }}
                                animate={{ height: `${item.med}%` }}
                                transition={{ duration: 0.65, delay: idx * 0.06 + 0.05 }}
                                className="w-1/4 rounded-t-md bg-neutral-500"
                              />
                              <motion.div
                                initial={{ height: 0 }}
                                animate={{ height: `${item.max}%` }}
                                transition={{ duration: 0.7, delay: idx * 0.06 + 0.1 }}
                                className="w-1/4 rounded-t-md bg-neutral-900"
                              />
                            </div>
                            <span className="truncate text-xs font-medium text-neutral-500">
                              {item.role}
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>
                  </motion.div>
                )}

                {/* 2. RESUME BUILDER */}
                {activeTab === "resume" && (
                  <motion.div
                    key="resume"
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -8 }}
                    transition={{ duration: 0.2 }}
                    className="space-y-5"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div>
                        <p className="text-lg font-bold text-neutral-900">Active Draft</p>
                        <p className="text-sm text-neutral-500">
                          Switch templates live · export crisp A4 PDF or Markdown
                        </p>
                      </div>
                      <div className="flex items-center gap-2 text-xs">
                        <span className="rounded-lg border border-neutral-200 bg-white px-3 py-2 font-medium text-neutral-700">
                          .md
                        </span>
                        <span className="rounded-lg border border-neutral-200 bg-white px-3 py-2 font-medium text-neutral-700">
                          PDF
                        </span>
                        <span className="rounded-lg bg-neutral-900 px-4 py-2 font-medium text-white">
                          Save
                        </span>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
                      <div className="space-y-4 rounded-xl border border-neutral-200/80 bg-white p-5 shadow-[0_1px_2px_rgba(0,0,0,0.03)]">
                        <div className="flex flex-wrap items-center gap-2 text-xs">
                          {["Classic", "Modern", "Minimal"].map((tpl) => (
                            <button
                              key={tpl}
                              type="button"
                              onClick={() => setResumeTemplate(tpl)}
                              className={`rounded-full border px-3 py-1 transition-colors cursor-pointer ${
                                resumeTemplate === tpl
                                  ? "border-neutral-900 bg-neutral-900 font-medium text-white"
                                  : "border-neutral-200 bg-[#F7F8FA] text-neutral-600 hover:text-neutral-900"
                              }`}
                            >
                              {tpl}
                            </button>
                          ))}
                          <span className="rounded-full border border-neutral-200 bg-[#F7F8FA] px-3 py-1 text-neutral-500">
                            10.5pt
                          </span>
                        </div>
                        <div className="space-y-3 pt-1">
                          <p className="text-sm font-semibold text-neutral-900">
                            Structured Sections
                          </p>
                          <div className="rounded-xl border border-neutral-200/80 bg-[#F7F8FA] p-4">
                            <p className="text-sm font-semibold text-neutral-900">
                              Work Experience
                            </p>
                            <p className="mt-1 text-xs text-neutral-500">
                              Role title · Organization · Impact highlights
                            </p>
                          </div>
                          <div className="rounded-xl border border-neutral-200/80 bg-[#F7F8FA] p-4">
                            <p className="text-sm font-semibold text-neutral-900">
                              Key Projects &amp; Achievements
                            </p>
                            <p className="mt-1 text-xs text-neutral-500">
                              Drag to reorder or toggle visibility anytime
                            </p>
                          </div>
                        </div>
                      </div>

                      <div className="rounded-xl border border-neutral-200/80 bg-white p-7 shadow-sm">
                        <div
                          className={`border-b border-neutral-200 pb-3 ${
                            resumeTemplate === "Classic" ? "text-center" : "text-left"
                          }`}
                        >
                          <p className="text-base font-bold text-neutral-900">
                            Your Full Name
                          </p>
                          <p className="mt-0.5 text-xs text-neutral-500">
                            email@domain.com · portfolio.link · {resumeTemplate} Layout
                          </p>
                        </div>
                        <div className="mt-4 space-y-4">
                          <div>
                            <p className="text-[10px] font-bold uppercase tracking-wider text-neutral-700">
                              Summary
                            </p>
                            <div className="mt-2 space-y-1.5">
                              <div className="h-2 w-full rounded bg-neutral-200" />
                              <div className="h-2 w-5/6 rounded bg-neutral-100" />
                            </div>
                          </div>
                          <div>
                            <p className="text-[10px] font-bold uppercase tracking-wider text-neutral-700">
                              Experience
                            </p>
                            <div className="mt-2 space-y-1.5">
                              <div className="h-2 w-2/3 rounded bg-neutral-300" />
                              <div className="h-2 w-full rounded bg-neutral-100" />
                              <div className="h-2 w-4/5 rounded bg-neutral-100" />
                            </div>
                          </div>
                          <div>
                            <p className="text-[10px] font-bold uppercase tracking-wider text-neutral-700">
                              Skills
                            </p>
                            <div className="mt-2 flex flex-wrap gap-1.5">
                              {[
                                "Core Skill",
                                "Domain Tools",
                                "Analytics",
                                "Strategy",
                                "Execution",
                              ].map((s) => (
                                <span
                                  key={s}
                                  className="rounded bg-neutral-100 px-2 py-1 text-[10px] font-medium text-neutral-700"
                                >
                                  {s}
                                </span>
                              ))}
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  </motion.div>
                )}

                {/* 3. RESUME ANALYZER */}
                {activeTab === "analyzer" && (
                  <motion.div
                    key="analyzer"
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -8 }}
                    transition={{ duration: 0.2 }}
                    className="space-y-5"
                  >
                    <div>
                      <p className="text-lg font-bold text-neutral-900">
                        Target Role Evaluation
                      </p>
                      <p className="text-sm text-neutral-500">
                        ATS compatibility &amp; content breakdown
                      </p>
                    </div>

                    <div className="grid grid-cols-1 gap-5 md:grid-cols-5">
                      <div className="flex flex-col items-center justify-center rounded-xl border border-neutral-200/80 bg-white p-6 shadow-[0_1px_2px_rgba(0,0,0,0.03)] md:col-span-2">
                        <p className="self-start text-sm font-medium text-neutral-500">
                          Overall Score
                        </p>
                        <div className="my-2 w-full max-w-[210px]">
                          <MiniGauge score={88} light />
                        </div>
                        <div className="-mt-2 flex items-baseline gap-1">
                          <span className="text-4xl font-bold text-neutral-900">88</span>
                          <span className="text-sm text-neutral-500">/100</span>
                        </div>
                        <span className="mt-3 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700">
                          Excellent Resume
                        </span>
                      </div>

                      <div className="grid grid-cols-2 gap-4 md:col-span-3">
                        {[
                          { name: "ATS Compatibility", score: 92, label: "Excellent" },
                          { name: "Tone & Style", score: 85, label: "Excellent" },
                          { name: "Content", score: 86, label: "Excellent" },
                          { name: "Structure", score: 90, label: "Excellent" },
                          { name: "Skills Match", score: 82, label: "Good" },
                        ].map((cat) => (
                          <div
                            key={cat.name}
                            className="rounded-xl border border-neutral-200/80 bg-white p-4 shadow-[0_1px_2px_rgba(0,0,0,0.03)]"
                          >
                            <p className="text-xs font-medium text-neutral-500">
                              {cat.name}
                            </p>
                            <div className="mt-3 flex items-center justify-between">
                              <span className="text-2xl font-bold text-neutral-900">
                                {cat.score}
                                <span className="text-xs font-normal text-neutral-500">
                                  /100
                                </span>
                              </span>
                              <span className="rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-0.5 text-[11px] font-medium text-emerald-700">
                                {cat.label}
                              </span>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  </motion.div>
                )}

                {/* 4. INTERVIEW PREP - Live AI Call Screen */}
                {activeTab === "interview" && (
                  <motion.div
                    key="interview"
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -8 }}
                    transition={{ duration: 0.2 }}
                    className="space-y-5"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div className="flex items-center gap-3">
                        <p className="text-lg font-bold text-neutral-900">
                          Live AI Mock Interview
                        </p>
                        <span className="rounded-lg border border-neutral-200 bg-white px-2.5 py-1 text-xs font-medium text-neutral-600">
                          Role-Specific · Adaptive
                        </span>
                      </div>
                      <div className="flex items-center gap-2 text-xs">
                        <span className="flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 font-mono font-medium text-emerald-700">
                          <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-emerald-500" />
                          Live · {mins}:{secs}
                        </span>
                        <span className="rounded-lg border border-neutral-200 bg-white px-2.5 py-1 font-mono text-xs text-neutral-600">
                          Q 3 / 6
                        </span>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                      <div className="relative flex h-64 flex-col items-center justify-center rounded-2xl border border-neutral-200/80 bg-white p-6 shadow-[0_1px_2px_rgba(0,0,0,0.03)]">
                        <span className="absolute top-4 left-4 rounded-lg border border-neutral-200 bg-[#F7F8FA] px-2.5 py-1 text-xs font-medium text-neutral-600">
                          AI Interviewer
                        </span>
                        <span className="absolute top-4 right-4 flex items-center gap-1.5 rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-700">
                          <Volume2 className="h-3.5 w-3.5" /> Speaking
                        </span>

                        <div className="relative flex h-24 w-24 items-center justify-center rounded-full bg-neutral-900 text-white shadow-md">
                          <span className="absolute inset-0 animate-ping rounded-full border-2 border-neutral-900/25" />
                          <Mic className="h-9 w-9" />
                        </div>

                        <div className="mt-5 flex h-6 items-center gap-1.5">
                          {[40, 85, 60, 100, 50, 90, 45, 75, 35].map((h, i) => (
                            <motion.span
                              key={i}
                              style={{ height: `${h}%` }}
                              animate={{ scaleY: [0.35, 1, 0.35] }}
                              transition={{
                                duration: 0.85,
                                repeat: Infinity,
                                delay: i * 0.08,
                                ease: "easeInOut",
                              }}
                              className="w-1.5 origin-center rounded-full bg-neutral-800 will-change-transform"
                            />
                          ))}
                        </div>
                      </div>

                      <div className="relative flex h-64 flex-col items-center justify-center rounded-2xl border border-neutral-200/80 bg-white p-6 shadow-[0_1px_2px_rgba(0,0,0,0.03)]">
                        <span className="absolute top-4 left-4 rounded-lg border border-neutral-200 bg-[#F7F8FA] px-2.5 py-1 text-xs font-medium text-neutral-600">
                          You (Candidate)
                        </span>
                        <div className="flex h-24 w-24 items-center justify-center rounded-full border border-neutral-200 bg-[#F7F8FA] text-neutral-500">
                          <User className="h-9 w-9" />
                        </div>
                        <p className="mt-5 text-sm font-semibold text-neutral-800">
                          {muted ? "Microphone muted" : "Listening…"}
                        </p>
                        <div className="mt-2 flex gap-2 text-xs text-neutral-600">
                          <span className="rounded-md border border-neutral-200 bg-[#F7F8FA] px-2.5 py-0.5">
                            Domain Depth
                          </span>
                          <span className="rounded-md border border-neutral-200 bg-[#F7F8FA] px-2.5 py-0.5">
                            Clarity
                          </span>
                          <span className="rounded-md border border-neutral-200 bg-[#F7F8FA] px-2.5 py-0.5">
                            Structure
                          </span>
                        </div>
                      </div>
                    </div>

                    <div className="flex flex-col items-center justify-between gap-4 rounded-xl border border-neutral-200/80 bg-white px-5 py-4 shadow-[0_1px_2px_rgba(0,0,0,0.03)] sm:flex-row">
                      <p className="text-sm leading-relaxed text-neutral-700">
                        <span className="mr-2 font-semibold text-neutral-900">AI:</span>
                        &ldquo;Walk me through a complex challenge you solved recently, the trade-offs you weighed, and the measurable outcome.&rdquo;
                      </p>
                      <div className="flex shrink-0 items-center gap-2.5">
                        <button
                          type="button"
                          onClick={() => setMuted((m) => !m)}
                          className={`flex h-9 w-9 items-center justify-center rounded-full border transition-colors cursor-pointer ${
                            muted
                              ? "border-amber-300 bg-amber-50 text-amber-700"
                              : "border-neutral-200 bg-[#F7F8FA] text-neutral-800 hover:bg-neutral-100"
                          }`}
                          title={muted ? "Unmute" : "Mute"}
                        >
                          {muted ? (
                            <MicOff className="h-4 w-4" />
                          ) : (
                            <Mic className="h-4 w-4" />
                          )}
                        </button>
                        <span className="flex items-center gap-1.5 rounded-full bg-red-600 px-4 py-2 text-xs font-medium text-white">
                          <PhoneOff className="h-3.5 w-3.5" /> End Call
                        </span>
                      </div>
                    </div>
                  </motion.div>
                )}

                {/* 5. COVER LETTERS */}
                {activeTab === "cover-letter" && (
                  <motion.div
                    key="cover-letter"
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -8 }}
                    transition={{ duration: 0.2 }}
                    className="space-y-5"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div>
                        <p className="text-lg font-bold text-neutral-900">
                          Tailored Draft
                        </p>
                        <p className="text-sm text-neutral-500">
                          Try clicking Fill Available Info or Copy Clean Text
                        </p>
                      </div>
                      <div className="flex flex-wrap gap-2 text-xs">
                        <button
                          type="button"
                          onClick={() => setLetterFilled((v) => !v)}
                          className="flex items-center gap-1.5 rounded-lg border border-neutral-200 bg-white px-3.5 py-2 font-medium text-neutral-800 hover:bg-neutral-50 cursor-pointer"
                        >
                          <Sparkles className="h-3.5 w-3.5" />
                          {letterFilled ? "Reset Placeholders" : "Fill Available Info"}
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            const name = letterFilled ? "Alex Morgan" : "[Your Name]";
                            const email = letterFilled ? "alex.morgan@email.com" : "[Your Email]";
                            const phone = letterFilled ? "+1 (555) 234-5678" : "[Your Phone]";
                            const company = letterFilled ? "Acme Corp" : "[Company Name]";
                            const role = letterFilled ? "Software Engineer" : "[Target Role]";
                            const plainText = `${name}\n${email}\n${phone}\n\nDecember 3, 2026\n\nHiring Manager\n${company}\n\nDear Hiring Manager,\n\nI am writing to apply for the ${role} position at ${company}. My experience building reliable products, collaborating across teams, and translating complex requirements into clear outcomes aligns closely with what your team is looking for.\n\nIn my recent work, I led end-to-end feature delivery from initial design through launch, improving workflow speed while keeping codebases and documentation clean. I enjoy stepping into ambiguous problems and delivering practical results without unnecessary overhead.\n\nThank you for your time and consideration. I would welcome the opportunity to discuss how my background can contribute to ${company}.\n\nSincerely,\n${name}`;
                            navigator.clipboard?.writeText(plainText);
                            setLetterCopied(true);
                            setTimeout(() => setLetterCopied(false), 1800);
                          }}
                          className="flex items-center gap-1.5 rounded-lg border border-neutral-200 bg-white px-3.5 py-2 font-medium text-neutral-800 hover:bg-neutral-50 cursor-pointer"
                        >
                          {letterCopied ? (
                            <>
                              <Check className="h-3.5 w-3.5 text-emerald-600" /> Copied Clean
                            </>
                          ) : (
                            <>
                              <Copy className="h-3.5 w-3.5" /> Copy Clean Text
                            </>
                          )}
                        </button>
                        <span className="flex items-center gap-1.5 rounded-lg bg-neutral-900 px-4 py-2 font-medium text-white">
                          <Save className="h-3.5 w-3.5" /> Save
                        </span>
                      </div>
                    </div>

                    {/* Formal Business Cover Letter Sheet */}
                    <div className="mx-auto max-w-3xl rounded-xl border border-neutral-200/80 bg-white px-8 py-9 text-sm leading-relaxed text-neutral-700 shadow-[0_1px_3px_rgba(0,0,0,0.04)] sm:px-12 sm:py-11">
                      {/* Stacked Sender Header */}
                      <div className="border-b border-neutral-200/80 pb-5">
                        <p className="text-base font-bold tracking-tight text-neutral-900">
                          {letterFilled ? "Alex Morgan" : "[Your Name]"}
                        </p>
                        <p className="mt-1 text-xs text-neutral-600">
                          {letterFilled ? "alex.morgan@email.com" : "[Your Email]"}
                        </p>
                        <p className="mt-0.5 text-xs text-neutral-500">
                          {letterFilled ? "+1 (555) 234-5678" : "[Your Phone]"}
                        </p>
                        <p className="mt-0.5 text-xs text-neutral-500">
                          {letterFilled ? "linkedin.com/in/alexmorgan" : "[Portfolio / LinkedIn URL]"}
                        </p>
                      </div>

                      {/* Date */}
                      <p className="mt-6 text-xs text-neutral-500">
                        {letterFilled ? "December 3, 2026" : "[Date]"}
                      </p>

                      {/* Stacked Recipient Block */}
                      <div className="mt-4 text-xs leading-5 text-neutral-600">
                        <p className="font-medium text-neutral-900">Hiring Manager</p>
                        <p>{letterFilled ? "Acme Corp" : "[Company Name]"}</p>
                      </div>

                      {/* Salutation & Body Paragraphs */}
                      <div className="mt-6 space-y-4 text-[13.5px] leading-relaxed text-neutral-700">
                        <p className="font-medium text-neutral-900">Dear Hiring Manager,</p>

                        <p>
                          I am writing to apply for the{" "}
                          <span className="font-medium text-neutral-900">
                            {letterFilled ? "Software Engineer" : "[Target Role]"}
                          </span>{" "}
                          position at{" "}
                          <span className="font-medium text-neutral-900">
                            {letterFilled ? "Acme Corp" : "[Company Name]"}
                          </span>
                          . My background in delivering reliable solutions, collaborating across
                          teams, and translating complex requirements into clear outcomes aligns
                          closely with the priorities outlined in your job description.
                        </p>

                        <p>
                          In my recent work, I owned end-to-end delivery from scoping through
                          launch-focusing on clean execution, measurable impact, and clear
                          communication with stakeholders. I enjoy stepping into ambiguous
                          problems and building practical systems that scale cleanly.
                        </p>

                        <p>
                          Thank you for your time and consideration. I would welcome the
                          opportunity to discuss how my experience can contribute to your team.
                        </p>
                      </div>

                      {/* Stacked Sign-off */}
                      <div className="mt-7 text-[13.5px]">
                        <p className="text-neutral-700">Sincerely,</p>
                        <p className="mt-3 font-semibold text-neutral-900">
                          {letterFilled ? "Alex Morgan" : "[Your Name]"}
                        </p>
                      </div>
                    </div>
                  </motion.div>
                )}

                {/* 6. CAREER ROADMAP */}
                {activeTab === "roadmap" && <RoadmapShowcase />}
              </AnimatePresence>
            </div>
          </div>
        </div>
      </div>
    </motion.div>
  );
}