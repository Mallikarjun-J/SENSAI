import { randomUUID } from "node:crypto";
import { NextResponse } from "next/server";
import { auth } from "@clerk/nextjs/server";
import prisma from "@/lib/prisma";
import { generateRoadmap } from "@/lib/server/roadmap-ai";
import { createRoadmap } from "@/actions/roadmap";
import {
  roadmapGenerationLimiter,
  checkRateLimit,
  RateLimitError,
} from "@/lib/rate-limit";
import redis from "@/lib/redis";

const RELEASE_LOCK_LUA =
  "if redis.call('get', KEYS[1]) == ARGV[1] then return redis.call('del', KEYS[1]) else return 0 end";

export async function POST(req) {
  const { userId } = await auth();
  if (!userId) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const dbUser = await prisma.user.findUnique({
    where: { clerkUserId: userId },
    select: { id: true },
  });
  if (!dbUser) return NextResponse.json({ error: "User not found" }, { status: 401 });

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
    acquired = Boolean(await redis.set(lockKey, lockToken, { nx: true, ex: 180 }));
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
    const body = await req.json();
    const career = typeof body?.career === "string" ? body.career.trim() : "";
    const skills = Array.isArray(body?.skills)
      ? body.skills.filter((s) => typeof s === "string").map((s) => s.trim()).filter(Boolean).slice(0, 30)
      : [];
    const experience =
      typeof body?.experience === "number" && Number.isFinite(body.experience)
        ? Math.max(0, Math.min(60, Math.floor(body.experience)))
        : 0;

    if (!career || career.length > 120) {
      return NextResponse.json({ error: "Valid career name is required" }, { status: 400 });
    }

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
