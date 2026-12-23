import Link from "next/link";
import Image from "next/image";
import { ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import LandingFooter from "./landing-footer";

/** Clean dark monochrome shell for public legal pages, matching the landing theme */
export default function LegalLayout({ badge, title, subtitle, updatedAt, children }) {
  return (
    <div className="min-h-screen overflow-x-clip bg-[#0A0A0A] text-[#FAFAFA] selection:bg-white selection:text-[#0A0A0A]">
      {/* Minimal Top Bar */}
      <header className="border-b border-white/[0.08] bg-[#0A0A0A]/90 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-4xl items-center justify-between px-4">
          <Link href="/" className="flex items-center gap-2.5">
            <Image
              src="/logo.png"
              alt="SensAI"
              width={140}
              height={28}
              className="h-7 w-auto object-contain"
            />
          </Link>

          <Button
            variant="outline"
            size="sm"
            asChild
            className="w-fit gap-1.5 border-white/15 bg-white/[0.04] text-zinc-300 hover:bg-white/10 hover:text-white"
          >
            <Link href="/">
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>Back to Home</span>
            </Link>
          </Button>
        </div>
      </header>

      {/* Main Content */}
      <main className="mx-auto max-w-4xl px-4 py-16 sm:py-20">
        <div className="border-b border-white/[0.08] pb-10">
          <div className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-[#111113] px-3 py-1 text-[11px] font-medium text-[#A1A1AA]">
            <span>{badge}</span>
          </div>
          <h1 className="mt-4 text-3xl font-semibold tracking-[-0.03em] text-[#FAFAFA] sm:text-5xl">
            {title}
          </h1>
          <p className="mt-3 max-w-2xl text-sm leading-relaxed text-[#A1A1AA] sm:text-base">
            {subtitle}
          </p>
          <p className="mt-4 font-mono text-[11px] text-[#71717A]">
            Last updated: {updatedAt}
          </p>
        </div>

        <div className="mt-10 space-y-6">{children}</div>

        <div className="mt-12 flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-white/[0.08] bg-[#111113] p-6">
          <div>
            <p className="text-sm font-semibold text-[#FAFAFA]">
              Questions about these terms or your data?
            </p>
            <p className="mt-1 text-xs text-[#A1A1AA]">
              Reach out directly through the contact form and we&apos;ll follow up by email.
            </p>
          </div>
          <Link
            href="/#contact"
            className="rounded-lg bg-white px-4 py-2 text-xs font-medium text-[#0A0A0A] transition-transform hover:scale-[1.02] active:scale-[0.98]"
          >
            Contact Support
          </Link>
        </div>
      </main>

      <LandingFooter />
    </div>
  );
}
