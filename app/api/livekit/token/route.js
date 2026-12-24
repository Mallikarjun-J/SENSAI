import { randomUUID } from "node:crypto";
import {
  AccessToken,
  AgentDispatchClient,
  RoomServiceClient,
  TrackSource,
  TwirpError,
} from "livekit-server-sdk";
import { auth } from "@clerk/nextjs/server";
import { z } from "zod";
import prisma from "@/lib/prisma";
import { livekitTokenLimiter, checkRateLimit, RateLimitError } from "@/lib/rate-limit";
import {
  getMediaType,
  InvalidContentLengthError,
  PayloadTooLargeError,
  readBoundedJson,
} from "@/lib/server/read-body";

const MAX_BODY_BYTES = 4 * 1024;
const MAX_METADATA_BYTES = 16 * 1024;
const getEnv = (name) => process.env[name]?.trim();

const parseLiveKitApiHost = (rawUrl) => {
  let parsed;
  try {
    parsed = new URL(rawUrl);
  } catch {
    return null;
  }
  const isProd = process.env.NODE_ENV === "production";
  if (isProd && parsed.protocol !== "wss:" && parsed.protocol !== "https:") {
    return null;
  }
  if (!isProd && !["wss:", "ws:", "https:", "http:"].includes(parsed.protocol)) {
    return null;
  }
  if (parsed.protocol === "wss:") return rawUrl.replace(/^wss:\/\//i, "https://");
  if (parsed.protocol === "ws:") return rawUrl.replace(/^ws:\/\//i, "http://");
  return rawUrl;
};

// User.id and Interview.id are both 36-char UUIDs in prisma/schema.prisma
const tokenRequestSchema = z.discriminatedUnion("type", [
  z.object({
    type: z.literal("interview"),
    interviewId: z.string().uuid(),
  }),
  z.object({
    type: z.literal("generate"),
  }),
]);

export async function POST(request) {
  // ── Auth check ─────────────────────────────────────────────────────────────
  // userId and userName MUST come from the server session - never from the
  // client body.
  const { userId: clerkUserId } = await auth();
  if (!clerkUserId) {
    return Response.json(
      { success: false, error: "Unauthorized" },
      { status: 401 }
    );
  }

  let dbUser;
  try {
    dbUser = await prisma.user.findUnique({
      where: { clerkUserId },
      select: { id: true, name: true },
    });
  } catch (err) {
    console.error("[livekit/token] User lookup failed:", err?.code ?? err?.name ?? "unknown");
    return Response.json(
      { success: false, error: "Service unavailable" },
      { status: 503 }
    );
  }
  if (!dbUser) {
    return Response.json(
      { success: false, error: "User not found" },
      { status: 401 }
    );
  }

  const serverUserId = dbUser.id;
  const serverUserName = dbUser.name ?? "Candidate";

  // ── LiveKit env (fail closed if agent name or TLS host is missing) ─────────
  const apiKey           = getEnv("LIVEKIT_API_KEY");
  const apiSecret        = getEnv("LIVEKIT_API_SECRET");
  const liveKitUrl       = getEnv("NEXT_PUBLIC_LIVEKIT_URL") || getEnv("LIVEKIT_URL");
  const liveKitAgentName = getEnv("LIVEKIT_AGENT_NAME");
  const liveKitApiHost   = liveKitUrl ? parseLiveKitApiHost(liveKitUrl) : null;

  if (!apiKey || !apiSecret || !liveKitUrl || !liveKitAgentName || !liveKitApiHost) {
    console.error("[livekit/token] Missing or insecure LiveKit environment configuration");
    return Response.json(
      { success: false, error: "Voice interview service is not configured" },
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

  const parsed = tokenRequestSchema.safeParse(body);
  if (!parsed.success) {
    return Response.json(
      { success: false, error: "Invalid interview session request" },
      { status: 400 }
    );
  }

  // ── Rate limit: 10 LiveKit sessions per hour per user ──────────────────────
  try {
    await checkRateLimit(livekitTokenLimiter, serverUserId, "voice interview session");
  } catch (err) {
    if (err instanceof RateLimitError) {
      return Response.json(
        { success: false, error: err.message },
        { status: 429, headers: { "Retry-After": String(err.retryAfterSeconds ?? 60) } }
      );
    }
    console.error("[livekit/token] Rate limit check failed:", err?.name ?? "unknown");
    return Response.json(
      { success: false, error: "Service unavailable" },
      { status: 503 }
    );
  }

  try {
    const reqData = parsed.data;
    let dbInterview = null;

    if (reqData.type === "interview") {
      dbInterview = await prisma.interview.findFirst({
        where: { id: reqData.interviewId, userId: serverUserId },
        select: {
          id: true,
          role: true,
          level: true,
          techstack: true,
          questions: true,
        },
      });
      if (!dbInterview) {
        return Response.json(
          { success: false, error: "Interview not found" },
          { status: 404 }
        );
      }
    }

    // All prompt-driving metadata comes strictly from DB / server session
    const metadataPayload = {
      interviewId: dbInterview?.id ?? null,
      questions:   dbInterview?.questions ?? [],
      userId:      serverUserId,
      userName:    serverUserName,
      role:        dbInterview?.role ?? null,
      level:       dbInterview?.level ?? null,
      techstack:   dbInterview?.techstack ?? [],
    };

    const sessionMetadata = JSON.stringify({
      mode: reqData.type,
      ...metadataPayload,
    });
    const dispatchMetadata = JSON.stringify({
      type: reqData.type,
      ...metadataPayload,
    });

    if (
      Buffer.byteLength(sessionMetadata, "utf8") > MAX_METADATA_BYTES ||
      Buffer.byteLength(dispatchMetadata, "utf8") > MAX_METADATA_BYTES
    ) {
      return Response.json(
        { success: false, error: "Interview metadata exceeds allowed size" },
        { status: 400 }
      );
    }

    const roomName =
      reqData.type === "interview" && dbInterview
        ? `interview-${dbInterview.id}-${randomUUID()}`
        : `generate-${serverUserId}-${randomUUID()}`;

    const identity = `${serverUserId}-${randomUUID()}`;

    // Omit metadata from the client JWT; pass only via room/dispatch metadata
    const token = new AccessToken(apiKey, apiSecret, {
      identity,
      name: serverUserName,
      ttl: "30m",
    });

    token.addGrant({
      roomJoin:          true,
      room:              roomName,
      canPublish:        true,
      canPublishSources: [TrackSource.MICROPHONE],
      canSubscribe:      true,
      canPublishData:    false,
    });

    // Sign JWT before creating room/dispatch so signing failure leaves no orphan room
    const jwt = await token.toJwt();

    const roomClient = new RoomServiceClient(liveKitApiHost, apiKey, apiSecret);
    try {
      await roomClient.createRoom({
        name: roomName,
        metadata: sessionMetadata,
        emptyTimeout: 120,
        maxParticipants: 2,
      });
    } catch (error) {
      if (!(error instanceof TwirpError) || error.code !== "already_exists") {
        throw error;
      }
      await roomClient.updateRoomMetadata(roomName, sessionMetadata);
    }

    const dispatchClient = new AgentDispatchClient(liveKitApiHost, apiKey, apiSecret);
    await dispatchClient.createDispatch(roomName, liveKitAgentName, {
      metadata: dispatchMetadata,
    });

    return Response.json(
      {
        success: true,
        data: {
          token: jwt,
          url:   liveKitUrl,
          roomName,
        },
      },
      { status: 200 }
    );
  } catch (error) {
    console.error("Failed to create LiveKit token:", error?.code ?? error?.name ?? "unknown");
    return Response.json(
      { success: false, error: "Unable to create LiveKit token" },
      { status: 500 }
    );
  }
}
