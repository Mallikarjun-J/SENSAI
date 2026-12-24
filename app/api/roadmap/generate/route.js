import { randomUUID } from "node:crypto";
import { NextResponse } from "next/server";
import { auth } from "@clerk/nextjs/server";
import { z } from "zod";
import prisma from "@/lib/prisma";
import { generateRoadmap } from "@/lib/server/roadmap-ai";
import { createRoadmap } from "@/actions/roadmap";
import {
  roadmapGenerationLimiter,
  checkRateLimit,
  RateLimitError,
} from "@/lib/rate-limit";
import {
  getMediaType,
  InvalidContentLengthError,
  PayloadTooLargeError,
  readBoundedJson,
} from "@/lib/server/read-body";
import redis from "@/lib/redis";

// Vercel Pro / Node runtime timeout covering Gemini + bounded YouTube fetches
export const maxDuration = 120;

const MAX_BODY_BYTES = 16 * 1024;
// Must match MAX_ROADMAPS_PER_USER in actions/roadmap.js
const MAX_ROADMAPS_PER_USER = 20;
const CONTROL_AND_BIDI_RE =
  /[\x00-\x1f\x7f\u0080-\u009f\u00ad\u061c\u200b-\u200f\u2028\u2029\u202a-\u202e\u2060\u2066-\u2069\ufeff]/g;
const RELEASE_LOCK_LUA =
  "if redis.call('get', KEYS[1]) == ARGV[1] then return redis.call('del', KEYS[1]) else return 0 end";

const generateRoadmapSchema = z.object({
  career: z
    .string()
    .trim()
    .max(120)
    .transform((s) => s.replace(CONTROL_AND_BIDI_RE, "").trim())
    .refine((s) => s.replace(/['"]/g, "").trim().length > 0, {
      message: "Valid career name is required",
    }),
  skills: z
    .array(
      z
        .string()
        .trim()
        .max(60)
        .transform((s) => s.replace(CONTROL_AND_BIDI_RE, "").trim())
    )
    .max(30)
    .optional()
    .default([])
    .transform((arr) => arr.filter(Boolean)),
  experience: z
    .unknown()
    .optional()
    .transform((v) =>
      typeof v === "number" && Number.isFinite(v)
        ? Math.max(0, Math.min(60, Math.floor(v)))
        : 0
    ),
});

export async function POST(req) {
  const { userId } = await auth();
  if (!userId) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  let dbUser;
  try {
    dbUser = await prisma.user.findUnique({
      where: { clerkUserId: userId },
      select: { id: true },
    });
  } catch (error) {
    console.error("[roadmap/generate] User lookup failed:", error?.code ?? error?.name ?? "unknown");
    return NextResponse.json({ error: "Service unavailable" }, { status: 503 });
  }
  if (!dbUser) return NextResponse.json({ error: "User not found" }, { status: 401 });

  if (getMediaType(req) !== "application/json") {
    return NextResponse.json({ error: "Content-Type must be application/json" }, { status: 415 });
  }

  let rawBody;
  try {
    rawBody = await readBoundedJson(req, MAX_BODY_BYTES);
  } catch (error) {
    if (error instanceof PayloadTooLargeError) {
      return NextResponse.json({ error: "Request payload too large" }, { status: 413 });
    }
    if (error instanceof InvalidContentLengthError) {
      return NextResponse.json({ error: "Invalid request payload" }, { status: 400 });
    }
    return NextResponse.json({ error: "Invalid JSON payload" }, { status: 400 });
  }

  const parsed = generateRoadmapSchema.safeParse(rawBody);
  if (!parsed.success) {
    return NextResponse.json({ error: "Valid career name is required" }, { status: 400 });
  }
  const { career, skills, experience } = parsed.data;

  // ── Rate limit BEFORE expensive Gemini + YouTube calls ──────────────────────
  try {
    await checkRateLimit(roadmapGenerationLimiter, dbUser.id, "roadmap generation");
  } catch (error) {
    if (error instanceof RateLimitError) {
      return NextResponse.json(
        { error: error.message },
        { status: 429, headers: { "Retry-After": String(error.retryAfterSeconds ?? 60) } }
      );
    }
    console.error("[roadmap/generate] Rate limit check failed:", error?.name ?? "unknown");
    return NextResponse.json({ error: "Service unavailable" }, { status: 503 });
  }

  // ── Pre-check roadmap limit before lock + expensive Gemini/YouTube calls ───
  try {
    const roadmapCount = await prisma.roadmap.count({ where: { userId: dbUser.id } });
    if (roadmapCount >= MAX_ROADMAPS_PER_USER) {
      return NextResponse.json(
        { error: `Roadmap limit reached (max ${MAX_ROADMAPS_PER_USER})` },
        { status: 403 }
      );
    }
  } catch (error) {
    console.error("[roadmap/generate] Roadmap count failed:", error?.code ?? error?.name ?? "unknown");
    return NextResponse.json({ error: "Service unavailable" }, { status: 503 });
  }

  // ── Distributed lock with owner token: prevent duplicate concurrent runs ────
  const lockKey = `lock:roadmap-gen:${dbUser.id}`;
  const lockToken = randomUUID();
  let acquired = false;
  try {
    acquired = Boolean(await redis.set(lockKey, lockToken, { nx: true, ex: 240 }));
  } catch (error) {
    console.error("[roadmap/generate] Lock acquire failed:", error?.name ?? "unknown");
    return NextResponse.json({ error: "Service unavailable" }, { status: 503 });
  }

  if (!acquired) {
    return NextResponse.json(
      { error: "A roadmap is already being generated. Please wait for it to finish." },
      { status: 429 }
    );
  }

  try {
    const { projectName, phases, roadmapNodes } = await generateRoadmap(
      career,
      { skills, experience }
    );

    const { success, roadmapId, errorCode } = await createRoadmap({
      title: projectName,
      phases,
      roadmapNodes,
    });

    if (!success) {
      if (errorCode === "ROADMAP_LIMIT_REACHED") {
        return NextResponse.json(
          { error: `Roadmap limit reached (max ${MAX_ROADMAPS_PER_USER})` },
          { status: 403 }
        );
      }
      return NextResponse.json({ error: "Failed to save roadmap" }, { status: 500 });
    }

    return NextResponse.json({ success: true, roadmapId, title: projectName });
  } catch (error) {
    if (error instanceof RateLimitError) {
      return NextResponse.json(
        { error: error.message },
        { status: 429, headers: { "Retry-After": String(error.retryAfterSeconds ?? 60) } }
      );
    }
    console.error("Roadmap generation error:", error?.code ?? error?.name ?? "unknown");
    return NextResponse.json(
      { error: "Roadmap generation failed. Please try again." },
      { status: 500 }
    );
  } finally {
    try {
      await redis.eval(RELEASE_LOCK_LUA, [lockKey], [lockToken]);
    } catch (err) {
      console.warn("[roadmap/generate] Lock release failed:", err?.name ?? "unknown");
    }
  }
}
