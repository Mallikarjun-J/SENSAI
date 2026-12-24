import "server-only";

import { Ratelimit } from "@upstash/ratelimit";
import redis from "./redis";

/**
 * Typed error thrown when any Upstash sliding-window rate limiter rejects a request.
 * Callers should check `error instanceof RateLimitError` instead of substring-matching messages.
 */
export class RateLimitError extends Error {
  constructor(message, { limit, remaining, reset, retryAfterSeconds } = {}) {
    super(message);
    this.name = "RateLimitError";
    this.status = 429;
    this.limit = limit;
    this.remaining = remaining;
    this.reset = reset;
    this.retryAfterSeconds = retryAfterSeconds;
  }
}

/**
 * Typed error thrown when the rate limiter cannot verify a request (Redis timeout/error).
 * Fail closed rather than silently bypassing limits on paid or public endpoints.
 */
export class RateLimitUnavailableError extends Error {
  constructor(message = "Rate limit service temporarily unavailable. Please try again shortly.") {
    super(message);
    this.name = "RateLimitUnavailableError";
    this.status = 503;
  }
}

/**
 * Resume Analysis - 5 analyses per hour per user.
 * Both PDF upload and builder analyses share this limit.
 */
export const resumeAnalysisLimiter = new Ratelimit({
  redis,
  limiter: Ratelimit.slidingWindow(5, "1 h"),
  prefix: "rl:resume-analysis",
  analytics: true,
});

/**
 * Roadmap Generation - 3 generations per hour per user.
 * Roadmaps are very expensive (multiple Gemini calls per generation).
 */
export const roadmapGenerationLimiter = new Ratelimit({
  redis,
  limiter: Ratelimit.slidingWindow(3, "1 h"),
  prefix: "rl:roadmap-gen",
  analytics: true,
});

/**
 * Cover Letter - 5 generations per hour per user.
 */
export const coverLetterLimiter = new Ratelimit({
  redis,
  limiter: Ratelimit.slidingWindow(5, "1 h"),
  prefix: "rl:cover-letter",
  analytics: true,
});

/**
 * Resume Import (PDF upload / URL parse / pasted text parse) - 5 per hour per user.
 */
export const resumeImportLimiter = new Ratelimit({
  redis,
  limiter: Ratelimit.slidingWindow(5, "1 h"),
  prefix: "rl:resume-import",
  analytics: true,
});

/**
 * Resume Section Enhancement (summary, experience, project, custom) - 20 per hour per user.
 */
export const resumeEnhanceLimiter = new Ratelimit({
  redis,
  limiter: Ratelimit.slidingWindow(20, "1 h"),
  prefix: "rl:resume-enhance",
  analytics: true,
});

/**
 * Skill Normalization (roadmap skill review modal) - 10 per hour per user.
 */
export const skillsNormalizeLimiter = new Ratelimit({
  redis,
  limiter: Ratelimit.slidingWindow(10, "1 h"),
  prefix: "rl:skills-norm",
  analytics: true,
});

/**
 * Roadmap Step Instructions - 20 per hour per user.
 */
export const roadmapInstructionsLimiter = new Ratelimit({
  redis,
  limiter: Ratelimit.slidingWindow(20, "1 h"),
  prefix: "rl:roadmap-instr",
  analytics: true,
});

/**
 * Interview AI (quiz gen, quiz tip, voice questions, JD questions, feedback) - 10 per hour per user.
 */
export const interviewAiLimiter = new Ratelimit({
  redis,
  limiter: Ratelimit.slidingWindow(10, "1 h"),
  prefix: "rl:interview-ai",
  analytics: true,
});

/**
 * Industry Insights Generation/Refresh - 5 per hour per user.
 */
export const insightsRefreshLimiter = new Ratelimit({
  redis,
  limiter: Ratelimit.slidingWindow(5, "1 h"),
  prefix: "rl:insights-refresh",
  analytics: true,
});

/**
 * LiveKit Token & Agent Dispatch - 10 sessions per hour per user.
 */
export const livekitTokenLimiter = new Ratelimit({
  redis,
  limiter: Ratelimit.slidingWindow(10, "1 h"),
  prefix: "rl:livekit-token",
  analytics: true,
});

/**
 * LiveKit End-Room - 20 calls per minute per user.
 */
export const livekitEndRoomLimiter = new Ratelimit({
  redis,
  limiter: Ratelimit.slidingWindow(20, "1 m"),
  prefix: "rl:livekit-end",
  analytics: true,
});

/**
 * UploadThing Resume PDF Upload - 10 uploads per hour per user.
 */
export const uploadResumeLimiter = new Ratelimit({
  redis,
  limiter: Ratelimit.slidingWindow(10, "1 h"),
  prefix: "rl:upload-resume",
  analytics: true,
});

/**
 * Public Contact Form - 5 submissions per 10 minutes per IP.
 */
export const contactIpLimiter = new Ratelimit({
  redis,
  limiter: Ratelimit.slidingWindow(5, "10 m"),
  prefix: "rl:contact-ip",
  analytics: false,
});

/**
 * Public Contact Form - 100 submissions per day globally (Resend quota safety net).
 */
export const contactGlobalLimiter = new Ratelimit({
  redis,
  limiter: Ratelimit.slidingWindow(100, "24 h"),
  prefix: "rl:contact-global",
  analytics: true,
});

/**
 * Helper: Check rate limit and throw a RateLimitError if exceeded.
 * @param {Ratelimit} limiter
 * @param {string} identifier - unique identifier (DB user id, Clerk user id, IP, or "global")
 * @param {string} label      - human-readable feature name for the error message
 * @param {string} [windowLabel="hour"] - window unit label for the error message
 */
const MAX_IDENTIFIER_LENGTH = 160;

export async function checkRateLimit(limiter, identifier, label, windowLabel = "hour") {
  if (typeof identifier !== "string") {
    throw new RateLimitUnavailableError("Invalid rate limit identifier.");
  }
  const safeIdentifier = identifier.trim();
  if (!safeIdentifier || safeIdentifier.length > MAX_IDENTIFIER_LENGTH) {
    throw new RateLimitUnavailableError("Invalid rate limit identifier.");
  }

  let result;
  try {
    result = await limiter.limit(safeIdentifier);
  } catch (err) {
    console.error("[rate-limit] Limiter check failed:", err?.name ?? "unknown");
    throw new RateLimitUnavailableError();
  }

  // @upstash/ratelimit resolves { success: true, reason: "timeout" } after 5s — fail closed.
  if (result?.reason === "timeout") {
    console.error("[rate-limit] Limiter timed out for:", label);
    throw new RateLimitUnavailableError();
  }

  if (!result || typeof result.success !== "boolean") {
    console.error("[rate-limit] Malformed limiter response for:", label);
    throw new RateLimitUnavailableError();
  }

  const { success, limit, remaining, reset } = result;
  if (!success) {
    const retryAfterSeconds = Number.isFinite(reset)
      ? Math.max(1, Math.ceil((reset - Date.now()) / 1000))
      : 60;
    const waitText =
      retryAfterSeconds >= 60
        ? `${Math.ceil(retryAfterSeconds / 60)} minute${Math.ceil(retryAfterSeconds / 60) === 1 ? "" : "s"}`
        : `${retryAfterSeconds} second${retryAfterSeconds === 1 ? "" : "s"}`;

    throw new RateLimitError(
      `You've reached the ${label} limit (${limit} per ${windowLabel}). ` +
        `Please try again in ${waitText}.`,
      { limit, remaining, reset, retryAfterSeconds }
    );
  }

  return { remaining };
}
