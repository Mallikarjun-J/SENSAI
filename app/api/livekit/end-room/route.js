import { RoomServiceClient, TwirpError } from "livekit-server-sdk";
import { auth } from "@clerk/nextjs/server";
import { z } from "zod";
import prisma from "@/lib/prisma";
import { livekitEndRoomLimiter, checkRateLimit, RateLimitError } from "@/lib/rate-limit";
import {
  getMediaType,
  InvalidContentLengthError,
  PayloadTooLargeError,
  readBoundedJson,
} from "@/lib/server/read-body";

const MAX_BODY_BYTES = 2 * 1024;
const getEnv = (name) => process.env[name]?.trim();

const parseLiveKitApiHost = (rawUrl) => {
  let parsed;
  try {
    parsed = new URL(rawUrl);
  } catch {
    return null;
  }
  const isProd = process.env.NODE_ENV === "production";
  if (parsed.protocol === "wss:") {
    return rawUrl.replace(/^wss:\/\//i, "https://");
  }
  if (parsed.protocol === "https:") {
    return rawUrl;
  }
  if (
    !isProd &&
    (parsed.protocol === "ws:" || parsed.protocol === "http:") &&
    (parsed.hostname === "localhost" || parsed.hostname === "127.0.0.1")
  ) {
    return parsed.protocol === "ws:"
      ? rawUrl.replace(/^ws:\/\//i, "http://")
      : rawUrl;
  }
  return null;
};

const UUID_PATTERN = "[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}";
const INTERVIEW_ROOM_RE = new RegExp(`^interview-(${UUID_PATTERN})-${UUID_PATTERN}$`);
const GENERATE_ROOM_RE = new RegExp(`^generate-(${UUID_PATTERN})-${UUID_PATTERN}$`);
const endRoomSchema = z.object({
  roomName: z.string().trim().min(1).max(160),
});

export async function POST(request) {
  const { userId: clerkUserId } = await auth();
  if (!clerkUserId) {
    return Response.json({ success: false, error: "Unauthorized" }, { status: 401 });
  }

  // Resolve the DB user so we have an internal userId for ownership checks
  let dbUser;
  try {
    dbUser = await prisma.user.findUnique({
      where: { clerkUserId },
      select: { id: true },
    });
  } catch (err) {
    console.error("[livekit/end-room] User lookup failed:", err?.code ?? err?.name ?? "unknown");
    return Response.json({ success: false, error: "Service unavailable" }, { status: 503 });
  }
  if (!dbUser) {
    return Response.json({ success: false, error: "User not found" }, { status: 401 });
  }

  try {
    await checkRateLimit(livekitEndRoomLimiter, dbUser.id, "room close", "minute");
  } catch (err) {
    if (err instanceof RateLimitError) {
      return Response.json(
        { success: false, error: err.message },
        { status: 429, headers: { "Retry-After": String(err.retryAfterSeconds ?? 60) } }
      );
    }
    console.error("[livekit/end-room] Rate limit check failed:", err?.name ?? "unknown");
    return Response.json({ success: false, error: "Service unavailable" }, { status: 503 });
  }

  const apiKey     = getEnv("LIVEKIT_API_KEY");
  const apiSecret  = getEnv("LIVEKIT_API_SECRET");
  const liveKitUrl = getEnv("NEXT_PUBLIC_LIVEKIT_URL") || getEnv("LIVEKIT_URL");
  const liveKitApiHost = liveKitUrl ? parseLiveKitApiHost(liveKitUrl) : null;

  if (!apiKey || !apiSecret || !liveKitApiHost) {
    return Response.json(
      { success: false, error: "LiveKit service is not configured" },
      { status: 500 }
    );
  }

  if (getMediaType(request) !== "application/json") {
    return Response.json(
      { success: false, error: "Content-Type must be application/json" },
      { status: 415 }
    );
  }

  let body;
  try {
    body = await readBoundedJson(request, MAX_BODY_BYTES);
  } catch (err) {
    if (err instanceof PayloadTooLargeError) {
      return Response.json({ success: false, error: "Request payload too large" }, { status: 413 });
    }
    if (err instanceof InvalidContentLengthError) {
      return Response.json({ success: false, error: "Invalid request payload" }, { status: 400 });
    }
    return Response.json(
      { success: false, error: "Invalid JSON payload" },
      { status: 400 }
    );
  }

  const parsed = endRoomSchema.safeParse(body);
  if (!parsed.success) {
    return Response.json(
      { success: false, error: "Valid room name is required" },
      { status: 400 }
    );
  }

  const { roomName } = parsed.data;

  try {
    // ── F-010: Authorization - verify this room belongs to the calling user ──
    // User.id and Interview.id are both 36-char UUIDs in prisma/schema.prisma.
    const interviewMatch = roomName.match(INTERVIEW_ROOM_RE);
    const generateMatch  = roomName.match(GENERATE_ROOM_RE);

    if (interviewMatch) {
      const interviewId = interviewMatch[1];
      const interview = await prisma.interview.findFirst({
        where: { id: interviewId, userId: dbUser.id },
        select: { id: true },
      });
      if (!interview) {
        return Response.json({ success: false, error: "Forbidden" }, { status: 403 });
      }
    } else if (generateMatch) {
      const embeddedUserId = generateMatch[1];
      if (embeddedUserId !== dbUser.id) {
        return Response.json({ success: false, error: "Forbidden" }, { status: 403 });
      }
    } else {
      return Response.json({ success: false, error: "Forbidden" }, { status: 403 });
    }
    // ── End F-010 ─────────────────────────────────────────────────────────────

    const roomClient = new RoomServiceClient(liveKitApiHost, apiKey, apiSecret);
    await roomClient.deleteRoom(roomName);

    return Response.json({ success: true, message: "Room closed successfully" });
  } catch (err) {
    if (err instanceof TwirpError && err.code === "not_found") {
      return Response.json({ success: true, message: "Room already closed or deleted" });
    }

    console.error("[livekit/end-room] Failed:", err?.code ?? err?.name ?? "unknown");
    return Response.json(
      { success: false, error: "Failed to close room" },
      { status: 500 }
    );
  }
}
