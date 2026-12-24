import { randomUUID } from "node:crypto";
import {
  AccessToken,
  AgentDispatchClient,
  RoomServiceClient,
  TwirpError,
} from "livekit-server-sdk";
import { auth } from "@clerk/nextjs/server";
import { z } from "zod";
import prisma from "@/lib/prisma";
import { livekitTokenLimiter, checkRateLimit, RateLimitError } from "@/lib/rate-limit";

const getEnv = (name) => process.env[name]?.trim();

const toApiHost = (url) => {
  if (url.startsWith("wss://")) return url.replace("wss://", "https://");
  if (url.startsWith("ws://"))  return url.replace("ws://", "http://");
  return url;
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

  const dbUser = await prisma.user.findUnique({
    where: { clerkUserId },
    select: { id: true, name: true },
  });
  if (!dbUser) {
    return Response.json(
      { success: false, error: "User not found" },
      { status: 401 }
    );
  }

  const serverUserId = dbUser.id;
  const serverUserName = dbUser.name ?? "Candidate";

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

  // ── LiveKit env ────────────────────────────────────────────────────────────
  const apiKey           = getEnv("LIVEKIT_API_KEY");
  const apiSecret        = getEnv("LIVEKIT_API_SECRET");
  const liveKitUrl       = getEnv("NEXT_PUBLIC_LIVEKIT_URL") || getEnv("LIVEKIT_URL");
  const liveKitAgentName = getEnv("LIVEKIT_AGENT_NAME");
  const liveKitApiHost   = liveKitUrl ? toApiHost(liveKitUrl) : undefined;

  if (!apiKey || !apiSecret || !liveKitUrl) {
    console.error("[livekit/token] Missing required LiveKit environment configuration");
    return Response.json(
      { success: false, error: "Voice interview service is not configured" },
      { status: 500 }
    );
  }

  let body;
  try {
    body = await request.json();
  } catch {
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

    const roomName =
      reqData.type === "interview" && dbInterview
        ? `interview-${dbInterview.id}-${Date.now()}`
        : `generate-${serverUserId}-${randomUUID()}`;

    const identity = `${serverUserId}-${Date.now()}`;

    const token = new AccessToken(apiKey, apiSecret, {
      identity,
      name: serverUserName,
      metadata: sessionMetadata,
      ttl: "30m",
    });

    token.addGrant({
      roomJoin:       true,
      room:           roomName,
      canPublish:     true,
      canSubscribe:   true,
      canPublishData: true,
    });

    if (liveKitAgentName && liveKitApiHost) {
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
        metadata: JSON.stringify({
          type: reqData.type,
          ...metadataPayload,
        }),
      });
    }

    return Response.json(
      {
        success: true,
        data: {
          token: await token.toJwt(),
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
