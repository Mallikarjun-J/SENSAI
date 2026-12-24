import { NextResponse } from "next/server";
import { auth } from "@clerk/nextjs/server";
import prisma from "@/lib/prisma";
import { generateStepInstructions } from "@/lib/server/roadmap-ai";
import {
  roadmapInstructionsLimiter,
  checkRateLimit,
  RateLimitError,
} from "@/lib/rate-limit";

export async function POST(req) {
  const { userId } = await auth();
  if (!userId) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const dbUser = await prisma.user.findUnique({
    where: { clerkUserId: userId },
    select: { id: true },
  });
  if (!dbUser) return NextResponse.json({ error: "User not found" }, { status: 401 });

  try {
    await checkRateLimit(roadmapInstructionsLimiter, dbUser.id, "step instructions");
  } catch (error) {
    if (error instanceof RateLimitError) {
      return NextResponse.json(
        { error: error.message },
        { status: 429, headers: { "Retry-After": String(error.retryAfterSeconds ?? 60) } }
      );
    }
    console.error("[roadmap/instructions] Rate limit check failed:", error?.name ?? "unknown");
    return NextResponse.json({ error: "Service unavailable" }, { status: 503 });
  }

  let body;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON payload" }, { status: 400 });
  }

  try {
    const description = typeof body?.description === "string" ? body.description.trim() : "";
    if (!description || description.length > 300) {
      return NextResponse.json({ error: "Valid description is required" }, { status: 400 });
    }

    const instructions = await generateStepInstructions(description);
    return NextResponse.json({ instructions });
  } catch (error) {
    console.error("Instructions generation error:", error?.code ?? error?.name ?? "unknown");
    return NextResponse.json({ error: "Generation failed" }, { status: 500 });
  }
}
