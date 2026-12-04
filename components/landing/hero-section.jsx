"use client";

import { useRef } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import HeroTrackBackground from "./hero-track-background";
import HeroPreview from "./hero-preview";

/** Hero Section + Paired Diagonal Dotted Tracks & Golden Beams */
export default function HeroSection() {
  const heroSectionRef = useRef(null);

  return (
    <section
      ref={heroSectionRef}
      className="relative min-h-[110vh] overflow-hidden pt-44 pb-36"
    >
      <HeroTrackBackground sectionRef={heroSectionRef} />

      <div className="relative z-10 mx-auto max-w-[1480px] px-4 sm:px-6 lg:px-10">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
          className="mx-auto max-w-3xl text-center"
        >
          <h1 className="text-4xl font-semibold leading-[1.08] tracking-[-0.03em] text-[#FAFAFA] sm:text-6xl">
            Your personal AI
            <br />
            career workspace.
          </h1>
          <p className="mx-auto mt-6 max-w-xl text-base leading-relaxed text-[#A1A1AA] sm:text-lg">
            Live industry insights, ATS resume building and analysis, AI voice
            interviews, tailored cover letters, and interactive career roadmaps.
          </p>

          <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
            <Link
              href="/sign-in"
              data-beam-collider
              className="rounded-lg border border-white/15 bg-[#121212]/90 px-5 py-2.5 text-sm font-medium text-[#FAFAFA] backdrop-blur-sm transition-colors hover:border-white/30"
            >
              Sign In
            </Link>
            <Link
              href="/sign-up"
              data-beam-collider
              className="rounded-lg bg-white px-5 py-2.5 text-sm font-medium text-[#0A0A0A] transition-transform hover:scale-[1.02] active:scale-[0.98]"
            >
              Get Started Free
            </Link>
          </div>
        </motion.div>

        <HeroPreview />
      </div>
    </section>
  );
}