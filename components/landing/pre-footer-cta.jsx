"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowRight } from "lucide-react";

/** Pre-Footer CTA Banner */
export default function PreFooterCta() {
  return (
      <section className="border-t border-white/[0.08] py-32 lg:py-36">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-80px" }}
          transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
          className="mx-auto flex max-w-[1480px] flex-col items-start justify-between gap-8 px-4 sm:px-6 md:flex-row md:items-center lg:px-10"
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
