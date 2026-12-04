"use client";

import { motion } from "framer-motion";
import { Mic, MicOff, Volume2, PhoneOff, User } from "lucide-react";

/** Preview Tab 4: Live AI Mock Interview */
export default function InterviewPreview({ muted, setMuted, mins, secs }) {
  return (
    <motion.div
      key="interview"
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -8 }}
      transition={{ duration: 0.2 }}
      className="space-y-4"
    >
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-neutral-200 pb-3">
        <div className="flex items-center gap-3">
          <h3 className="text-base font-bold text-neutral-900 sm:text-lg">
            Live AI Mock Interview
          </h3>
          <span className="rounded-md border border-neutral-200 bg-neutral-50 px-2 py-0.5 text-[10px] font-medium text-neutral-600">
            Role-Specific · Adaptive
          </span>
        </div>
        <div className="flex items-center gap-2 text-[11px]">
          <span className="flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-0.5 font-mono font-medium text-emerald-700">
            <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-emerald-500" />
            Live · {mins}:{secs}
          </span>
          <span className="rounded-md border border-neutral-200 bg-neutral-50 px-2 py-0.5 font-mono text-[10px] text-neutral-600">
            Q 3 / 6
          </span>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="relative flex h-52 flex-col items-center justify-center rounded-2xl border border-neutral-900/15 bg-neutral-50 p-6">
          <span className="absolute top-3 left-3 rounded-md border border-neutral-200 bg-white px-2 py-0.5 text-[10px] font-medium text-neutral-600">
            AI Interviewer
          </span>
          <span className="absolute top-3 right-3 flex items-center gap-1 rounded-full bg-emerald-100 px-2 py-0.5 text-[10px] font-semibold text-emerald-700">
            <Volume2 className="h-3 w-3" /> Speaking
          </span>

          <div className="relative flex h-20 w-20 items-center justify-center rounded-full bg-neutral-900 text-white shadow-md">
            <span className="absolute inset-0 animate-ping rounded-full border-2 border-neutral-900/25" />
            <Mic className="h-8 w-8" />
          </div>

          <div className="mt-4 flex h-5 items-center gap-1">
            {[40, 85, 60, 100, 50, 90, 45, 75, 35].map((h, i) => (
              <motion.span
                key={i}
                animate={{ height: [`${h * 0.35}%`, `${h}%`, `${h * 0.35}%`] }}
                transition={{ duration: 0.85, repeat: Infinity, delay: i * 0.08 }}
                className="w-1 rounded-full bg-neutral-800"
              />
            ))}
          </div>
        </div>

        <div className="relative flex h-52 flex-col items-center justify-center rounded-2xl border border-neutral-200 bg-neutral-50/60 p-6">
          <span className="absolute top-3 left-3 rounded-md border border-neutral-200 bg-white px-2 py-0.5 text-[10px] font-medium text-neutral-600">
            You (Candidate)
          </span>
          <div className="flex h-20 w-20 items-center justify-center rounded-full border border-neutral-200 bg-white text-neutral-500">
            <User className="h-8 w-8" />
          </div>
          <p className="mt-4 text-xs font-semibold text-neutral-800">
            {muted ? "Microphone muted" : "Listening…"}
          </p>
          <div className="mt-1.5 flex gap-1.5 text-[10px] text-neutral-600">
            <span className="rounded border border-neutral-200 bg-white px-2 py-0.5">Domain Depth</span>
            <span className="rounded border border-neutral-200 bg-white px-2 py-0.5">Clarity</span>
            <span className="rounded border border-neutral-200 bg-white px-2 py-0.5">Structure</span>
          </div>
        </div>
      </div>

      <div className="flex flex-col items-center justify-between gap-3 rounded-xl border border-neutral-200 bg-neutral-50 px-4 py-3 sm:flex-row">
        <p className="text-xs leading-relaxed text-neutral-700">
          <span className="mr-2 font-semibold text-neutral-900">AI:</span>
          &ldquo;Walk me through a complex challenge you solved recently, the trade-offs you weighed, and the measurable outcome.&rdquo;
        </p>
        <div className="flex shrink-0 items-center gap-2">
          <button
            type="button"
            onClick={() => setMuted((m) => !m)}
            className={`flex h-8 w-8 items-center justify-center rounded-full border transition-colors cursor-pointer ${
              muted
                ? "border-amber-300 bg-amber-50 text-amber-700"
                : "border-neutral-300 bg-white text-neutral-800 hover:bg-neutral-100"
            }`}
            title={muted ? "Unmute" : "Mute"}
          >
            {muted ? <MicOff className="h-3.5 w-3.5" /> : <Mic className="h-3.5 w-3.5" />}
          </button>
          <span className="flex items-center gap-1.5 rounded-full bg-red-600 px-3.5 py-1.5 text-[11px] font-medium text-white">
            <PhoneOff className="h-3 w-3" /> End Call
          </span>
        </div>
      </div>
    </motion.div>
  );
}
