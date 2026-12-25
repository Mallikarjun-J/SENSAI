"use server";

import { randomUUID } from "node:crypto";
import prisma from "@/lib/prisma";
import { auth } from "@clerk/nextjs/server";
import { generateAIInsights, isValidIndustrySlug } from "@/lib/server/dashboard-ai";
import {
  insightsRefreshLimiter,
  checkRateLimit,
  RateLimitError,
  RateLimitUnavailableError,
} from "@/lib/rate-limit";
import redis from "@/lib/redis";

const RELEASE_LOCK_LUA =
  "if redis.call('get', KEYS[1]) == ARGV[1] then return redis.call('del', KEYS[1]) else return 0 end";

export async function getIndustryInsights() {
  const { userId } = await auth();
  if (!userId) throw new Error("Unauthorized");

  const user = await prisma.user.findUnique({
    where: { clerkUserId: userId },
    include: {
      industryInsight: true,
    },
  });

  if (!user) throw new Error("User not found");
  if (!user.industry) {
    throw new Error("Please complete onboarding to select an industry");
  }
  const industry = user.industry.trim();
  if (!isValidIndustrySlug(industry)) {
    throw new Error("Invalid industry selection");
  }

  // If no insights exist, generate them
  if (!user.industryInsight) {
    await checkRateLimit(insightsRefreshLimiter, user.id, "industry insights");

    const lockKey = `lock:insights:${industry}`;
    const lockToken = randomUUID();
    let acquired = false;
    let lockError = false;
    try {
      acquired = Boolean(await redis.set(lockKey, lockToken, { nx: true, ex: 60 }));
    } catch (err) {
      lockError = true;
      console.warn("[dashboard] Insights lock acquire failed:", err?.name ?? "unknown");
    }

    if (!acquired) {
      const existing = await prisma.industryInsight.findUnique({ where: { industry } });
      if (existing) return existing;
      throw new Error(
        lockError
          ? "Industry insights are temporarily unavailable. Please try again shortly."
          : "Industry insights are currently being generated. Please try again shortly."
      );
    }

    try {
      // Re-check DB after acquiring lock in case a concurrent run just finished
      const existing = await prisma.industryInsight.findUnique({ where: { industry } });
      if (existing) return existing;

      const insights = await generateAIInsights(industry);

      // F-009: Destructure only the known schema fields - never spread the raw AI
      // object into Prisma, as a prompt-injection attack could add arbitrary keys.
      const {
        salaryRanges,
        growthRate,
        demandLevel,
        topSkills,
        marketOutlook,
        keyTrends,
        recommendedSkills,
      } = insights;

      const industryInsight = await prisma.industryInsight.upsert({
        where: { industry },
        create: {
          industry,
          salaryRanges,
          growthRate,
          demandLevel,
          topSkills,
          marketOutlook,
          keyTrends,
          recommendedSkills,
          nextUpdate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
        },
        update: {},
      });

      return industryInsight;
    } catch (error) {
      if (error instanceof RateLimitError || error instanceof RateLimitUnavailableError) {
        throw error;
      }
      if (error?.code === "P2002") {
        const existing = await prisma.industryInsight.findUnique({ where: { industry } });
        if (existing) return existing;
      }
      console.error("[dashboard] Failed to generate industry insights:", error?.code ?? error?.name ?? "unknown");
      throw new Error("Failed to load industry insights. Please try again later.");
    } finally {
      try {
        await redis.eval(RELEASE_LOCK_LUA, [lockKey], [lockToken]);
      } catch (err) {
        console.warn("[dashboard] Insights lock release failed:", err?.name ?? "unknown");
      }
    }
  }

  return user.industryInsight;
}