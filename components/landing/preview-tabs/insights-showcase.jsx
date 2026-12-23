"use client";

import { motion } from "framer-motion";
import { TrendingUp, Briefcase, Brain, Pencil } from "lucide-react";

const SALARY_DATA = [
  { role: "Entry Level", min: 34, med: 52, max: 70 },
  { role: "Mid-Level", min: 46, med: 66, max: 86 },
  { role: "Senior", min: 56, med: 76, max: 94 },
  { role: "Lead / Staff", min: 64, med: 84, max: 100 },
];

const TOP_SKILLS = ["Domain Tools", "Analytics", "Strategy", "Leadership"];

/** Shared Industry Insights dashboard panel (used in Hero snapshot and Showcase tab). */
export default function InsightsShowcase({ interactive = false }) {
  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3 sm:gap-4">
        <div className="min-w-0">
          <p className="text-base font-bold text-neutral-900 sm:text-lg">
            Market Overview
          </p>
          <p className="mt-0.5 text-xs text-neutral-500 sm:mt-1 sm:text-sm">
            Your Industry / Specialization · Updated Weekly
          </p>
        </div>
        {interactive ? (
          <span className="inline-flex items-center gap-2 rounded-lg bg-neutral-900 px-3.5 py-2 text-xs font-medium text-white sm:px-4 sm:py-2.5 sm:text-sm">
            <Pencil className="h-3.5 w-3.5" />
            <span>Edit Profile</span>
          </span>
        ) : (
          <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-xs font-medium text-emerald-700">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
            Live Insights
          </span>
        )}
      </div>

      <div className="mt-5 grid grid-cols-1 gap-3 sm:mt-6 sm:grid-cols-2 sm:gap-4 xl:grid-cols-4">
        <div className="rounded-xl border border-neutral-200/80 bg-white p-4 shadow-[0_1px_2px_rgba(0,0,0,0.03)] sm:p-5">
          <div className="flex items-center justify-between text-xs font-medium text-neutral-500">
            <span>Market Outlook</span>
            <TrendingUp className="h-4 w-4 text-emerald-600" />
          </div>
          <p className="mt-3 text-xl font-bold text-neutral-900 sm:mt-4 sm:text-2xl">
            Positive
          </p>
          <p className="mt-1 text-xs text-neutral-500">Refreshed automatically</p>
        </div>

        <div className="rounded-xl border border-neutral-200/80 bg-white p-4 shadow-[0_1px_2px_rgba(0,0,0,0.03)] sm:p-5">
          <div className="flex items-center justify-between text-xs font-medium text-neutral-500">
            <span>Industry Growth</span>
            <TrendingUp className="h-4 w-4 text-neutral-400" />
          </div>
          <p className="mt-3 text-xl font-bold text-neutral-900 sm:mt-4 sm:text-2xl">
            24.5%
          </p>
          <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-neutral-100">
            <motion.div
              initial={{ width: 0 }}
              animate={{ width: "36%" }}
              transition={{ duration: 0.7, ease: "easeOut" }}
              className="h-full rounded-full bg-neutral-900"
            />
          </div>
        </div>

        <div className="rounded-xl border border-neutral-200/80 bg-white p-4 shadow-[0_1px_2px_rgba(0,0,0,0.03)] sm:p-5">
          <div className="flex items-center justify-between text-xs font-medium text-neutral-500">
            <span>Demand Level</span>
            <Briefcase className="h-4 w-4 text-neutral-400" />
          </div>
          <p className="mt-3 text-xl font-bold text-neutral-900 sm:mt-4 sm:text-2xl">
            High
          </p>
          <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-neutral-100">
            <motion.div
              initial={{ width: 0 }}
              animate={{ width: "100%" }}
              transition={{ duration: 0.7, ease: "easeOut" }}
              className="h-full rounded-full bg-emerald-500"
            />
          </div>
        </div>

        <div className="rounded-xl border border-neutral-200/80 bg-white p-4 shadow-[0_1px_2px_rgba(0,0,0,0.03)] sm:p-5">
          <div className="flex items-center justify-between text-xs font-medium text-neutral-500">
            <span>Top Skills</span>
            <Brain className="h-4 w-4 text-neutral-400" />
          </div>
          <div className="mt-3 flex flex-wrap gap-1.5 sm:mt-3.5">
            {TOP_SKILLS.map((skill) => (
              <span
                key={skill}
                className="rounded-md border border-neutral-200 bg-[#F7F8FA] px-2.5 py-1 text-[11px] font-medium text-neutral-700"
              >
                {skill}
              </span>
            ))}
          </div>
        </div>
      </div>

      <div className="mt-4 rounded-xl border border-neutral-200/80 bg-white p-4 shadow-[0_1px_2px_rgba(0,0,0,0.03)] sm:mt-5 sm:p-6">
        <p className="text-sm font-bold text-neutral-900">
          Salary Ranges by Role
        </p>
        <p className="mt-1 text-xs text-neutral-500">
          Comparing minimum, median, and maximum compensation across career levels
        </p>
        <div className="mt-5 flex h-44 items-end justify-between gap-2 border-b border-l border-dashed border-neutral-200 px-2 pt-3 sm:mt-6 sm:h-52 sm:gap-6 sm:px-6">
          {SALARY_DATA.map((item, idx) => (
            <div
              key={item.role}
              className="flex h-full min-w-0 flex-1 flex-col items-center justify-end gap-2"
            >
              <div className="flex h-full w-full items-end justify-center gap-1 sm:gap-1.5">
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
              <span className="w-full truncate text-center text-[10px] font-medium text-neutral-500 sm:text-xs">
                {item.role}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
