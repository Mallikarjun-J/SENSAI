"use server";

import { auth } from "@clerk/nextjs/server";
import prisma from "@/lib/prisma";
import { industries } from "@/data/industries";

const DAY_MS = 24 * 60 * 60 * 1000;
const HEATMAP_WEEKS = 10;
const HEATMAP_DAYS = HEATMAP_WEEKS * 7;

function parseIndustry(slug) {
  if (!slug) return { industry: "", sub: "" };
  for (const ind of industries) {
    for (const sub of ind.subIndustries) {
      const subSlug = sub.toLowerCase().replace(/ /g, "-");
      if (slug === `${ind.id}-${subSlug}`) {
        return { industry: ind.name, sub };
      }
    }
  }
  const parts = slug.split("-");
  return {
    industry: parts[0]
      ? parts[0].charAt(0).toUpperCase() + parts[0].slice(1)
      : slug,
    sub: parts
      .slice(1)
      .map((p) => p.charAt(0).toUpperCase() + p.slice(1))
      .join(" "),
  };
}

function toDayKey(date) {
  const d = new Date(date);
  const y = d.getUTCFullYear();
  const m = String(d.getUTCMonth() + 1).padStart(2, "0");
  const day = String(d.getUTCDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

function getRoadmapStats(roadmap) {
  const nodes = Array.isArray(roadmap?.roadmapNodes) ? roadmap.roadmapNodes : [];
  const phases = Array.isArray(roadmap?.phases) ? roadmap.phases : [];
  const completedRaw = Array.isArray(roadmap?.completedSteps)
    ? roadmap.completedSteps
    : [];

  const stepNodes = nodes.filter((n) => n && n.isStep);
  const completedSet = new Set(completedRaw.map(String));

  let totalSteps = 0;
  let completedSteps = 0;
  let nextStepTitle = null;

  if (stepNodes.length > 0) {
    totalSteps = stepNodes.length;
    const validIds = new Set(stepNodes.map((n) => String(n.id)));
    completedSteps = [...completedSet].filter((id) => validIds.has(id)).length;
    const firstPending = stepNodes.find((n) => !completedSet.has(String(n.id)));
    nextStepTitle = firstPending?.title || null;
  } else if (phases.length > 0) {
    totalSteps = phases.reduce(
      (sum, phase) => sum + (Array.isArray(phase?.steps) ? phase.steps.length : 0),
      0
    );
    completedSteps = Math.min(totalSteps, completedSet.size);
  }

  const phaseNodes = nodes.filter((n) => n && n.isPhase);
  const totalPhases = phaseNodes.length || phases.length || 0;
  let currentPhase = 0;
  if (totalPhases > 0 && totalSteps > 0) {
    const ratio = completedSteps / totalSteps;
    currentPhase =
      completedSteps >= totalSteps
        ? totalPhases
        : Math.max(1, Math.min(totalPhases, Math.ceil(ratio * totalPhases)));
  }

  return {
    totalSteps,
    completedSteps,
    totalPhases,
    currentPhase,
    nextStepTitle,
  };
}

function findLowestAnalysisCategory(feedback) {
  if (!feedback || typeof feedback !== "object") return null;
  const candidates = [
    ["ATS", feedback.ATS?.score],
    ["Tone & Style", feedback.toneAndStyle?.score],
    ["Content", feedback.content?.score],
    ["Structure", feedback.structure?.score],
    ["Skills", feedback.skills?.score],
  ].filter(([, score]) => typeof score === "number" && Number.isFinite(score));

  if (candidates.length === 0) return null;
  candidates.sort((a, b) => a[1] - b[1]);
  return { name: candidates[0][0], score: Math.round(candidates[0][1]) };
}

function computeHeatmapAndStreak(timestamps, nowMs) {
  const counts = new Map();
  for (const ts of timestamps) {
    if (!ts) continue;
    const key = toDayKey(ts);
    counts.set(key, (counts.get(key) || 0) + 1);
  }

  const todayUtc = new Date(nowMs);
  todayUtc.setUTCHours(0, 0, 0, 0);
  const todayMs = todayUtc.getTime();

  const days = [];
  let activeDays = 0;
  for (let offset = HEATMAP_DAYS - 1; offset >= 0; offset--) {
    const d = new Date(todayMs - offset * DAY_MS);
    const key = toDayKey(d);
    const count = counts.get(key) || 0;
    if (count > 0) activeDays += 1;
    const level = count === 0 ? 0 : count === 1 ? 1 : count <= 3 ? 2 : 3;
    days.push({ dateKey: key, count, level });
  }

  // Current streak: start at today if active, otherwise yesterday so a morning check isn't 0
  let streakDays = 0;
  let cursorOffset = counts.get(toDayKey(todayMs)) ? 0 : 1;
  while (cursorOffset < 365) {
    const key = toDayKey(todayMs - cursorOffset * DAY_MS);
    if ((counts.get(key) || 0) > 0) {
      streakDays += 1;
      cursorOffset += 1;
    } else {
      break;
    }
  }

  return { days, activeDays, streakDays };
}

/**
 * Single read-only server action powering `/overview`.
 * Uses lean `select` projections across existing Prisma models — zero DB schema changes.
 */
export async function getWorkspaceOverview() {
  const { userId: clerkUserId } = await auth();
  if (!clerkUserId) throw new Error("Unauthorized");

  const user = await prisma.user.findUnique({
    where: { clerkUserId },
    select: {
      id: true,
      name: true,
      industry: true,
      experience: true,
    },
  });

  if (!user) throw new Error("User not found");

  const [
    resumes,
    analyses,
    latestDoneAnalysis,
    interviews,
    voiceFeedback,
    assessments,
    roadmaps,
    coverLetters,
    industryInsight,
  ] = await Promise.all([
    prisma.resume.findMany({
      where: { userId: user.id },
      orderBy: { updatedAt: "desc" },
      take: 100,
      select: { id: true, title: true, updatedAt: true, createdAt: true },
    }),
    prisma.resumeAnalysis.findMany({
      where: { userId: user.id },
      orderBy: { updatedAt: "desc" },
      take: 100,
      select: {
        id: true,
        companyName: true,
        jobTitle: true,
        status: true,
        overallScore: true,
        createdAt: true,
        updatedAt: true,
      },
    }),
    prisma.resumeAnalysis.findFirst({
      where: { userId: user.id, status: "DONE" },
      orderBy: { updatedAt: "desc" },
      select: { id: true, companyName: true, feedback: true },
    }),
    prisma.interview.findMany({
      where: { userId: user.id },
      orderBy: { createdAt: "desc" },
      take: 100,
      select: {
        id: true,
        role: true,
        level: true,
        type: true,
        finalized: true,
        createdAt: true,
        feedback: {
          where: { userId: user.id },
          orderBy: { createdAt: "desc" },
          take: 1,
          select: { id: true, totalScore: true, createdAt: true },
        },
      },
    }),
    prisma.voiceFeedback.findMany({
      where: { userId: user.id },
      orderBy: { createdAt: "desc" },
      take: 100,
      select: { totalScore: true, createdAt: true },
    }),
    prisma.assessment.findMany({
      where: { userId: user.id },
      orderBy: { createdAt: "desc" },
      take: 100,
      select: {
        id: true,
        category: true,
        quizScore: true,
        createdAt: true,
        updatedAt: true,
      },
    }),
    prisma.roadmap.findMany({
      where: { userId: user.id },
      orderBy: { updatedAt: "desc" },
      take: 100,
      select: {
        id: true,
        title: true,
        phases: true,
        roadmapNodes: true,
        completedSteps: true,
        createdAt: true,
        updatedAt: true,
      },
    }),
    prisma.coverLetter.findMany({
      where: { userId: user.id },
      orderBy: { updatedAt: "desc" },
      take: 100,
      select: {
        id: true,
        companyName: true,
        jobTitle: true,
        status: true,
        createdAt: true,
        updatedAt: true,
      },
    }),
    user.industry
      ? prisma.industryInsight.findUnique({
          where: { industry: user.industry },
          select: { lastUpdated: true, nextUpdate: true },
        })
      : Promise.resolve(null),
  ]);

  const nowMs = Date.now();
  const weekAgoMs = nowMs - 7 * DAY_MS;
  const monthAgoMs = nowMs - 30 * DAY_MS;

  // ── KPIs ───────────────────────────────────────────────────────────────────
  const activeResumes = resumes.length;
  const latestResumeUpdatedIso = resumes[0]?.updatedAt?.toISOString() ?? null;

  const practiceSessions = interviews.length + assessments.length;
  const sessionsThisWeek =
    interviews.filter((i) => i.createdAt.getTime() >= weekAgoMs).length +
    assessments.filter((a) => a.createdAt.getTime() >= weekAgoMs).length;

  const scorePoints = [
    ...analyses
      .filter((a) => a.status === "DONE" && typeof a.overallScore === "number")
      .map((a) => ({ score: a.overallScore, ms: a.updatedAt.getTime() })),
    ...voiceFeedback
      .filter((f) => typeof f.totalScore === "number")
      .map((f) => ({ score: f.totalScore, ms: f.createdAt.getTime() })),
    ...assessments
      .filter((a) => typeof a.quizScore === "number")
      .map((a) => ({ score: a.quizScore, ms: a.createdAt.getTime() })),
  ];

  const avgReadiness =
    scorePoints.length > 0
      ? Math.round(
          scorePoints.reduce((sum, p) => sum + p.score, 0) / scorePoints.length
        )
      : null;

  const recentScores = scorePoints.filter((p) => p.ms >= monthAgoMs);
  const olderScores = scorePoints.filter((p) => p.ms < monthAgoMs);
  let readinessDelta = null;
  if (recentScores.length > 0 && olderScores.length > 0) {
    const recentAvg =
      recentScores.reduce((sum, p) => sum + p.score, 0) / recentScores.length;
    const olderAvg =
      olderScores.reduce((sum, p) => sum + p.score, 0) / olderScores.length;
    readinessDelta = Math.round(recentAvg - olderAvg);
  }

  const roadmapStatsList = roadmaps.map((r) => ({
    roadmap: r,
    ...getRoadmapStats(r),
  }));
  const primaryRoadmap = roadmapStatsList[0] || null;
  const roadmapCompleted = roadmapStatsList.reduce(
    (sum, item) => sum + item.completedSteps,
    0
  );
  const roadmapTotal = roadmapStatsList.reduce(
    (sum, item) => sum + item.totalSteps,
    0
  );

  // ── Unified Activity Feed ──────────────────────────────────────────────────
  const rawActivity = [
    ...analyses.map((a) => {
      const statusMap = {
        DONE: { label: "Completed", tone: "emerald" },
        PROCESSING: { label: "Analyzing", tone: "amber" },
        PENDING: { label: "Pending", tone: "neutral" },
        ERROR: { label: "Needs Retry", tone: "red" },
      };
      const st = statusMap[a.status] || statusMap.PENDING;
      return {
        key: `analysis-${a.id}`,
        title: `${a.jobTitle} — ${a.companyName}`,
        subtitle:
          typeof a.overallScore === "number"
            ? `${Math.round(a.overallScore)} / 100 ATS`
            : "Resume evaluation",
        module: "Resume Analysis",
        status: st.label,
        statusTone: st.tone,
        href: `/resume-analyzer/${a.id}`,
        updatedAtMs: a.updatedAt.getTime(),
        updatedAtIso: a.updatedAt.toISOString(),
      };
    }),
    ...interviews.map((iv) => {
      const latestFb = iv.feedback?.[0] || null;
      const updated = latestFb?.createdAt ?? iv.createdAt;
      return {
        key: `interview-${iv.id}`,
        title: iv.role,
        subtitle: latestFb
          ? `${Math.round(latestFb.totalScore)} / 100 Score`
          : `${iv.level} · ${iv.type}`,
        module: "Voice Interview",
        status: latestFb ? "Feedback Ready" : iv.finalized ? "Ready" : "In Progress",
        statusTone: latestFb ? "neutral" : iv.finalized ? "emerald" : "amber",
        href: latestFb
          ? `/interview/voice/${iv.id}/feedback`
          : `/interview/voice/${iv.id}`,
        updatedAtMs: updated.getTime(),
        updatedAtIso: updated.toISOString(),
      };
    }),
    ...roadmapStatsList.map(({ roadmap, completedSteps, totalSteps }) => {
      const isDone = totalSteps > 0 && completedSteps >= totalSteps;
      return {
        key: `roadmap-${roadmap.id}`,
        title: roadmap.title,
        subtitle:
          totalSteps > 0
            ? `${completedSteps} / ${totalSteps} steps`
            : "Career path",
        module: "Career Roadmap",
        status: isDone ? "Completed" : "In Progress",
        statusTone: isDone ? "emerald" : "amber",
        href: `/career-roadmap/${roadmap.id}`,
        updatedAtMs: roadmap.updatedAt.getTime(),
        updatedAtIso: roadmap.updatedAt.toISOString(),
      };
    }),
    ...coverLetters.map((cl) => {
      const isDone = cl.status?.toLowerCase() === "completed";
      return {
        key: `cover-${cl.id}`,
        title: `${cl.jobTitle} — ${cl.companyName}`,
        subtitle: isDone ? "Tailored letter" : "Draft saved",
        module: "Cover Letter",
        status: isDone ? "Ready" : "Draft",
        statusTone: isDone ? "emerald" : "neutral",
        href: `/ai-cover-letter/${cl.id}`,
        updatedAtMs: cl.updatedAt.getTime(),
        updatedAtIso: cl.updatedAt.toISOString(),
      };
    }),
    ...assessments.map((quiz) => ({
      key: `quiz-${quiz.id}`,
      title: `${quiz.category} Quiz`,
      subtitle: `${Math.round(quiz.quizScore)}% score`,
      module: "Mock Quiz",
      status: "Completed",
      statusTone: "emerald",
      href: `/interview/mock/${quiz.id}`,
      updatedAtMs: quiz.createdAt.getTime(),
      updatedAtIso: quiz.createdAt.toISOString(),
    })),
  ];

  rawActivity.sort((a, b) => b.updatedAtMs - a.updatedAtMs);
  const activity = rawActivity.slice(0, 25).map(({ updatedAtMs: _unused, ...item }) => {
    void _unused;
    return item;
  });

  // Search items include resumes as well so ⌘K finds drafts right away
  const searchItems = [
    ...activity.map((item) => ({
      key: item.key,
      title: item.title,
      subtitle: item.subtitle,
      module: item.module,
      href: item.href,
    })),
    ...resumes.slice(0, 15).map((r) => ({
      key: `resume-${r.id}`,
      title: r.title || "Untitled Resume",
      subtitle: "Resume draft",
      module: "Resume Builder",
      href: `/resume/builder/${r.id}`,
    })),
  ];

  // ── 10-Week Heatmap & Streak ───────────────────────────────────────────────
  const allTimestamps = [
    ...resumes.map((r) => r.updatedAt),
    ...analyses.map((a) => a.createdAt),
    ...interviews.map((i) => i.createdAt),
    ...voiceFeedback.map((f) => f.createdAt),
    ...assessments.map((a) => a.createdAt),
    ...roadmaps.map((r) => r.updatedAt),
    ...coverLetters.map((c) => c.updatedAt),
  ];
  const heatmap = computeHeatmapAndStreak(allTimestamps, nowMs);

  // ── Derived "This Week's Plan" (read-only smart next steps) ────────────────
  const plan = [];

  if (latestDoneAnalysis) {
    const lowestCat = findLowestAnalysisCategory(latestDoneAnalysis.feedback);
    plan.push({
      id: `plan-analysis-${latestDoneAnalysis.id}`,
      title: lowestCat
        ? `Lift ${lowestCat.name} (${lowestCat.score}/100) on ${latestDoneAnalysis.companyName} resume`
        : `Review analysis for ${latestDoneAnalysis.companyName}`,
      meta: "Analyzer · Suggested",
      href: `/resume-analyzer/${latestDoneAnalysis.id}`,
    });
  } else {
    plan.push({
      id: "plan-new-analysis",
      title: "Run your first ATS resume analysis",
      meta: "Analyzer · Quick win",
      href: "/resume-analyzer/new",
    });
  }

  if (interviews.filter((i) => i.createdAt.getTime() >= weekAgoMs).length === 0) {
    plan.push({
      id: "plan-voice",
      title: "Run a live AI voice interview round",
      meta: "Voice AI · This week",
      href: "/interview/voice/new",
    });
  }

  if (primaryRoadmap?.nextStepTitle) {
    plan.push({
      id: `plan-roadmap-${primaryRoadmap.roadmap.id}`,
      title: `Continue: ${primaryRoadmap.nextStepTitle}`,
      meta: `Roadmap · ${primaryRoadmap.completedSteps}/${primaryRoadmap.totalSteps} done`,
      href: `/career-roadmap/${primaryRoadmap.roadmap.id}`,
    });
  } else if (roadmaps.length === 0) {
    plan.push({
      id: "plan-new-roadmap",
      title: "Generate a personalized career roadmap",
      meta: "Roadmap · Recommended",
      href: "/career-roadmap/new",
    });
  }

  const draftCover = coverLetters.find(
    (cl) => cl.status?.toLowerCase() !== "completed"
  );
  if (draftCover) {
    plan.push({
      id: `plan-cover-${draftCover.id}`,
      title: `Finish cover letter for ${draftCover.companyName}`,
      meta: "Cover Letter · Draft",
      href: `/ai-cover-letter/${draftCover.id}`,
    });
  } else if (resumes.length === 0) {
    plan.push({
      id: "plan-new-resume",
      title: "Build your first structured resume",
      meta: "Builder · Start here",
      href: "/resume",
    });
  } else if (assessments.filter((a) => a.createdAt.getTime() >= weekAgoMs).length === 0) {
    plan.push({
      id: "plan-new-quiz",
      title: "Take a quick mock interview quiz",
      meta: "Mock Quiz · Practice",
      href: "/interview/mock",
    });
  }

  const { industry, sub } = parseIndustry(user.industry);
  const trackLabel = sub || industry || "Career Workspace";
  const firstName = user.name?.trim().split(/\s+/)[0] || "there";

  return {
    user: {
      firstName,
      industryLabel: industry,
      trackLabel,
    },
    weeklySync: {
      active: Boolean(industryInsight),
      lastUpdatedIso: industryInsight?.lastUpdated?.toISOString() ?? null,
    },
    kpis: {
      activeResumes,
      latestResumeUpdatedIso,
      practiceSessions,
      interviewCount: interviews.length,
      quizCount: assessments.length,
      sessionsThisWeek,
      avgReadiness,
      readinessDelta,
      scoredCount: scorePoints.length,
      roadmapCompleted,
      roadmapTotal,
      roadmapCurrentPhase: primaryRoadmap?.currentPhase ?? 0,
      roadmapTotalPhases: primaryRoadmap?.totalPhases ?? 0,
      roadmapCount: roadmaps.length,
    },
    activity,
    heatmap,
    plan: plan.slice(0, 4),
    searchItems,
  };
}
