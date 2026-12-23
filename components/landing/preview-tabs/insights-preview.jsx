"use client";

import { motion } from "framer-motion";
import { TrendingUp, Briefcase, Brain, Pencil } from "lucide-react";

/** Preview Tab 1: Industry Insights */
export default function InsightsPreview() {
  return (
    <motion.div
      key="insights"
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -8 }}
      transition={{ duration: 0.2 }}
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="text-2xl font-bold tracking-tight text-neutral-900 sm:text-3xl">
            Industry Insights
          </h3>
          <div className="mt-2 inline-block rounded-full bg-neutral-900 px-2.5 py-0.5 text-[10px] font-medium text-white">
            Live Market Data · Updated Weekly
          </div>
        </div>
        <div className="flex items-center gap-1.5 rounded-md border border-neutral-200 bg-neutral-50 px-3 py-1.5 text-[11px] font-medium text-neutral-700">
          <Pencil className="h-3 w-3" />
          <span>Edit Profile</span>
        </div>
      </div>

      <p className="mt-4 text-sm font-semibold text-neutral-400">
        Your Industry <span className="text-neutral-300">/</span>{" "}
        <span className="text-neutral-900">Specialization</span>
      </p>

      <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-xl border border-neutral-200 bg-neutral-50/70 p-4">
          <div className="flex items-center justify-between text-[11px] text-neutral-500">
            <span>Market Outlook</span>
            <TrendingUp className="h-3.5 w-3.5 text-emerald-600" />
          </div>
          <p className="mt-3 text-lg font-bold text-neutral-900">Positive</p>
          <p className="mt-0.5 text-[10px] text-neutral-500">Refreshed automatically</p>
        </div>

        <div className="rounded-xl border border-neutral-200 bg-neutral-50/70 p-4">
          <div className="flex items-center justify-between text-[11px] text-neutral-500">
            <span>Industry Growth</span>
            <TrendingUp className="h-3.5 w-3.5 text-neutral-500" />
          </div>
          <p className="mt-3 text-lg font-bold text-neutral-900">24.5%</p>
          <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-neutral-200">
            <motion.div
              initial={{ width: 0 }}
              animate={{ width: "36%" }}
              transition={{ duration: 0.7, ease: "easeOut" }}
              className="h-full rounded-full bg-neutral-900"
            />
          </div>
        </div>

        <div className="rounded-xl border border-neutral-200 bg-neutral-50/70 p-4">
          <div className="flex items-center justify-between text-[11px] text-neutral-500">
            <span>Demand Level</span>
            <Briefcase className="h-3.5 w-3.5 text-neutral-500" />
          </div>
          <p className="mt-3 text-lg font-bold text-neutral-900">High</p>
          <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-neutral-200">
            <motion.div
              initial={{ width: 0 }}
              animate={{ width: "100%" }}
              transition={{ duration: 0.7, ease: "easeOut" }}
              className="h-full rounded-full bg-emerald-500"
            />
          </div>
        </div>

        <div className="rounded-xl border border-neutral-200 bg-neutral-50/70 p-4">
          <div className="flex items-center justify-between text-[11px] text-neutral-500">
            <span>Top Skills</span>
            <Brain className="h-3.5 w-3.5 text-neutral-500" />
          </div>
          <div className="mt-2.5 flex flex-wrap gap-1.5">
            {["Domain Tools", "Analytics", "Strategy", "Leadership"].map((skill) => (
              <span
                key={skill}
                className="rounded-md border border-neutral-200 bg-white px-2 py-0.5 text-[10px] font-medium text-neutral-700"
              >
                {skill}
              </span>
            ))}
          </div>
        </div>
      </div>

      <div className="mt-3 rounded-xl border border-neutral-200 bg-neutral-50/70 p-4">
        <p className="text-xs font-semibold text-neutral-900">Salary Ranges by Role</p>
        <p className="mt-0.5 text-[10px] text-neutral-500">
          Comparing minimum, median, and maximum compensation across career levels
        </p>
        <div className="mt-4 flex h-32 items-end justify-between gap-3 border-b border-l border-dashed border-neutral-300 px-3 pt-2">
          {[
            { role: "Entry Level", min: 34, med: 52, max: 70 },
            { role: "Mid-Level", min: 46, med: 66, max: 86 },
            { role: "Senior", min: 56, med: 76, max: 94 },
            { role: "Lead / Staff", min: 64, med: 84, max: 100 },
          ].map((item, idx) => (
            <div
              key={item.role}
              className="flex h-full flex-1 flex-col items-center justify-end gap-1.5"
            >
              <div className="flex h-full w-full items-end justify-center gap-1">
                <motion.div
                  initial={{ height: 0 }}
                  animate={{ height: `${item.min}%` }}
                  transition={{ duration: 0.6, delay: idx * 0.06 }}
                  className="w-1/4 rounded-t bg-neutral-300"
                />
                <motion.div
                  initial={{ height: 0 }}
                  animate={{ height: `${item.med}%` }}
                  transition={{ duration: 0.65, delay: idx * 0.06 + 0.05 }}
                  className="w-1/4 rounded-t bg-neutral-500"
                />
                <motion.div
                  initial={{ height: 0 }}
                  animate={{ height: `${item.max}%` }}
                  transition={{ duration: 0.7, delay: idx * 0.06 + 0.1 }}
                  className="w-1/4 rounded-t bg-neutral-900"
                />
              </div>
              <span className="truncate text-[10px] font-medium text-neutral-500">
                {item.role}
              </span>
            </div>
          ))}
        </div>
      </div>
    </motion.div>
  );
}
