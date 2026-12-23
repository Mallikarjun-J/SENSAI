"use client";

import { motion } from "framer-motion";

/** Preview Tab 2: Resume Builder */
export default function ResumePreview({ resumeTemplate, setResumeTemplate }) {
  return (
    <motion.div
      key="resume"
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -8 }}
      transition={{ duration: 0.2 }}
      className="space-y-4"
    >
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-neutral-200 pb-3">
        <div>
          <h3 className="text-xl font-bold text-neutral-900">Resume Builder</h3>
          <p className="text-xs text-neutral-500">
            Switch templates live · export crisp A4 PDF or Markdown
          </p>
        </div>
        <div className="flex items-center gap-2 text-[11px]">
          <span className="rounded-md border border-neutral-200 bg-neutral-50 px-2.5 py-1 font-medium text-neutral-700">
            .md
          </span>
          <span className="rounded-md border border-neutral-200 bg-neutral-50 px-2.5 py-1 font-medium text-neutral-700">
            PDF
          </span>
          <span className="rounded-md bg-neutral-900 px-3 py-1 font-medium text-white">
            Save
          </span>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <div className="space-y-3 rounded-xl border border-neutral-200 bg-neutral-50 p-4">
          <div className="flex flex-wrap items-center gap-1.5 text-[10px]">
            {["Classic", "Modern", "Minimal"].map((tpl) => (
              <button
                key={tpl}
                type="button"
                onClick={() => setResumeTemplate(tpl)}
                className={`rounded-full border px-2.5 py-0.5 transition-colors cursor-pointer ${
                  resumeTemplate === tpl
                    ? "border-neutral-900 bg-neutral-900 font-medium text-white"
                    : "border-neutral-300 bg-white text-neutral-600 hover:text-neutral-900"
                }`}
              >
                {tpl}
              </button>
            ))}
            <span className="rounded-full border border-neutral-200 bg-white px-2.5 py-0.5 text-neutral-500">
              10.5pt
            </span>
          </div>
          <div className="space-y-2 pt-1">
            <p className="text-xs font-semibold text-neutral-900">Structured Sections</p>
            <div className="rounded-lg border border-neutral-200 bg-white p-3 text-xs">
              <p className="font-medium text-neutral-900">Work Experience</p>
              <p className="mt-0.5 text-[11px] text-neutral-500">
                Role title · Organization · Impact highlights
              </p>
            </div>
            <div className="rounded-lg border border-neutral-200 bg-white p-3 text-xs">
              <p className="font-medium text-neutral-900">Key Projects &amp; Achievements</p>
              <p className="mt-0.5 text-[11px] text-neutral-500">
                Drag to reorder or toggle visibility anytime
              </p>
            </div>
          </div>
        </div>

        <div className="rounded-xl border border-neutral-200 bg-white p-5 shadow-md">
          <div
            className={`border-b border-neutral-200 pb-2 ${
              resumeTemplate === "Classic" ? "text-center" : "text-left"
            }`}
          >
            <p className="text-sm font-bold text-neutral-900">Your Full Name</p>
            <p className="text-[10px] text-neutral-500">
              email@domain.com · portfolio.link · {resumeTemplate} Layout
            </p>
          </div>
          <div className="mt-3 space-y-2.5">
            <div>
              <p className="text-[9px] font-bold uppercase tracking-wider text-neutral-700">
                Summary
              </p>
              <div className="mt-1 space-y-1">
                <div className="h-1.5 w-full rounded bg-neutral-200" />
                <div className="h-1.5 w-5/6 rounded bg-neutral-100" />
              </div>
            </div>
            <div>
              <p className="text-[9px] font-bold uppercase tracking-wider text-neutral-700">
                Experience
              </p>
              <div className="mt-1 space-y-1">
                <div className="h-1.5 w-2/3 rounded bg-neutral-300" />
                <div className="h-1.5 w-full rounded bg-neutral-100" />
                <div className="h-1.5 w-4/5 rounded bg-neutral-100" />
              </div>
            </div>
            <div>
              <p className="text-[9px] font-bold uppercase tracking-wider text-neutral-700">
                Skills
              </p>
              <div className="mt-1.5 flex flex-wrap gap-1">
                {["Core Skill", "Domain Tools", "Analytics", "Strategy", "Execution"].map((s) => (
                  <span
                    key={s}
                    className="rounded bg-neutral-100 px-1.5 py-0.5 text-[9px] font-medium text-neutral-700"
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
  );
}
