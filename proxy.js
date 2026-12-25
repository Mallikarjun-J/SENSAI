import { clerkMiddleware, createRouteMatcher } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";

// ─── Explicit public route allowlist (everything else requires auth) ─────────
const isPublicRoute = createRouteMatcher([
  "/",
  "/sign-in",
  "/sign-in/(.*)",
  "/sign-up",
  "/sign-up/(.*)",
  "/privacy",
  "/terms",
  "/api/contact",
  "/api/inngest",
  "/api/uploadthing",
  "/_vercel/(.*)",
]);

function getSafeReturnBackUrl(req) {
  const pathname = req.nextUrl.pathname;
  if (!pathname.startsWith("/") || pathname.startsWith("//") || pathname.includes("\\")) {
    return "/";
  }
  try {
    const resolved = new URL(pathname, req.nextUrl.origin);
    if (resolved.origin !== req.nextUrl.origin) return "/";
    return resolved.pathname;
  } catch {
    return "/";
  }
}

const authorizedParties = process.env.CLERK_AUTHORIZED_PARTIES?.trim()
  ? process.env.CLERK_AUTHORIZED_PARTIES.split(",")
      .map((party) => party.trim())
      .filter(Boolean)
  : [];

const clerkOptions = authorizedParties.length > 0 ? { authorizedParties } : {};

// ─── Middleware ───────────────────────────────────────────────────────────────
// Rate limiting is enforced per-route via Upstash Redis sliding-window limiters
// (lib/rate-limit.js) rather than an in-memory Map here.
export default clerkMiddleware(async (auth, req) => {
  if (isPublicRoute(req)) {
    return NextResponse.next();
  }

  const { userId, redirectToSignIn } = await auth();
  if (!userId) {
    const pathname = req.nextUrl.pathname;
    if (
      pathname === "/api" ||
      pathname.startsWith("/api/") ||
      pathname === "/trpc" ||
      pathname.startsWith("/trpc/")
    ) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    return redirectToSignIn({ returnBackUrl: getSafeReturnBackUrl(req) });
  }

  return NextResponse.next();
}, clerkOptions);

export const config = {
  matcher: [
    // Skip Next.js internals and top-level public static assets only (so dynamic
    // routes like /resume/x.png still pass through authentication middleware).
    '/((?!_next/|[^/?]+\\.(?:css|js(?!on)|mjs|jpe?g|webp|png|gif|svg|ttf|woff2?|ico|webmanifest)(?:\\?|$)).*)',
    // Always run for API routes
    '/(api|trpc)(.*)',
  ],
};