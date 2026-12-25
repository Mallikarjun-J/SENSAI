"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Check, Loader2, Sparkles } from "lucide-react";
import { cn } from "@/lib/utils";

function formatElapsed(seconds) {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${m}:${String(s).padStart(2, "0")}`;
}

/**
 * Shared dark-mode AI multi-step processing state (checklist + shimmer text + elapsed timer).
 * Monochrome active state with calm green (#4ade80) accents for completed progress.
 */
export default function AIProcessingState({
  title = "Processing with AI",
  steps = [],
  activeStep,
  estimate,
  meta = [],
  compact = false,
  stepIntervalMs = 4500,
  className = "",
}) {
  const normalizedSteps = steps.map((step) =>
    typeof step === "string" ? { label: step } : step
  );
  const stepCount = normalizedSteps.length;
  const isControlled = typeof activeStep === "number";

  const [autoStep, setAutoStep] = useState(0);
  const [elapsedSec, setElapsedSec] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setElapsedSec((prev) => prev + 1);
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    if (isControlled || stepCount <= 1) return;
    const interval = setInterval(() => {
      setAutoStep((prev) => (prev < stepCount - 1 ? prev + 1 : prev));
    }, stepIntervalMs);
    return () => clearInterval(interval);
  }, [isControlled, stepCount, stepIntervalMs]);

  const currentIdx = Math.min(
    Math.max(isControlled ? activeStep : autoStep, 0),
    Math.max(stepCount - 1, 0)
  );
  const progressPct =
    stepCount > 0 ? Math.min(((currentIdx + 1) / stepCount) * 100, 100) : 100;

  return (
    <div
      role="status"
      aria-live="polite"
      className={cn(
        "relative w-full overflow-hidden text-left text-white",
        compact
          ? "rounded-lg border border-white/15 bg-white/[0.03] p-4 sm:p-5"
          : "max-w-md rounded-xl border border-white/50 bg-[#0A0A0A] p-6 shadow-2xl sm:p-7",
        className
      )}
    >
      {/* Subtle ambient glow behind top-right corner */}
      <div
        aria-hidden
        className="pointer-events-none absolute -top-12 -right-12 h-32 w-32 rounded-full bg-[#4ade80] opacity-[0.06] blur-3xl"
      />

      {/* Header row */}
      <div
        className={cn(
          "relative flex items-center justify-between gap-3 border-b border-white/10",
          compact ? "pb-3" : "pb-4"
        )}
      >
        <div className="flex min-w-0 items-center gap-2.5">
          <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md border border-white/15 bg-white/[0.06] text-white">
            <Sparkles className="h-3.5 w-3.5" />
          </span>
          <h3
            className={cn(
              "truncate font-bold text-white",
              compact ? "text-sm" : "text-sm sm:text-base"
            )}
          >
            {title}
          </h3>
        </div>

        <div className="flex shrink-0 items-center gap-1.5 font-mono text-[11px] tabular-nums">
          <span className="rounded border border-white/10 bg-white/[0.04] px-1.5 py-0.5 text-zinc-400">
            {formatElapsed(elapsedSec)}
          </span>
          {stepCount > 0 && (
            <span className="rounded border border-white/15 bg-white/[0.06] px-1.5 py-0.5 text-zinc-200">
              {currentIdx + 1}/{stepCount}
            </span>
          )}
        </div>
      </div>

      {/* Vertical step checklist */}
      {stepCount > 0 && (
        <ul className={cn("relative space-y-3", compact ? "py-3.5" : "py-5")}>
          {normalizedSteps.map((step, index) => {
            const isCompleted = currentIdx > index;
            const isCurrent = currentIdx === index;
            const isPending = currentIdx < index;

            return (
              <motion.li
                key={`${step.label}-${index}`}
                initial={false}
                animate={{
                  opacity: isPending ? 0.4 : 1,
                  x: isCurrent ? 3 : 0,
                }}
                transition={{ duration: 0.2 }}
                className="flex items-start gap-3"
              >
                <span className="mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center">
                  {isCompleted ? (
                    <motion.span
                      initial={{ scale: 0.5, opacity: 0 }}
                      animate={{ scale: 1, opacity: 1 }}
                      className="flex h-4 w-4 items-center justify-center rounded-full border border-emerald-500/40 bg-emerald-500/15 text-[#4ade80]"
                    >
                      <Check className="h-2.5 w-2.5" strokeWidth={3} />
                    </motion.span>
                  ) : isCurrent ? (
                    <Loader2 className="h-4 w-4 animate-spin text-white" />
                  ) : (
                    <span className="h-1.5 w-1.5 rounded-full bg-white/25" />
                  )}
                </span>

                <div className="min-w-0 flex-1">
                  <p
                    className={cn(
                      "text-sm leading-snug",
                      isCurrent && "ai-shimmer-text font-medium",
                      isCompleted && "text-zinc-300",
                      isPending && "text-zinc-500"
                    )}
                  >
                    {step.label}
                  </p>
                  {isCurrent && step.detail && (
                    <p className="mt-0.5 text-xs text-muted-foreground">
                      {step.detail}
                    </p>
                  )}
                </div>
              </motion.li>
            );
          })}
        </ul>
      )}

      {/* Optional context tags */}
      {meta.length > 0 && (
        <div className="relative flex flex-wrap gap-1.5 pb-4">
          {meta.map((tag) => (
            <span
              key={tag}
              className="rounded-md border border-white/10 bg-white/[0.04] px-2 py-0.5 text-[11px] font-medium text-zinc-300"
            >
              {tag}
            </span>
          ))}
        </div>
      )}

      {/* Optional estimate caption */}
      {estimate && (
        <p className="relative pt-1 text-xs text-muted-foreground">{estimate}</p>
      )}

      {/* Slim bottom-edge progress line */}
      <div className="absolute inset-x-0 bottom-0 h-[2px] bg-white/10">
        <motion.div
          className="h-full bg-[#4ade80]"
          initial={{ width: "8%" }}
          animate={{ width: `${progressPct}%` }}
          transition={{ duration: 0.45, ease: "easeOut" }}
        />
      </div>
    </div>
  );
}
