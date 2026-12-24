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

const MAX_BODY_BYTES = 16 * 1024;
const RELEASE_LOCK_LUA =
  "if redis.call('get', KEYS[1]) == ARGV[1] then return redis.call('del', KEYS[1]) else return 0 end";

const generateRoadmapSchema = z.object({
  career: z
    .string()
    .trim()
    .max(120)
    .transform((s) => s.replace(/[\x00-\x1f\x7f]/g, "").trim())
    .refine((s) => s.replace(/['"]/g, "").trim().length > 0, {
      message: "Valid career name is required",
    }),
  skills: z
    .array(z.string().trim().max(60))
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

    const { success, roadmapId, error: saveError } = await createRoadmap({
      title: projectName,
      phases,
      roadmapNodes,
    });

    if (!success) {
      return NextResponse.json(
        { error: saveError ?? "Failed to save roadmap" },
        { status: saveError?.includes("limit") ? 403 : 500 }
      );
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
