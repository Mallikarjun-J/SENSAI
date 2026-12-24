import { clerkMiddleware, createRouteMatcher } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";

// ─── Protected page routes (redirect to sign-in if not authed) ───────────────
const isProtectedRoute = createRouteMatcher([
  "/overview(.*)",
  "/dashboard(.*)",
  "/resume(.*)",
  "/resume-analyzer(.*)",
  "/career-roadmap(.*)",
  "/interview(.*)",
  "/ai-cover-letter(.*)",
  "/onboarding(.*)",
]);

// ─── Middleware ───────────────────────────────────────────────────────────────
// Rate limiting is enforced per-route via Upstash Redis sliding-window limiters
// (lib/rate-limit.js) rather than an in-memory Map here.
export default clerkMiddleware(async (auth, req) => {
  const { userId, redirectToSignIn } = await auth();

  if (!userId && isProtectedRoute(req)) {
    return redirectToSignIn();
  }

  return NextResponse.next();
});

export const config = {
  matcher: [
    // Skip Next.js internals and all static files
    '/((?!_next|[^?]*\\.(?:html?|css|js(?!on)|jpe?g|webp|png|gif|svg|ttf|woff2?|ico|csv|docx?|xlsx?|zip|webmanifest)).*)',
    // Always run for API routes
    '/(api|trpc)(.*)',
  ],
};