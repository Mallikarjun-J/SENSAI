"use server";

import { auth } from "@clerk/nextjs/server";
import prisma from "@/lib/prisma";
import { cachedQuery, invalidateCache, cacheKeys } from "@/lib/db-cache";
import { assertId, isValidId } from "@/lib/validation";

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
export async function createRoadmap({ title, phases, roadmapNodes }) {
  const user = await getDbUser();

  try {
    const roadmap = await prisma.roadmap.create({
      data: {
        userId: user.id,
        title,
        phases,
        roadmapNodes,
        completedSteps: [],
      },
    });
    // ── Invalidate roadmap list cache so next page load shows new roadmap ────────
    await invalidateCache(cacheKeys.roadmaps(user.id));
    return { success: true, roadmapId: roadmap.id };
  } catch (error) {
    console.error("Error creating roadmap:", error);
    return { success: false };
  }
}

/**
 * Get all roadmaps for the current user.
 */
export async function getRoadmapsByUser() {
  const user = await getDbUser();
  return cachedQuery({
    key: cacheKeys.roadmaps(user.id),
    ttl: 5 * 60, // 5 minutes
    fn: async () => {
      try {
        const roadmaps = await prisma.roadmap.findMany({
          where: { userId: user.id },
          orderBy: { createdAt: "desc" },
        });
        return roadmaps.map((r) => ({
          ...r,
          createdAt: r.createdAt.toISOString(),
          updatedAt: r.updatedAt.toISOString(),
        }));
      } catch (error) {
        console.error("Error fetching roadmaps:", error);
        return [];
      }
    },
  });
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
    console.error("Error fetching roadmap:", error);
    return null;
  }
}

/**
 * Persist the set of completed step IDs for a roadmap.
 */
export async function updateCompletedSteps(id, completedSteps) {
  const user = await getDbUser();
  const safeId = assertId(id, "roadmapId");
  try {
    await prisma.roadmap.updateMany({
      where: { id: safeId, userId: user.id },
      data: { completedSteps },
    });
    await invalidateCache(cacheKeys.roadmaps(user.id));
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
    await prisma.roadmap.deleteMany({ where: { id: safeId, userId: user.id } });
    await invalidateCache(cacheKeys.roadmaps(user.id));
    return { success: true };
  } catch (error) {
    console.error("Error deleting roadmap:", error?.code ?? error?.name ?? "unknown");
    return { success: false };
  }
}
