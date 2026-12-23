"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import Link from "next/link";
import Image from "next/image";
import { motion } from "framer-motion";
import {
  PenBox,
  LayoutDashboard,
  FileText,
  GraduationCap,
  ChevronDown,
  StarsIcon,
  Map,
  FileSearch,
  TrendingUp,
} from "lucide-react";
import { SignInButton, UserButton } from "@clerk/nextjs";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

const emptySubscribe = () => () => {};
const getClientSnapshot = () => true;
const getServerSnapshot = () => false;

const USER_BUTTON_APPEARANCE = {
  elements: {
    avatarBox: "w-8 h-8 ring-1 ring-white/15",
    userButtonPopoverCard: "shadow-2xl",
    userPreviewMainIdentifier: "font-semibold",
  },
};

/** Morphing floating navbar shell preserving the original auth & in-app items. */
export default function HeaderActions({ isSignedIn }) {
  const [scrolled, setScrolled] = useState(false);
  const [overlapped, setOverlapped] = useState(false);

  // Delay ClerkHostRenderer (UserButton) until after hydration so clerk.loaded
  // never introduces an unhydrated <div data-clerk-component="UserButton"> mid-pass.
  const isMounted = useSyncExternalStore(
    emptySubscribe,
    getClientSnapshot,
    getServerSnapshot
  );

  useEffect(() => {
    const onScroll = () => {
      setOverlapped(window.scrollY > 4);
      setScrolled(window.scrollY > 50);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const isPill = !isSignedIn && scrolled;

  return (
    <header className="pointer-events-none fixed inset-x-0 top-0 z-50 flex justify-center px-4 pt-4 print:hidden">
      {/* Smooth masked backdrop blur so content scrolling behind the navbar never clashes */}
      <div
        aria-hidden
        className={`pointer-events-none fixed inset-x-0 top-0 h-24 bg-gradient-to-b from-[#0A0A0A]/90 via-[#0A0A0A]/65 to-transparent backdrop-blur-md transition-opacity duration-300 [-webkit-mask-image:linear-gradient(to_bottom,black_55%,transparent)] [mask-image:linear-gradient(to_bottom,black_55%,transparent)] ${
          overlapped ? "opacity-100" : "opacity-0"
        }`}
      />
      <motion.nav
        layout
        transition={{ type: "spring", stiffness: 320, damping: 32 }}
        className={`pointer-events-auto relative flex items-center justify-between gap-4 transition-colors duration-300 ${
          isPill
            ? "w-full max-w-2xl rounded-full border border-white/10 bg-[#121212]/85 px-5 py-2.5 shadow-2xl backdrop-blur-md"
            : "w-full max-w-[1480px] rounded-none border border-transparent bg-transparent px-4 py-3 sm:px-6 lg:px-10"
        }`}
      >
        {/* Subtle fading bottom hairline when expanded at top; fades out on scroll */}
        <span
          aria-hidden
          className={`pointer-events-none absolute inset-x-4 bottom-0 h-px bg-gradient-to-r from-transparent via-white/[0.14] to-transparent transition-opacity duration-300 sm:inset-x-6 lg:inset-x-10 ${
            overlapped || isPill ? "opacity-0" : "opacity-100"
          }`}
        />
        <Link
          href={!isSignedIn ? "/" : "/dashboard"}
          className="flex shrink-0 items-center gap-2.5"
        >
          <Image
            src="/logo.png"
            alt="SensAI"
            width={140}
            height={28}
            loading="eager"
            className="h-7 w-auto object-contain"
          />
        </Link>

        <div className="flex shrink-0 items-center gap-2.5 md:gap-3">
          {isSignedIn ? (
            <>
              <Link
                href="/overview"
                className="hidden h-8 items-center gap-2 whitespace-nowrap rounded-lg border border-white/15 bg-[#121212]/90 px-3.5 text-sm font-medium text-[#FAFAFA] backdrop-blur-sm transition-colors hover:border-white/30 md:inline-flex"
              >
                <LayoutDashboard className="h-4 w-4 text-[#A1A1AA]" />
                <span>Overview</span>
              </Link>
              <Link
                href="/overview"
                aria-label="Workspace Overview"
                className="flex h-8 w-8 items-center justify-center rounded-lg border border-white/15 bg-[#121212]/90 text-[#FAFAFA] transition-colors hover:border-white/30 md:hidden"
              >
                <LayoutDashboard className="h-4 w-4" />
              </Link>

              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <button
                    type="button"
                    className="inline-flex h-8 cursor-pointer items-center gap-2 whitespace-nowrap rounded-lg bg-white px-3.5 text-sm font-medium text-[#0A0A0A] transition-colors hover:bg-neutral-200"
                  >
                    <StarsIcon className="h-3.5 w-3.5" />
                    <span className="hidden md:inline">Growth Tools</span>
                    <ChevronDown className="h-3.5 w-3.5 opacity-70" />
                  </button>
                </DropdownMenuTrigger>
                <DropdownMenuContent
                  align="end"
                  sideOffset={10}
                  className="w-52 rounded-xl border border-white/10 bg-[#121212]/95 p-1.5 text-[#FAFAFA] shadow-2xl backdrop-blur-md"
                >
                  <DropdownMenuItem
                    asChild
                    className="cursor-pointer rounded-lg px-2.5 py-2 text-sm text-[#D4D4D8] transition-colors hover:bg-white hover:text-[#0A0A0A] focus:bg-white focus:text-[#0A0A0A] data-[highlighted]:bg-white data-[highlighted]:text-[#0A0A0A] hover:[&_svg]:text-[#0A0A0A] focus:[&_svg]:text-[#0A0A0A] data-[highlighted]:[&_svg]:text-[#0A0A0A]"
                  >
                    <Link
                      href="/dashboard"
                      className="flex items-center gap-2.5"
                    >
                      <TrendingUp className="h-4 w-4 text-[#A1A1AA] transition-colors" />
                      Industry Insights
                    </Link>
                  </DropdownMenuItem>

                  <DropdownMenuItem
                    asChild
                    className="cursor-pointer rounded-lg px-2.5 py-2 text-sm text-[#D4D4D8] transition-colors hover:bg-white hover:text-[#0A0A0A] focus:bg-white focus:text-[#0A0A0A] data-[highlighted]:bg-white data-[highlighted]:text-[#0A0A0A] hover:[&_svg]:text-[#0A0A0A] focus:[&_svg]:text-[#0A0A0A] data-[highlighted]:[&_svg]:text-[#0A0A0A]"
                  >
                    <Link
                      href="/ai-cover-letter"
                      className="flex items-center gap-2.5"
                    >
                      <PenBox className="h-4 w-4 text-[#A1A1AA] transition-colors" />
                      Cover Letter
                    </Link>
                  </DropdownMenuItem>

                  <DropdownMenuItem
                    asChild
                    className="cursor-pointer rounded-lg px-2.5 py-2 text-sm text-[#D4D4D8] transition-colors hover:bg-white hover:text-[#0A0A0A] focus:bg-white focus:text-[#0A0A0A] data-[highlighted]:bg-white data-[highlighted]:text-[#0A0A0A] hover:[&_svg]:text-[#0A0A0A] focus:[&_svg]:text-[#0A0A0A] data-[highlighted]:[&_svg]:text-[#0A0A0A]"
                  >
                    <Link
                      href="/career-roadmap"
                      className="flex items-center gap-2.5"
                    >
                      <Map className="h-4 w-4 text-[#A1A1AA] transition-colors" />
                      Career Roadmap
                    </Link>
                  </DropdownMenuItem>

                  <DropdownMenuItem
                    asChild
                    className="cursor-pointer rounded-lg px-2.5 py-2 text-sm text-[#D4D4D8] transition-colors hover:bg-white hover:text-[#0A0A0A] focus:bg-white focus:text-[#0A0A0A] data-[highlighted]:bg-white data-[highlighted]:text-[#0A0A0A] hover:[&_svg]:text-[#0A0A0A] focus:[&_svg]:text-[#0A0A0A] data-[highlighted]:[&_svg]:text-[#0A0A0A]"
                  >
                    <Link
                      href="/interview"
                      className="flex items-center gap-2.5"
                    >
                      <GraduationCap className="h-4 w-4 text-[#A1A1AA] transition-colors" />
                      Interview Prep
                    </Link>
                  </DropdownMenuItem>

                  <DropdownMenuItem
                    asChild
                    className="cursor-pointer rounded-lg px-2.5 py-2 text-sm text-[#D4D4D8] transition-colors hover:bg-white hover:text-[#0A0A0A] focus:bg-white focus:text-[#0A0A0A] data-[highlighted]:bg-white data-[highlighted]:text-[#0A0A0A] hover:[&_svg]:text-[#0A0A0A] focus:[&_svg]:text-[#0A0A0A] data-[highlighted]:[&_svg]:text-[#0A0A0A]"
                  >
                    <Link
                      href="/resume"
                      className="flex items-center gap-2.5"
                    >
                      <FileText className="h-4 w-4 text-[#A1A1AA] transition-colors" />
                      Build Resume
                    </Link>
                  </DropdownMenuItem>

                  <DropdownMenuItem
                    asChild
                    className="cursor-pointer rounded-lg px-2.5 py-2 text-sm text-[#D4D4D8] transition-colors hover:bg-white hover:text-[#0A0A0A] focus:bg-white focus:text-[#0A0A0A] data-[highlighted]:bg-white data-[highlighted]:text-[#0A0A0A] hover:[&_svg]:text-[#0A0A0A] focus:[&_svg]:text-[#0A0A0A] data-[highlighted]:[&_svg]:text-[#0A0A0A]"
                  >
                    <Link
                      href="/resume-analyzer"
                      className="flex items-center gap-2.5"
                    >
                      <FileSearch className="h-4 w-4 text-[#A1A1AA] transition-colors" />
                      Resume Analyzer
                    </Link>
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>

              {isMounted ? (
                <UserButton
                  appearance={USER_BUTTON_APPEARANCE}
                  afterSignOutUrl="/"
                />
              ) : (
                <div
                  className="h-8 w-8 rounded-full bg-white/10 ring-1 ring-white/15"
                  aria-hidden="true"
                />
              )}
            </>
          ) : (
            <SignInButton>
              <button
                type="button"
                className="cursor-pointer whitespace-nowrap rounded-lg border border-white/15 bg-[#121212]/90 px-4 py-1.5 text-sm font-medium text-[#FAFAFA] backdrop-blur-sm transition-colors hover:border-white/30"
              >
                Sign In
              </button>
            </SignInButton>
          )}
        </div>
      </motion.nav>
    </header>
  );
}
