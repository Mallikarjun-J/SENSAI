"use server";

import prisma from "@/lib/prisma";
import { auth } from "@clerk/nextjs/server";
import { generateAIInsights } from "@/lib/server/dashboard-ai";
import { insightsRefreshLimiter, checkRateLimit } from "@/lib/rate-limit";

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

  // If no insights exist, generate them
  if (!user.industryInsight) {
    await checkRateLimit(insightsRefreshLimiter, user.id, "industry insights");
    const insights = await generateAIInsights(user.industry);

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
      where: { industry: user.industry },
      create: {
        industry: user.industry,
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
  }

  return user.industryInsight;
}