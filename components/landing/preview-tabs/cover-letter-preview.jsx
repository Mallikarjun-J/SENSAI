"use client";

import { motion } from "framer-motion";
import { Sparkles, Check, Copy, Save } from "lucide-react";

/** Preview Tab 5: AI Cover Letters */
export default function CoverLetterPreview({
  letterFilled,
  setLetterFilled,
  letterCopied,
  setLetterCopied,
}) {
  return (
    <motion.div
      key="cover-letter"
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -8 }}
      transition={{ duration: 0.2 }}
      className="space-y-4"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h3 className="text-xl font-bold text-neutral-900">AI Cover Letters</h3>
          <p className="text-xs text-neutral-500">
            Try clicking Fill Available Info or Copy Clean Text
          </p>
        </div>
        <div className="flex flex-wrap gap-1.5 text-[10px]">
          <button
            type="button"
            onClick={() => setLetterFilled((v) => !v)}
            className="flex items-center gap-1 rounded border border-neutral-300 bg-white px-2.5 py-1 font-medium text-neutral-800 hover:bg-neutral-50 cursor-pointer"
          >
            <Sparkles className="h-3 w-3" />
            {letterFilled ? "Reset Placeholders" : "Fill Available Info"}
          </button>
          <button
            type="button"
            onClick={() => {
              setLetterCopied(true);
              setTimeout(() => setLetterCopied(false), 1800);
            }}
            className="flex items-center gap-1 rounded border border-neutral-300 bg-white px-2.5 py-1 font-medium text-neutral-800 hover:bg-neutral-50 cursor-pointer"
          >
            {letterCopied ? (
              <>
                <Check className="h-3 w-3 text-emerald-600" /> Copied Clean
              </>
            ) : (
              <>
                <Copy className="h-3 w-3" /> Copy Clean Text
              </>
            )}
          </button>
          <span className="flex items-center gap-1 rounded bg-neutral-900 px-2.5 py-1 font-medium text-white">
            <Save className="h-3 w-3" /> Save
          </span>
        </div>
      </div>

      <div className="space-y-3 rounded-xl border border-neutral-200 bg-neutral-50 p-5 text-xs leading-relaxed text-neutral-600">
        <p className="font-semibold text-neutral-900">
          {letterFilled
            ? "Your Name · email@domain.com · Target Role Application"
            : "[Your Name] · [Your Email] · [Target Role] Application"}
        </p>
        <p>Dear Hiring Team,</p>
        <p>
          I am writing to express my interest in the open role on your team. My background
          in delivering measurable outcomes, collaborating across teams, and solving
          high-impact problems aligns closely with the priorities outlined in your job
          description.
        </p>
        <p>
          Sincerely,{" "}
          <span className="font-semibold text-neutral-900">
            {letterFilled ? "Your Name" : "[Your Name]"}
          </span>
        </p>
      </div>
    </motion.div>
  );
}
