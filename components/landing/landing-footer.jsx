"use client";

import { useRef } from "react";
import Link from "next/link";
import Image from "next/image";
import { motion, useReducedMotion, useScroll, useTransform } from "framer-motion";

const FOOTER_COLUMNS = [
  {
    title: "Product",
    links: [
      { label: "Industry Insights", href: "/dashboard" },
      { label: "Resume Builder", href: "/resume" },
      { label: "Resume Analyzer", href: "/resume-analyzer" },
      { label: "Interview Prep", href: "/interview" },
    ],
  },
  {
    title: "Tools",
    links: [
      { label: "Voice Interviews", href: "/interview/voice" },
      { label: "Cover Letters", href: "/ai-cover-letter" },
      { label: "Career Roadmap", href: "/career-roadmap" },
    ],
  },
  {
    title: "Legal",
    links: [
      { label: "Privacy Policy", href: "/privacy" },
      { label: "Terms of Service", href: "/terms" },
    ],
  },
  {
    title: "Account",
    links: [
      { label: "Sign In", href: "/sign-in" },
      { label: "Sign Up", href: "/sign-up" },
    ],
  },
];

/** Footer with Oversized Parallax Watermark */
export default function LandingFooter() {
  const footerRef = useRef(null);
  const prefersReducedMotion = useReducedMotion();
  const { scrollYProgress } = useScroll({
    target: footerRef,
    offset: ["start end", "end end"],
  });
  const watermarkY = useTransform(
    scrollYProgress,
    [0, 1],
    prefersReducedMotion ? [0, 0] : [56, 0]
  );
  const watermarkOpacity = useTransform(
    scrollYProgress,
    [0, 0.7, 1],
    prefersReducedMotion ? [1, 1, 1] : [0.15, 0.7, 1]
  );

  return (
    <footer
      ref={footerRef}
      className="overflow-hidden bg-[#070709] pt-24 pb-8 lg:snap-end"
    >
      <div className="mx-auto max-w-[1480px] px-4 sm:px-6 lg:px-10">
        <motion.div
          initial={prefersReducedMotion ? false : { opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.15 }}
          transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
          className="grid grid-cols-1 gap-12 md:grid-cols-[1.5fr_repeat(4,1fr)]"
        >
          <div>
            <Image
              src="/logo.png"
              alt="SensAI"
              width={140}
              height={28}
              className="h-7 w-auto object-contain"
            />
            <p className="mt-4 text-xs text-[#A1A1AA]">
              © {new Date().getFullYear()} SensAI. All rights reserved.
            </p>
          </div>

          {FOOTER_COLUMNS.map((col) => (
            <div key={col.title}>
              <p className="text-xs font-semibold text-[#FAFAFA]">{col.title}</p>
              <ul className="mt-4 space-y-2.5">
                {col.links.map((link) => (
                  <li key={link.label}>
                    <Link
                      href={link.href}
                      className="text-xs text-[#A1A1AA] transition-colors hover:text-[#FAFAFA]"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </motion.div>

        <motion.div
          aria-hidden
          style={{
            y: watermarkY,
            opacity: watermarkOpacity,
            maskImage: "linear-gradient(to bottom, black 35%, transparent 100%)",
            WebkitMaskImage:
              "linear-gradient(to bottom, black 35%, transparent 100%)",
          }}
          className="mt-16 transform-gpu select-none text-center text-[18vw] font-bold leading-none tracking-[-0.04em] text-white/[0.04] will-change-transform"
        >
          SENSAI
        </motion.div>
      </div>
    </footer>
  );
}
