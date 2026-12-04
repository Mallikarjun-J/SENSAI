"use client";

import { useSyncExternalStore } from "react";
import Link from "next/link";
import {
  PenBox,
  LayoutDashboard,
  FileText,
  GraduationCap,
  ChevronDown,
  StarsIcon,
  Map,
  FileSearch,
} from "lucide-react";
import { SignInButton, UserButton } from "@clerk/nextjs";
import { Button } from "./ui/button";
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
    avatarBox: "w-10 h-10",
    userButtonPopoverCard: "shadow-xl",
    userPreviewMainIdentifier: "font-semibold",
  },
};

export default function HeaderActions({ isSignedIn }) {
  // Delay ClerkHostRenderer (UserButton) until after hydration so clerk.loaded
  // never introduces an unhydrated <div data-clerk-component="UserButton"> mid-pass.
  const isMounted = useSyncExternalStore(
    emptySubscribe,
    getClientSnapshot,
    getServerSnapshot
  );

  return (
    <div className="flex items-center space-x-2 md:space-x-4">
      {isSignedIn ? (
        <>
          <Button
            variant="outline"
            asChild
            className="hidden md:inline-flex items-center gap-2"
          >
            <Link href="/dashboard">
              <LayoutDashboard className="h-4 w-4" />
              Industry Insights
            </Link>
          </Button>
          <Button
            variant="ghost"
            asChild
            className="md:hidden w-10 h-10 p-0"
          >
            <Link href="/dashboard" aria-label="Industry Insights">
              <LayoutDashboard className="h-4 w-4" />
            </Link>
          </Button>

          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button className="flex items-center gap-2">
                <StarsIcon className="h-4 w-4" />
                <span className="hidden md:block">Growth Tools</span>
                <ChevronDown className="h-4 w-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-48 bg-black">
              <DropdownMenuItem asChild>
                <Link
                  href="/ai-cover-letter"
                  className="flex items-center gap-2"
                >
                  <PenBox className="h-4 w-4" />
                  Cover Letter
                </Link>
              </DropdownMenuItem>

              <DropdownMenuItem asChild>
                <Link
                  href="/career-roadmap"
                  className="flex items-center gap-2"
                >
                  <Map className="h-4 w-4" />
                  Career Roadmap
                </Link>
              </DropdownMenuItem>

              <DropdownMenuItem asChild>
                <Link href="/interview" className="flex items-center gap-2">
                  <GraduationCap className="h-4 w-4" />
                  Interview Prep
                </Link>
              </DropdownMenuItem>

              <DropdownMenuItem asChild>
                <Link href="/resume" className="flex items-center gap-2">
                  <FileText className="h-4 w-4" />
                  Build Resume
                </Link>
              </DropdownMenuItem>

              <DropdownMenuItem asChild>
                <Link
                  href="/resume-analyzer"
                  className="flex items-center gap-2"
                >
                  <FileSearch className="h-4 w-4" />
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
              className="w-10 h-10 rounded-full bg-white/10"
              aria-hidden="true"
            />
          )}
        </>
      ) : (
        <SignInButton>
          <Button variant="outline">Sign In</Button>
        </SignInButton>
      )}
    </div>
  );
}
