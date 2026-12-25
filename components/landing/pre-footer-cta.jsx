"use client";

import { useRef } from "react";
import Link from "next/link";
import { motion, useReducedMotion, useScroll, useTransform } from "framer-motion";
import { ArrowRight } from "lucide-react";

/** Pre-Footer CTA Banner */
export default function PreFooterCta() {
  const sectionRef = useRef(null);
  const prefersReducedMotion = useReducedMotion();
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start end", "center 72%"],
  });
  const opacity = useTransform(
    scrollYProgress,
    [0, 0.85, 1],
    prefersReducedMotion ? [1, 1, 1] : [0.08, 0.95, 1]
  );
  const y = useTransform(
    scrollYProgress,
    [0, 1],
    prefersReducedMotion ? [0, 0] : [40, 0]
  );
  const scale = useTransform(
    scrollYProgress,
    [0, 1],
    prefersReducedMotion ? [1, 1] : [0.97, 1]
  );

  return (
    <section
      ref={sectionRef}
      className="relative scroll-mt-24 overflow-hidden bg-[#101013] pt-36 pb-28 lg:pt-40 lg:pb-32"
    >
      {/* Short smooth crossfades blend #0A0A0A -> #101013 -> #070709 */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-x-0 top-0 h-14 bg-gradient-to-b from-[#0A0A0A] to-transparent sm:h-16"
      />
      <div
        aria-hidden
        className="pointer-events-none absolute inset-x-0 top-6 h-48 bg-[radial-gradient(ellipse_60%_85%_at_50%_0%,rgba(255,255,255,0.022),transparent_70%)]"
      />
      <div
        aria-hidden
        className="pointer-events-none absolute inset-x-0 bottom-0 h-14 bg-gradient-to-t from-[#070709] to-transparent sm:h-16"
      />
      <motion.div
        style={{ opacity, y, scale }}
        className="relative z-10 mx-auto flex max-w-[1480px] transform-gpu flex-col items-start justify-between gap-8 px-4 will-change-transform sm:px-6 md:flex-row md:items-center lg:px-10"
      >
        <div className="max-w-xl">
          <h2 className="text-3xl font-semibold tracking-[-0.03em] text-[#FAFAFA] sm:text-4xl">
            Land the job you deserve.
          </h2>
          <p className="mt-3 text-sm text-[#A1A1AA] sm:text-base">
            Industry insights, resume building and analysis, voice interviews, cover letters, and career roadmaps-all in one workspace.
          </p>
        </div>

        <Link
          href="/sign-up"
          className="group inline-flex items-center gap-2 rounded-lg bg-white px-6 py-3 text-sm font-medium text-[#0A0A0A] transition-transform hover:scale-[1.02] active:scale-[0.98]"
        >
          <span>Get Started Free</span>
          <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
        </Link>
      </motion.div>
    </section>
  );
}
