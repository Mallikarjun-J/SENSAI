"use client";

import { motion } from "framer-motion";

const CORNER_HANDLES = [
  { pos: "-top-1 -left-1", hx: -2, hy: -2, delay: 0.22 },
  { pos: "-top-1 -right-1", hx: 2, hy: -2, delay: 0.27 },
  { pos: "-bottom-1 -left-1", hx: -2, hy: 2, delay: 0.32 },
  { pos: "-bottom-1 -right-1", hx: 2, hy: 2, delay: 0.37 },
];

/**
 * Shared animated Figma-style bounding-box section heading so landing
 * sections share one cohesive editorial signature across `#0A0A0A`.
 */
export default function SectionHeading({ words, subtitle, className = "mb-12" }) {
  return (
    <motion.div
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true, margin: "-80px" }}
      className={`flex flex-col items-center text-center ${className}`}
    >
      <motion.div
        whileHover="hover"
        className="group relative inline-block bg-white/[0.02] px-5 py-2.5 transition-colors duration-300 hover:bg-white/[0.04] cursor-default sm:px-7 sm:py-3"
      >
        <motion.span
          aria-hidden
          variants={{
            hidden: { scaleX: 0 },
            visible: {
              scaleX: 1,
              transition: { duration: 0.55, ease: [0.22, 1, 0.36, 1] },
            },
          }}
          style={{ transformOrigin: "left" }}
          className="pointer-events-none absolute inset-x-0 top-0 h-px bg-white/20"
        />
        <motion.span
          aria-hidden
          variants={{
            hidden: { scaleX: 0 },
            visible: {
              scaleX: 1,
              transition: { duration: 0.55, delay: 0.08, ease: [0.22, 1, 0.36, 1] },
            },
          }}
          style={{ transformOrigin: "right" }}
          className="pointer-events-none absolute inset-x-0 bottom-0 h-px bg-white/20"
        />
        <motion.span
          aria-hidden
          variants={{
            hidden: { scaleY: 0 },
            visible: {
              scaleY: 1,
              transition: { duration: 0.45, delay: 0.14, ease: [0.22, 1, 0.36, 1] },
            },
          }}
          style={{ transformOrigin: "top" }}
          className="pointer-events-none absolute inset-y-0 left-0 w-px bg-white/20"
        />
        <motion.span
          aria-hidden
          variants={{
            hidden: { scaleY: 0 },
            visible: {
              scaleY: 1,
              transition: { duration: 0.45, delay: 0.14, ease: [0.22, 1, 0.36, 1] },
            },
          }}
          style={{ transformOrigin: "bottom" }}
          className="pointer-events-none absolute inset-y-0 right-0 w-px bg-white/20"
        />

        {/* Traveling hairline shimmer beams */}
        <span
          aria-hidden
          className="pointer-events-none absolute inset-x-0 top-0 h-px overflow-hidden"
        >
          <motion.span
            animate={{ x: ["-100%", "300%"] }}
            transition={{
              duration: 3.6,
              repeat: Infinity,
              repeatDelay: 2.2,
              ease: "easeInOut",
            }}
            className="block h-full w-1/3 bg-gradient-to-r from-transparent via-white/80 to-transparent"
          />
        </span>
        <span
          aria-hidden
          className="pointer-events-none absolute inset-x-0 bottom-0 h-px overflow-hidden"
        >
          <motion.span
            animate={{ x: ["300%", "-100%"] }}
            transition={{
              duration: 3.6,
              repeat: Infinity,
              repeatDelay: 2.2,
              ease: "easeInOut",
            }}
            className="block h-full w-1/3 bg-gradient-to-r from-transparent via-white/80 to-transparent"
          />
        </span>

        {/* Animated corner handles */}
        {CORNER_HANDLES.map((c, idx) => (
          <motion.span
            key={idx}
            aria-hidden
            variants={{
              hidden: { scale: 0, opacity: 0 },
              visible: {
                scale: 1,
                opacity: 1,
                x: 0,
                y: 0,
                transition: { type: "spring", stiffness: 420, damping: 22, delay: c.delay },
              },
              hover: {
                x: c.hx,
                y: c.hy,
                scale: 1.15,
                backgroundColor: "#ffffff",
                transition: { type: "spring", stiffness: 400, damping: 20 },
              },
            }}
            className={`pointer-events-none absolute h-2 w-2 bg-white/70 ${c.pos}`}
          />
        ))}

        <h2 className="relative flex flex-wrap justify-center gap-x-[0.28em] text-2xl font-semibold tracking-[-0.03em] text-[#FAFAFA] sm:text-3xl lg:text-4xl">
          {words.map((word, i) => (
            <motion.span
              key={`${word}-${i}`}
              variants={{
                hidden: { opacity: 0, y: 12, filter: "blur(4px)" },
                visible: {
                  opacity: 1,
                  y: 0,
                  filter: "blur(0px)",
                  transition: {
                    duration: 0.45,
                    delay: 0.12 + i * 0.07,
                    ease: [0.22, 1, 0.36, 1],
                  },
                },
              }}
            >
              {word}
            </motion.span>
          ))}
        </h2>
      </motion.div>

      {subtitle && (
        <motion.p
          variants={{
            hidden: { opacity: 0, y: 8 },
            visible: {
              opacity: 1,
              y: 0,
              transition: { duration: 0.45, delay: 0.42, ease: [0.22, 1, 0.36, 1] },
            },
          }}
          className="mt-4 max-w-md text-sm text-[#A1A1AA]"
        >
          {subtitle}
        </motion.p>
      )}
    </motion.div>
  );
}
