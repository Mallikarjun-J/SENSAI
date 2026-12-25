import { NextResponse } from "next/server";
import { auth } from "@clerk/nextjs/server";
import { z } from "zod";
import prisma from "@/lib/prisma";
import { generateStepInstructions } from "@/lib/server/roadmap-ai";
import {
  roadmapInstructionsLimiter,
  checkRateLimit,
  RateLimitError,
} from "@/lib/rate-limit";
import {
  getMediaType,
  InvalidContentLengthError,
  PayloadTooLargeError,
  readBoundedJson,
} from "@/lib/server/read-body";

export const maxDuration = 30;

const MAX_BODY_BYTES = 4 * 1024;
const CONTROL_AND_BIDI_RE =
  /[\x00-\x1f\x7f\u0080-\u009f\u00ad\u061c\u200b-\u200f\u2028\u2029\u202a-\u202e\u2060\u2066-\u2069\ufeff]/g;
const instructionsSchema = z.object({
  description: z
    .string()
    .trim()
    .max(300)
    .transform((s) => s.replace(CONTROL_AND_BIDI_RE, "").trim())
    .refine((s) => s.length > 0, { message: "Valid description is required" }),
});
const instructionsOutputSchema = z.array(z.string()).max(10);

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
    console.error("[roadmap/instructions] User lookup failed:", error?.code ?? error?.name ?? "unknown");
    return NextResponse.json({ error: "Service unavailable" }, { status: 503 });
  }
  if (!dbUser) return NextResponse.json({ error: "User not found" }, { status: 401 });

  if (getMediaType(req) !== "application/json") {
    return NextResponse.json({ error: "Content-Type must be application/json" }, { status: 415 });
  }

  let body;
  try {
    body = await readBoundedJson(req, MAX_BODY_BYTES);
  } catch (error) {
    if (error instanceof PayloadTooLargeError) {
      return NextResponse.json({ error: "Request payload too large" }, { status: 413 });
    }
    if (error instanceof InvalidContentLengthError) {
      return NextResponse.json({ error: "Invalid request payload" }, { status: 400 });
    }
    return NextResponse.json({ error: "Invalid JSON payload" }, { status: 400 });
  }

  const parsed = instructionsSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Valid description is required" }, { status: 400 });
  }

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

  try {
    const instructions = await generateStepInstructions(parsed.data.description);
    const validatedOutput = instructionsOutputSchema.safeParse(instructions);
    if (!validatedOutput.success) {
      return NextResponse.json({ error: "Generation failed" }, { status: 500 });
    }
    return NextResponse.json({ instructions: validatedOutput.data });
  } catch (error) {
    console.error("Instructions generation error:", error?.code ?? error?.name ?? "unknown");
    return NextResponse.json({ error: "Generation failed" }, { status: 500 });
  }
}
