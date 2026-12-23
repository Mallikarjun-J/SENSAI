"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image"
import { motion, AnimatePresence } from "framer-motion";
import { Menu, X } from "lucide-react";

/** Morphing Floating Navbar */
export default function LandingNavbar() {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 50);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <div className="pointer-events-none fixed inset-x-0 top-0 z-50 flex justify-center px-4 pt-4">
      <motion.nav
        layout
        transition={{ type: "spring", stiffness: 320, damping: 32 }}
        className={`pointer-events-auto flex items-center justify-between transition-colors duration-300 ${
        scrolled
          ? "w-full max-w-2xl rounded-full border border-white/10 bg-[#121212]/85 px-5 py-2.5 shadow-2xl backdrop-blur-md"
          : "w-full max-w-[1480px] rounded-none border border-transparent bg-transparent px-4 py-3 sm:px-6 lg:px-10"
        }`}
      >
        <Link href="/" className="flex items-center gap-2.5">
          <Image
              src="/logo.png"
              alt="SensAI"
              width={140}
              height={28}
              className="h-7 w-auto object-contain"
            />
        </Link>

        <div className="hidden items-center gap-7 md:flex">
          <a
            href="#features"
            className="text-sm text-[#A1A1AA] transition-colors hover:text-[#FAFAFA]"
          >
            Features
          </a>
          <a
            href="#workspace"
            className="text-sm text-[#A1A1AA] transition-colors hover:text-[#FAFAFA]"
          >
            Product Tour
          </a>
          <a
            href="#contact"
            className="text-sm text-[#A1A1AA] transition-colors hover:text-[#FAFAFA]"
          >
            Contact
          </a>
        </div>

        <div className="hidden items-center gap-3 md:flex">
          <AnimatePresence initial={false}>
            {!scrolled && (
              <motion.div
                initial={{ opacity: 0, width: 0 }}
                animate={{ opacity: 1, width: "auto" }}
                exit={{ opacity: 0, width: 0 }}
                className="overflow-hidden"
              >
                <Link
                  href="/sign-in"
                  className="px-3 py-1.5 text-sm text-[#A1A1AA] transition-colors hover:text-[#FAFAFA]"
                >
                  Sign In
                </Link>
              </motion.div>
            )}
          </AnimatePresence>
          <Link
            href="/sign-up"
            className="rounded-lg bg-white px-4 py-1.5 text-sm font-medium text-[#0A0A0A] transition-transform hover:scale-[1.02] active:scale-[0.98]"
          >
            Get Started
          </Link>
        </div>

        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          aria-label="Toggle menu"
          className="text-[#A1A1AA] hover:text-white md:hidden"
        >
          {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </motion.nav>

      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, y: -12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            className="pointer-events-auto absolute inset-x-4 top-20 rounded-2xl border border-white/10 bg-[#121212] p-5 shadow-2xl md:hidden"
          >
            <div className="flex flex-col gap-4">
              <a
                href="#features"
                onClick={() => setMobileOpen(false)}
                className="text-sm text-[#A1A1AA] hover:text-white"
              >
                Features
              </a>
              <a
                href="#workspace"
                onClick={() => setMobileOpen(false)}
                className="text-sm text-[#A1A1AA] hover:text-white"
              >
                Product Tour
              </a>
              <a
                href="#contact"
                onClick={() => setMobileOpen(false)}
                className="text-sm text-[#A1A1AA] hover:text-white"
              >
                Contact
              </a>
              <hr className="border-white/10" />
              <div className="flex flex-col gap-2.5">
                <Link
                  href="/sign-in"
                  className="rounded-lg border border-white/10 py-2 text-center text-sm text-[#FAFAFA]"
                >
                  Sign In
                </Link>
                <Link
                  href="/sign-up"
                  className="rounded-lg bg-white py-2 text-center text-sm font-medium text-[#0A0A0A]"
                >
                  Get Started
                </Link>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
