"use client";

import { motion } from "framer-motion";
import MiniGauge from "../mini-gauge";

/** Preview Tab 3: Resume Analyzer */
export default function AnalyzerPreview() {
  return (
    <motion.div
      key="analyzer"
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -8 }}
      transition={{ duration: 0.2 }}
      className="space-y-4"
    >
      <div>
        <h3 className="text-xl font-bold text-neutral-900">Resume Analyzer</h3>
        <p className="text-xs text-neutral-500">
          Target Role Evaluation · ATS &amp; content scoring
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-5">
        <div className="flex flex-col items-center justify-center rounded-xl border border-neutral-200 bg-neutral-50 p-5 md:col-span-2">
          <p className="self-start text-xs font-medium text-neutral-500">Overall Score</p>
          <MiniGauge score={88} light />
          <div className="-mt-2 flex items-baseline gap-1">
            <span className="text-3xl font-bold text-neutral-900">88</span>
            <span className="text-xs text-neutral-500">/100</span>
          </div>
          <span className="mt-2 rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-0.5 text-[10px] font-semibold text-emerald-700">
            Excellent Resume
          </span>
        </div>

        <div className="grid grid-cols-2 gap-3 md:col-span-3">
          {[
            { name: "ATS Compatibility", score: 92, label: "Excellent" },
            { name: "Tone & Style", score: 85, label: "Excellent" },
            { name: "Content", score: 86, label: "Excellent" },
            { name: "Structure", score: 90, label: "Excellent" },
            { name: "Skills Match", score: 82, label: "Good" },
          ].map((cat) => (
            <div
              key={cat.name}
              className="rounded-xl border border-neutral-200 bg-neutral-50 p-3.5"
            >
              <p className="text-[11px] font-medium text-neutral-500">{cat.name}</p>
              <div className="mt-2 flex items-center justify-between">
                <span className="text-lg font-bold text-neutral-900">
                  {cat.score}
                  <span className="text-xs font-normal text-neutral-500">/100</span>
                </span>
                <span className="rounded-full border border-emerald-200 bg-emerald-50 px-2 py-0.5 text-[10px] font-medium text-emerald-700">
                  {cat.label}
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </motion.div>
  );
}
