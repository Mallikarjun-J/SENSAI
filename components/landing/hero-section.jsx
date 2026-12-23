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
      className="relative min-h-[100svh] overflow-hidden pt-24 pb-16 sm:pt-32 sm:pb-20 md:pt-36 md:pb-24 lg:snap-start lg:pt-40 lg:pb-28 xl:pt-44 xl:pb-32"
    >
      <HeroTrackBackground sectionRef={heroSectionRef} />

      <div className="relative z-10 mx-auto w-full max-w-[1480px] px-4 sm:px-6 lg:px-10">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
          className="mx-auto max-w-3xl text-center"
        >
          <h1 className="text-balance text-[2rem] font-semibold leading-[1.08] tracking-[-0.03em] text-[#FAFAFA] sm:text-5xl md:text-6xl lg:text-[4rem] xl:text-7xl">
            Your personal AI
            <br />
            career workspace.
          </h1>
          <p className="text-pretty mx-auto mt-4 max-w-xl text-sm leading-relaxed text-[#A1A1AA] sm:mt-6 sm:text-base md:text-lg">
            Live industry insights, ATS resume building and analysis, AI voice
            interviews, tailored cover letters, and interactive career roadmaps.
          </p>

          <div className="mt-6 flex flex-wrap items-center justify-center gap-3 sm:mt-8">
            <Link
              href="/sign-in"
              data-beam-collider
              className="whitespace-nowrap rounded-lg border border-white/15 bg-[#121212]/90 px-5 py-2.5 text-sm font-medium text-[#FAFAFA] backdrop-blur-sm transition-colors hover:border-white/30"
            >
              Sign In
            </Link>
            <Link
              href="/sign-up"
              data-beam-collider
              className="whitespace-nowrap rounded-lg bg-white px-5 py-2.5 text-sm font-medium text-[#0A0A0A] transition-transform hover:scale-[1.02] active:scale-[0.98]"
            >
              Get Started Free
            </Link>
          </div>
        </motion.div>

        <HeroPreview />
      </div>

      {/* Softly dissolves the hero tracks into FeaturesBento (#0A0A0A) */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-x-0 bottom-0 z-[5] h-20 bg-gradient-to-b from-transparent to-[#0A0A0A] sm:h-24 lg:h-28"
      />
    </section>
  );
}