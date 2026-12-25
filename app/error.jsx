"use client";

import { useEffect } from "react";
import Link from "next/link";
import { AlertCircle } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function ErrorPage({ error, reset }) {
  useEffect(() => {
    console.error("Unhandled route error:", error);
  }, [error]);

  return (
    <div className="flex min-h-screen items-center justify-center bg-[#0A0A0A] px-4 text-center text-white">
      <div className="w-full max-w-md rounded-xl border border-white/15 bg-white/[0.03] p-8 shadow-2xl">
        <div className="mx-auto mb-4 flex h-11 w-11 items-center justify-center rounded-full border border-white/15 bg-white/[0.06] text-zinc-200">
          <AlertCircle className="h-5 w-5" />
        </div>
        <h2 className="mb-2 text-xl font-bold text-white">
          Something went wrong
        </h2>
        <p className="mb-6 text-sm leading-relaxed text-muted-foreground">
          We couldn&apos;t load this page right now. Please try again.
        </p>
        <div className="flex items-center justify-center gap-3">
          <Button
            type="button"
            onClick={() => reset()}
            className="cursor-pointer rounded-md bg-white text-black hover:bg-white/90"
          >
            Try again
          </Button>
          <Button
            asChild
            variant="outline"
            className="rounded-md border-white/15 bg-transparent text-white hover:bg-white/10 hover:text-white"
          >
            <Link href="/">Return Home</Link>
          </Button>
        </div>
      </div>
    </div>
  );
}
