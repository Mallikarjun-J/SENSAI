import { clerkMiddleware, createRouteMatcher } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";

// ─── Explicit public route allowlist (everything else requires auth) ─────────
const isPublicRoute = createRouteMatcher([
  "/",
  "/sign-in(.*)",
  "/sign-up(.*)",
  "/privacy",
  "/terms",
  "/api/contact",
  "/api/inngest",
  "/api/uploadthing",
]);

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
    if (pathname.startsWith("/api/") || pathname.startsWith("/trpc/")) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    return redirectToSignIn();
  }

  return NextResponse.next();
});

export const config = {
  matcher: [
    // Skip Next.js internals and top-level public static assets only (so dynamic
    // routes like /resume/x.png still pass through authentication middleware).
    '/((?!_next/|[^/?]+\\.(?:html?|css|js(?!on)|mjs|jpe?g|webp|png|gif|svg|ttf|woff2?|ico|csv|docx?|xlsx?|zip|webmanifest)(?:\\?|$)).*)',
    // Always run for API routes
    '/(api|trpc)(.*)',
  ],
};