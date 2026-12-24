"use server";

import { auth } from "@clerk/nextjs/server";
import prisma from "@/lib/prisma";
import { z } from "zod";
import { cachedQuery, invalidateCache, cacheKeys } from "@/lib/db-cache";
import { assertId, isValidId, isSafeHttpUrl } from "@/lib/validation";

const roadmapResourceLinkSchema = z.object({
  title: z.string().max(200),
  url: z.string().max(1000).refine((v) => !v || isSafeHttpUrl(v), { message: "Invalid resource URL" }),
  description: z.string().max(500).optional(),
  thumbnail: z
    .string()
    .max(1000)
    .refine((v) => !v || isSafeHttpUrl(v), { message: "Invalid thumbnail URL" })
    .optional(),
});

const roadmapPhaseSchema = z.object({
  number: z.number().finite().int().min(0).max(50),
  name: z.string().max(200),
  steps: z
    .array(
      z.object({
        title: z.string().max(200),
        description: z.string().max(1000).optional().default(""),
      })
    )
    .max(20),
});

const roadmapNodeSchema = z.object({
  id: z.string().min(1).max(80),
  title: z.string().max(200),
  description: z.string().max(1000).optional(),
  x: z.number().finite().min(-20_000).max(20_000).optional(),
  y: z.number().finite().min(-20_000).max(20_000).optional(),
  level: z.number().finite().int().min(0).max(20).optional(),
  category: z.string().max(60).optional(),
  connections: z.array(z.string().max(80)).max(20).optional(),
  isPhase: z.boolean().optional(),
  isStep: z.boolean().optional(),
  phaseNumber: z.number().finite().int().min(0).max(50).nullable().optional(),
  stepNumber: z.number().finite().int().min(0).max(50).nullable().optional(),
  isLeft: z.boolean().optional(),
  keyTopics: z.array(z.string().max(200)).max(10).optional(),
  resources: z
    .object({
      aiSummary: z.string().max(1000).optional(),
      youtubeVideos: z.array(roadmapResourceLinkSchema).max(10).optional(),
      searchResults: z.array(roadmapResourceLinkSchema).max(10).optional(),
    })
    .optional(),
});

const createRoadmapSchema = z.object({
  title: z.string().trim().min(1).max(120),
  phases: z.array(roadmapPhaseSchema).min(1).max(10),
  roadmapNodes: z.array(roadmapNodeSchema).min(1).max(60),
});

const completedStepsSchema = z.array(z.string().trim().min(1).max(80)).max(100);
// Must match MAX_ROADMAPS_PER_USER in app/api/roadmap/generate/route.js
const MAX_ROADMAPS_PER_USER = 20;

// ─── Auth Helper ──────────────────────────────────────────────────────────────

async function getDbUser() {
  const { userId: clerkUserId } = await auth();
  if (!clerkUserId) throw new Error("Unauthorized");
  const user = await prisma.user.findUnique({ where: { clerkUserId } });
  if (!user) throw new Error("User not found");
  return user;
}

// ─── Public Actions ───────────────────────────────────────────────────────────

/**
 * Save a generated roadmap to the database.
 */
export async function createRoadmap(input) {
  const user = await getDbUser();

  const parsed = createRoadmapSchema.safeParse(input);
  if (!parsed.success) {
    return { success: false, error: "Invalid roadmap payload" };
  }

  try {
    let result = null;
    for (let attempt = 0; attempt < 2; attempt++) {
      try {
        result = await prisma.$transaction(
          async (tx) => {
            const existingCount = await tx.roadmap.count({
              where: { userId: user.id },
            });
            if (existingCount >= MAX_ROADMAPS_PER_USER) {
              return { limitReached: true };
            }
            const roadmap = await tx.roadmap.create({
              data: {
                userId: user.id,
                title: parsed.data.title,
                phases: parsed.data.phases,
                roadmapNodes: parsed.data.roadmapNodes,
                completedSteps: [],
              },
              select: { id: true },
            });
            return { limitReached: false, roadmapId: roadmap.id };
          },
          { isolationLevel: "Serializable" }
        );
        break;
      } catch (err) {
        if (err?.code === "P2034" && attempt === 0) continue;
        throw err;
      }
    }

    if (result?.limitReached) {
      return {
        success: false,
        errorCode: "ROADMAP_LIMIT_REACHED",
        error: `Roadmap limit reached (max ${MAX_ROADMAPS_PER_USER})`,
      };
    }

    await invalidateCache(cacheKeys.roadmaps(user.id)).catch((err) => {
      console.warn("[roadmap] Cache invalidation failed:", err?.name ?? "unknown");
    });
    return { success: true, roadmapId: result.roadmapId };
  } catch (error) {
    console.error("Error creating roadmap:", error?.code ?? error?.name ?? "unknown");
    return { success: false };
  }
}

/**
 * Get all roadmaps for the current user.
 */
export async function getRoadmapsByUser() {
  const user = await getDbUser();
  try {
    return await cachedQuery({
      key: cacheKeys.roadmaps(user.id),
      ttl: 5 * 60, // 5 minutes
      fn: async () => {
        const roadmaps = await prisma.roadmap.findMany({
          where: { userId: user.id },
          orderBy: { createdAt: "desc" },
          take: 50,
        });
        return roadmaps.map((r) => ({
          ...r,
          createdAt: r.createdAt.toISOString(),
          updatedAt: r.updatedAt.toISOString(),
        }));
      },
    });
  } catch (error) {
    console.error("Error fetching roadmaps:", error?.code ?? error?.name ?? "unknown");
    return [];
  }
}

/**
 * Get a single roadmap by ID (ownership verified).
 */
export async function getRoadmapById(id) {
  const user = await getDbUser();
  if (!isValidId(id)) return null;
  try {
    const roadmap = await prisma.roadmap.findFirst({
      where: { id, userId: user.id },
    });
    if (!roadmap) return null;
    return {
      ...roadmap,
      createdAt: roadmap.createdAt.toISOString(),
      updatedAt: roadmap.updatedAt.toISOString(),
    };
  } catch (error) {
    console.error("Error fetching roadmap:", error?.code ?? error?.name ?? "unknown");
    return null;
  }
}

/**
 * Persist the set of completed step IDs for a roadmap.
 */
export async function updateCompletedSteps(id, completedSteps) {
  const user = await getDbUser();
  const safeId = assertId(id, "roadmapId");
  const parsedSteps = completedStepsSchema.safeParse(completedSteps);
  if (!parsedSteps.success) {
    return { success: false };
  }
  try {
    const dedupedSteps = [...new Set(parsedSteps.data)];
    const updated = await prisma.roadmap.updateMany({
      where: { id: safeId, userId: user.id },
      data: { completedSteps: dedupedSteps },
    });
    if (updated.count !== 1) {
      return { success: false };
    }
    await invalidateCache(cacheKeys.roadmaps(user.id)).catch((err) => {
      console.warn("[roadmap] Cache invalidation failed:", err?.name ?? "unknown");
    });
    return { success: true };
  } catch (error) {
    console.error("Error updating completed steps:", error?.code ?? error?.name ?? "unknown");
    return { success: false };
  }
}

/**
 * Delete a roadmap (ownership verified).
 */
export async function deleteRoadmap(id) {
  const user = await getDbUser();
  const safeId = assertId(id, "roadmapId");
  try {
    const deleted = await prisma.roadmap.deleteMany({ where: { id: safeId, userId: user.id } });
    if (deleted.count !== 1) {
      return { success: false };
    }
    await invalidateCache(cacheKeys.roadmaps(user.id)).catch((err) => {
      console.warn("[roadmap] Cache invalidation failed:", err?.name ?? "unknown");
    });
    return { success: true };
  } catch (error) {
    console.error("Error deleting roadmap:", error?.code ?? error?.name ?? "unknown");
    return { success: false };
  }
}
