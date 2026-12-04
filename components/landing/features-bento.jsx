"use client";

import { motion } from "framer-motion";
import {
  Mic,
  FileText,
  CheckCircle2,
  Circle,
  Sparkles,
  Target,
  Edit3,
  Copy,
  Volume2,
} from "lucide-react";
import { CARD_MOTION } from "./constants";
import IndustryGlobe from "./industry-globe";

export default function FeaturesBento() {
  return (
    <section id="features" className="py-24 lg:py-28">
      <div className="mx-auto max-w-[1480px] px-4 sm:px-6 lg:px-10">
        {/* Animated Figma-style Bounding Box Header */}
        <motion.div
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-80px" }}
          className="mb-12 flex flex-col items-center text-center"
        >
          <motion.div
            whileHover="hover"
            className="group relative inline-block bg-white/[0.02] px-7 py-3 transition-colors duration-300 hover:bg-white/[0.04] cursor-default"
          >
            <motion.span
              aria-hidden
              variants={{
                hidden: { scaleX: 0 },
                visible: {
                  scaleX: 1,
                  transition: { duration: 0.55, ease: [0.22, 1, 0.36, 1] },
                },
              }}
              style={{ transformOrigin: "left" }}
              className="pointer-events-none absolute inset-x-0 top-0 h-px bg-white/20"
            />
            <motion.span
              aria-hidden
              variants={{
                hidden: { scaleX: 0 },
                visible: {
                  scaleX: 1,
                  transition: { duration: 0.55, delay: 0.08, ease: [0.22, 1, 0.36, 1] },
                },
              }}
              style={{ transformOrigin: "right" }}
              className="pointer-events-none absolute inset-x-0 bottom-0 h-px bg-white/20"
            />
            <motion.span
              aria-hidden
              variants={{
                hidden: { scaleY: 0 },
                visible: {
                  scaleY: 1,
                  transition: { duration: 0.45, delay: 0.14, ease: [0.22, 1, 0.36, 1] },
                },
              }}
              style={{ transformOrigin: "top" }}
              className="pointer-events-none absolute inset-y-0 left-0 w-px bg-white/20"
            />
            <motion.span
              aria-hidden
              variants={{
                hidden: { scaleY: 0 },
                visible: {
                  scaleY: 1,
                  transition: { duration: 0.45, delay: 0.14, ease: [0.22, 1, 0.36, 1] },
                },
              }}
              style={{ transformOrigin: "bottom" }}
              className="pointer-events-none absolute inset-y-0 right-0 w-px bg-white/20"
            />

            <span
              aria-hidden
              className="pointer-events-none absolute inset-x-0 top-0 h-px overflow-hidden"
            >
              <motion.span
                animate={{ x: ["-100%", "300%"] }}
                transition={{
                  duration: 3.6,
                  repeat: Infinity,
                  repeatDelay: 2.2,
                  ease: "easeInOut",
                }}
                className="block h-full w-1/3 bg-gradient-to-r from-transparent via-white/80 to-transparent"
              />
            </span>
            <span
              aria-hidden
              className="pointer-events-none absolute inset-x-0 bottom-0 h-px overflow-hidden"
            >
              <motion.span
                animate={{ x: ["300%", "-100%"] }}
                transition={{
                  duration: 3.6,
                  repeat: Infinity,
                  repeatDelay: 2.2,
                  ease: "easeInOut",
                }}
                className="block h-full w-1/3 bg-gradient-to-r from-transparent via-white/80 to-transparent"
              />
            </span>

            {[
              { pos: "-top-1 -left-1", hx: -2, hy: -2, delay: 0.22 },
              { pos: "-top-1 -right-1", hx: 2, hy: -2, delay: 0.27 },
              { pos: "-bottom-1 -left-1", hx: -2, hy: 2, delay: 0.32 },
              { pos: "-bottom-1 -right-1", hx: 2, hy: 2, delay: 0.37 },
            ].map((c, idx) => (
              <motion.span
                key={idx}
                aria-hidden
                variants={{
                  hidden: { scale: 0, opacity: 0 },
                  visible: {
                    scale: 1,
                    opacity: 1,
                    x: 0,
                    y: 0,
                    transition: { type: "spring", stiffness: 420, damping: 22, delay: c.delay },
                  },
                  hover: {
                    x: c.hx,
                    y: c.hy,
                    scale: 1.15,
                    backgroundColor: "#ffffff",
                    transition: { type: "spring", stiffness: 400, damping: 20 },
                  },
                }}
                className={`pointer-events-none absolute h-2 w-2 bg-white/70 ${c.pos}`}
              />
            ))}

            <h2 className="relative flex flex-wrap justify-center gap-x-[0.28em] text-3xl font-semibold tracking-[-0.03em] text-[#FAFAFA] sm:text-4xl">
              {["Career", "prep", "made", "structured"].map((word, i) => (
                <motion.span
                  key={word}
                  variants={{
                    hidden: { opacity: 0, y: 12, filter: "blur(4px)" },
                    visible: {
                      opacity: 1,
                      y: 0,
                      filter: "blur(0px)",
                      transition: {
                        duration: 0.45,
                        delay: 0.12 + i * 0.07,
                        ease: [0.22, 1, 0.36, 1],
                      },
                    },
                  }}
                >
                  {word}
                </motion.span>
              ))}
            </h2>
          </motion.div>

          <motion.p
            variants={{
              hidden: { opacity: 0, y: 8 },
              visible: {
                opacity: 1,
                y: 0,
                transition: { duration: 0.45, delay: 0.42, ease: [0.22, 1, 0.36, 1] },
              },
            }}
            className="mt-4 max-w-md text-sm text-[#A1A1AA]"
          >
            Prepare with clarity, leave guesswork behind.
          </motion.p>
        </motion.div>

        {/* 2x2 Asymmetric Bento Grid */}
        <div id="workflow" className="grid grid-cols-1 gap-4 lg:grid-cols-12">
          {/* ── CARD 1 (7 cols): Tactile 3-Tile Pipeline (Visual TOP, Text BOTTOM) ── */}
          <motion.div
            {...CARD_MOTION}
            className="group relative flex flex-col justify-between overflow-hidden rounded-2xl border border-white/[0.08] bg-[#141416] p-6 transition-colors duration-300 hover:border-white/[0.16] lg:col-span-7"
          >
            <div className="relative flex flex-1 items-center justify-center py-3">
              <svg
                aria-hidden
                viewBox="0 0 600 240"
                className="pointer-events-none absolute -inset-y-6 inset-x-0 h-[calc(100%+48px)] w-full"
              >
                <defs>
                  <linearGradient id="beamAmber" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#f59e0b" stopOpacity="0" />
                    <stop offset="50%" stopColor="#fbbf24" stopOpacity="1" />
                    <stop offset="100%" stopColor="#fde68a" stopOpacity="0" />
                  </linearGradient>
                  <linearGradient id="beamIce" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#60a5fa" stopOpacity="0" />
                    <stop offset="55%" stopColor="#93c5fd" stopOpacity="0.95" />
                    <stop offset="100%" stopColor="#ffffff" stopOpacity="0" />
                  </linearGradient>
                </defs>

                <path
                  d="M 300 0 L 300 58"
                  fill="none"
                  stroke="rgba(255,255,255,0.09)"
                  strokeWidth="1.25"
                />
                <path
                  d="M 300 182 L 300 202 Q 300 214 312 214 L 352 214 Q 364 214 364 226 L 364 240"
                  fill="none"
                  stroke="rgba(255,255,255,0.09)"
                  strokeWidth="1.25"
                />
                <path
                  d="M 192 120 L 228 120 M 372 120 L 408 120"
                  fill="none"
                  stroke="rgba(255,255,255,0.12)"
                  strokeWidth="1.25"
                  strokeDasharray="3 4"
                />

                <path
                  d="M 300 0 L 300 58"
                  fill="none"
                  stroke="url(#beamAmber)"
                  strokeWidth="1.75"
                  strokeDasharray="24 90"
                >
                  <animate
                    attributeName="stroke-dashoffset"
                    from="114"
                    to="0"
                    dur="2.4s"
                    repeatCount="indefinite"
                  />
                </path>

                <path
                  d="M 300 182 L 300 202 Q 300 214 312 214 L 352 214 Q 364 214 364 226 L 364 240"
                  fill="none"
                  stroke="url(#beamIce)"
                  strokeWidth="1.75"
                  strokeDasharray="28 140"
                >
                  <animate
                    attributeName="stroke-dashoffset"
                    from="168"
                    to="0"
                    dur="3s"
                    repeatCount="indefinite"
                  />
                </path>
              </svg>

              <div className="relative z-10 grid w-full max-w-[540px] grid-cols-1 gap-3.5 sm:grid-cols-3">
                <div className="flex h-36 flex-col justify-between rounded-xl border border-white/[0.11] bg-gradient-to-b from-[#252529] to-[#1B1B1F] p-4 shadow-[inset_0_1px_0_rgba(255,255,255,0.12),0_16px_32px_rgba(0,0,0,0.45)] transition-transform duration-300 group-hover:-translate-y-0.5">
                  <div className="flex items-center gap-1.5">
                    <span className="h-2 w-2 rounded-full bg-white/20" />
                    <span className="h-2 w-2 rounded-full bg-white/20" />
                    <span className="h-2 w-2 rounded-full bg-white/20" />
                  </div>
                  <div className="space-y-1 font-mono text-[10.5px] leading-relaxed">
                    <p className="text-[#E4E4E7]">resume.pdf</p>
                    <p className="text-[#8E8E93]">role: &quot;SWE Intern&quot;</p>
                    <p className="text-amber-400">ats_score: 92</p>
                  </div>
                </div>

                <div className="flex h-36 flex-col items-center justify-center gap-2.5 rounded-xl border border-white/[0.15] bg-gradient-to-b from-[#2A2A30] to-[#1C1C20] p-4 shadow-[inset_0_1px_0_rgba(255,255,255,0.16),0_18px_36px_rgba(0,0,0,0.5)] transition-transform duration-300 group-hover:-translate-y-1">
                  <div className="relative flex h-12 w-12 items-center justify-center rounded-xl bg-white text-lg font-bold text-[#0A0A0A] shadow-[0_0_24px_rgba(255,255,255,0.18)]">
                    S
                  </div>
                  <span className="text-[11px] font-medium text-[#D4D4D8]">
                    SensAI Core
                  </span>
                </div>

                <div className="flex h-36 flex-col items-center justify-center gap-2 rounded-xl border border-white/[0.11] bg-gradient-to-b from-[#252529] to-[#1B1B1F] p-4 text-center shadow-[inset_0_1px_0_rgba(255,255,255,0.12),0_16px_32px_rgba(0,0,0,0.45)] transition-transform duration-300 group-hover:-translate-y-0.5">
                  <div className="flex h-9 w-9 items-center justify-center rounded-full border border-emerald-400/30 bg-emerald-500/15 text-emerald-400">
                    <CheckCircle2 className="h-5 w-5" />
                  </div>
                  <div>
                    <p className="text-xs font-semibold text-white">Interview ready</p>
                    <p className="mt-0.5 text-[10px] text-[#8E8E93]">
                      Voice · Roadmap · Letter
                    </p>
                  </div>
                </div>
              </div>
            </div>

            <div className="mt-3">
              <h3 className="text-base font-semibold tracking-tight text-[#FAFAFA]">
                One workflow from prep to offer
              </h3>
              <p className="mt-1 max-w-md text-sm leading-relaxed text-[#8E8E93]">
                Upload your resume, score it against any role, and jump straight into adaptive voice interviews and study roadmaps.
              </p>
            </div>
          </motion.div>

          {/* ── CARD 2 (5 cols): Edge-Bleeding White ATS & Resume Window ── */}
          <motion.div
            {...CARD_MOTION}
            className="group relative flex flex-col justify-between overflow-hidden rounded-2xl border border-white/[0.08] bg-[#141416] p-6 pb-0 transition-colors duration-300 hover:border-white/[0.16] lg:col-span-5"
          >
            <div>
              <h3 className="text-base font-semibold tracking-tight text-[#FAFAFA]">
                ATS resume &amp; instant analysis
              </h3>
              <p className="mt-1 text-sm leading-relaxed text-[#8E8E93]">
                Build structured resumes, parse PDFs, and inspect section-by-section compatibility in seconds.
              </p>
            </div>

            <div className="mt-5 -mr-6 rounded-tl-2xl border-t border-l border-white/[0.12] bg-neutral-200/80 pt-2 pl-2 shadow-[-10px_-10px_28px_rgba(0,0,0,0.25)]">
              <div className="rounded-tl-xl border-t border-l border-neutral-200 bg-white p-3.5 pb-4 text-neutral-900">
                <div className="flex items-center justify-between border-b border-neutral-200/80 pb-2.5 pr-4">
                  <div className="flex items-center gap-2">
                    <span className="flex h-5 w-5 items-center justify-center rounded bg-neutral-900 text-[10px] font-bold text-white">
                      S
                    </span>
                    <span className="text-xs font-semibold text-neutral-900">
                      Resume Analyzer
                    </span>
                  </div>
                  <span className="rounded-full border border-emerald-200 bg-emerald-50 px-2 py-0.5 font-mono text-[10px] font-semibold text-emerald-700">
                    92 / 100
                  </span>
                </div>

                <div className="mt-3 grid grid-cols-12 gap-2 pr-2">
                  <div className="col-span-7 rounded-lg border border-neutral-200/80 bg-[#F7F8FA] p-2.5">
                    <div className="flex items-center justify-between text-[10px] text-neutral-500">
                      <span>ATS Match</span>
                      <span className="font-mono font-semibold text-emerald-600">+28%</span>
                    </div>
                    <p className="mt-0.5 font-mono text-base font-bold text-neutral-900">92%</p>
                    <svg viewBox="0 0 140 38" className="mt-1.5 h-8 w-full overflow-visible">
                      <defs>
                        <linearGradient id="atsArea" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="0%" stopColor="#10b981" stopOpacity="0.22" />
                          <stop offset="100%" stopColor="#10b981" stopOpacity="0" />
                        </linearGradient>
                      </defs>
                      <path
                        d="M 0 32 C 22 30, 34 23, 52 21 C 72 19, 84 11, 104 10 C 120 9, 130 5, 140 3 L 140 38 L 0 38 Z"
                        fill="url(#atsArea)"
                      />
                      <path
                        d="M 0 32 C 22 30, 34 23, 52 21 C 72 19, 84 11, 104 10 C 120 9, 130 5, 140 3"
                        fill="none"
                        stroke="#059669"
                        strokeWidth="1.75"
                        strokeLinecap="round"
                      />
                      <circle cx="140" cy="3" r="2.6" fill="#059669" />
                    </svg>
                  </div>

                  <div className="col-span-5 flex flex-col justify-between rounded-lg border border-neutral-200/80 bg-[#F7F8FA] p-2.5">
                    <span className="text-[10px] text-neutral-500">Breakdown</span>
                    <div className="my-1 flex items-center justify-center">
                      <svg viewBox="0 0 48 48" className="h-12 w-12 -rotate-90">
                        <circle
                          cx="24"
                          cy="24"
                          r="18"
                          fill="none"
                          stroke="rgba(15,23,42,0.1)"
                          strokeWidth="5"
                        />
                        <circle
                          cx="24"
                          cy="24"
                          r="18"
                          fill="none"
                          stroke="#d97706"
                          strokeWidth="5"
                          strokeLinecap="round"
                          strokeDasharray="104 114"
                        />
                      </svg>
                    </div>
                    <p className="text-center font-mono text-[10px] font-medium text-neutral-700">
                      4 / 4 checks
                    </p>
                  </div>

                  <div className="col-span-12 space-y-1.5">
                    <div className="flex items-center justify-between rounded-lg border border-neutral-200/80 bg-[#F7F8FA] px-2.5 py-1.5 text-[10.5px]">
                      <span className="flex items-center gap-1.5 text-neutral-800">
                        <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />
                        Clean single-column ATS parsing
                      </span>
                      <span className="font-mono text-[10px] text-neutral-500">Pass</span>
                    </div>
                    <div className="flex items-center justify-between rounded-lg border border-neutral-200/80 bg-[#F7F8FA] px-2.5 py-1.5 text-[10.5px]">
                      <span className="flex items-center gap-1.5 text-neutral-800">
                        <Sparkles className="h-3.5 w-3.5 text-amber-500" />
                        Add 2 target role keywords
                      </span>
                      <span className="font-mono text-[10px] font-medium text-amber-700">Fix</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </motion.div>

          {/* ── CARD 3 (5 cols): Interactive 3D Continent & Market Hub Globe ── */}
          <motion.div
            {...CARD_MOTION}
            className="group relative flex flex-col justify-between overflow-hidden rounded-2xl border border-white/[0.08] bg-[#141416] p-6 pb-0 transition-colors duration-300 hover:border-white/[0.16] lg:col-span-5"
          >
            <div>
              <h3 className="text-base font-semibold tracking-tight text-[#FAFAFA]">
                Live insights across 50+ industries
              </h3>
              <p className="mt-1 text-sm leading-relaxed text-[#8E8E93]">
                Weekly refreshed hiring demand, compensation bands, and emerging skills tailored to your field.
              </p>
            </div>

            <div className="-mx-6 mt-1">
              <IndustryGlobe />
            </div>
          </motion.div>

          {/* ── CARD 4 (7 cols): Wide Edge-Bleeding White Workspace (Roadmap + Voice + Letter) ── */}
          <motion.div
            id="roadmap"
            {...CARD_MOTION}
            className="group relative flex flex-col justify-between overflow-hidden rounded-2xl border border-white/[0.08] bg-[#141416] p-6 pb-0 transition-colors duration-300 hover:border-white/[0.16] lg:col-span-7"
          >
            <div>
              <h3 className="text-base font-semibold tracking-tight text-[#FAFAFA]">
                Roadmaps, voice rounds &amp; cover letters
              </h3>
              <p className="mt-1 max-w-lg text-sm leading-relaxed text-[#8E8E93]">
                Follow phase-by-phase skill graphs, practice live AI voice interviews, and auto-fill job-specific cover letters from one dashboard.
              </p>
            </div>

            <div className="relative mt-5 -mr-6 rounded-tl-2xl border-t border-l border-white/[0.12] bg-neutral-200/80 pt-2 pl-2 shadow-[-10px_-10px_28px_rgba(0,0,0,0.25)]">
              <div className="rounded-tl-xl border-t border-l border-neutral-200 bg-white p-3.5 pb-4 text-neutral-900">
                <div className="flex items-center justify-between border-b border-neutral-200/80 pb-2.5 pr-5">
                  <div className="flex items-center gap-3 text-[11px]">
                    <span className="flex items-center gap-1.5 rounded-md bg-neutral-900 px-2 py-0.5 font-semibold text-white">
                      <Target className="h-3 w-3" /> Roadmap
                    </span>
                    <span className="flex items-center gap-1 font-medium text-neutral-500">
                      <Mic className="h-3 w-3" /> Voice Interview
                    </span>
                    <span className="hidden items-center gap-1 font-medium text-neutral-500 sm:flex">
                      <FileText className="h-3 w-3" /> Cover Letter
                    </span>
                  </div>
                  <span className="font-mono text-[10px] font-semibold text-emerald-600">
                    63% complete
                  </span>
                </div>

                <div className="mt-3 grid grid-cols-1 gap-3 pr-3 sm:grid-cols-12">
                  <div
                    className="relative rounded-xl border border-neutral-200/80 bg-[#F7F8FA] p-3 sm:col-span-7"
                    style={{
                      backgroundImage:
                        "radial-gradient(rgba(15,23,42,0.12) 1px, transparent 1px)",
                      backgroundSize: "14px 14px",
                    }}
                  >
                    <div className="space-y-2">
                      {[
                        { step: "01", title: "Core Domain Fundamentals", done: true },
                        { step: "02", title: "Industry Standards & Patterns", done: true },
                        { step: "03", title: "Interview & Role Readiness", done: false },
                      ].map((item) => (
                        <div
                          key={item.step}
                          className={`flex items-center justify-between rounded-lg border px-2.5 py-1.5 text-[11px] ${
                            item.done
                              ? "border-emerald-200 bg-emerald-50/90 text-neutral-900"
                              : "border-neutral-200 bg-white text-neutral-600"
                          }`}
                        >
                          <div className="flex min-w-0 items-center gap-2">
                            {item.done ? (
                              <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-emerald-600" />
                            ) : (
                              <Circle className="h-3.5 w-3.5 shrink-0 text-neutral-400" />
                            )}
                            <span className="truncate font-medium">{item.title}</span>
                          </div>
                          <span className="ml-2 font-mono text-[9.5px] text-neutral-400">
                            {item.step}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="flex flex-col justify-between gap-2.5 sm:col-span-5">
                    <div className="rounded-xl border border-neutral-200/80 bg-[#F7F8FA] p-3">
                      <div className="flex items-center justify-between">
                        <span className="flex items-center gap-1.5 text-[11px] font-semibold text-neutral-900">
                          <Volume2 className="h-3.5 w-3.5 text-emerald-600" />
                          Voice Round
                        </span>
                        <span className="flex items-center gap-1 font-mono text-[10px] font-medium text-emerald-600">
                          <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-emerald-500" />
                          Live
                        </span>
                      </div>

                      <div className="mt-2.5 flex h-6 items-center justify-center gap-1">
                        {[38, 76, 54, 96, 62, 100, 48, 84, 42, 70].map((h, i) => (
                          <motion.span
                            key={i}
                            style={{ height: `${h}%` }}
                            animate={{ scaleY: [0.35, 1, 0.35] }}
                            transition={{
                              duration: 1.05,
                              repeat: Infinity,
                              delay: i * 0.08,
                              ease: "easeInOut",
                            }}
                            className="w-1 origin-center rounded-full bg-neutral-800 will-change-transform"
                          />
                        ))}
                      </div>
                    </div>

                    <div className="rounded-xl border border-neutral-200/80 bg-[#F7F8FA] p-3">
                      <div className="flex items-center justify-between">
                        <span className="flex items-center gap-1.5 text-[11px] font-semibold text-neutral-900">
                          <Edit3 className="h-3 w-3 text-neutral-500" />
                          Cover Letter
                        </span>
                        <span className="flex items-center gap-1 rounded border border-neutral-200 bg-white px-1.5 py-0.5 text-[9px] font-medium text-neutral-700">
                          <Copy className="h-2.5 w-2.5" /> Clean
                        </span>
                      </div>
                      <div className="mt-2 space-y-1.5">
                        <div className="h-1.5 w-3/4 rounded bg-neutral-300" />
                        <div className="h-1.5 w-full rounded bg-neutral-200" />
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              <div
                aria-hidden
                className="pointer-events-none absolute inset-x-0 bottom-0 h-6 bg-gradient-to-t from-[#141416] to-transparent"
              />
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}