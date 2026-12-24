"use server";

import { auth } from "@clerk/nextjs/server";
import { revalidatePath } from "next/cache";
import prisma from "@/lib/prisma";
import { analyzeResumeWithGemini, analyzeResumeWithGeminiText } from "@/lib/resume-ai";
import { UTApi } from "uploadthing/server";
import { resumeAnalysisLimiter, checkRateLimit } from "@/lib/rate-limit";
import { cachedQuery, invalidateCache, cacheKeys } from "@/lib/db-cache";
import { z } from "zod";
import { assertTrustedUploadThingUrl } from "@/lib/server/safe-fetch";
import { assertId, isValidId } from "@/lib/validation";

const analysisMetaSchema = z.object({
  companyName: z.string().trim().min(1).max(150),
  jobTitle: z.string().trim().min(1).max(150),
  jobDescription: z.string().trim().max(10_000).optional().default(""),
});

// ─── Auth helper ──────────────────────────────────────────────────────────────

async function getDbUser() {
  const { userId: clerkUserId } = await auth();
  if (!clerkUserId) throw new Error("Unauthorized");
  const user = await prisma.user.findUnique({ where: { clerkUserId } });
  if (!user) throw new Error("User not found");
  return user;
}

// ─── Create analysis record (PENDING) ────────────────────────────────────────

export async function createResumeAnalysis({ companyName, jobTitle, jobDescription, resumeUrl, resumeKey }) {
  const user = await getDbUser();

  const parsedMeta = analysisMetaSchema.safeParse({ companyName, jobTitle, jobDescription });
  if (!parsedMeta.success) {
    throw new Error("Invalid job details for analysis");
  }
  const safeMeta = parsedMeta.data;

  if (!resumeUrl) {
    throw new Error("Resume is required");
  }

  let persistedResumeUrl = resumeUrl;
  let persistedResumeKey = resumeKey;

  if (resumeUrl !== "builder") {
    // F-001 / F-012: enforce HTTPS UploadThing host AND verify ownership + exact URL/key match
    const safeUrl = assertTrustedUploadThingUrl(resumeUrl);
    const safeResumeKey = assertId(resumeKey, "resumeKey");

    const ownedUpload = await prisma.uploadedFile.findFirst({
      where: {
        userId: user.id,
        key: safeResumeKey,
        url: safeUrl,
      },
      select: { id: true },
    });
    if (!ownedUpload) {
      throw new Error("Uploaded file not found or not owned by your account");
    }

    persistedResumeUrl = safeUrl;
    persistedResumeKey = safeResumeKey;
  } else {
    // F-005: for builder analyses, verify the resume belongs to this user
    const safeResumeKey = assertId(resumeKey, "resumeKey");
    const resume = await prisma.resume.findFirst({
      where: { id: safeResumeKey, userId: user.id },
      select: { id: true },
    });
    if (!resume) throw new Error("Resume not found");
    persistedResumeKey = safeResumeKey;
  }

  const analysis = await prisma.resumeAnalysis.create({
    data: {
      userId: user.id,
      companyName: safeMeta.companyName,
      jobTitle: safeMeta.jobTitle,
      jobDescription: safeMeta.jobDescription,
      resumeUrl: persistedResumeUrl,
      resumeKey: persistedResumeKey,
      status: "PENDING",
    },
  });

  return analysis;
}

// ─── Run Gemini analysis ──────────────────────────────────────────────────────

export async function analyzeResumeAction(analysisId) {
  const user = await getDbUser();
  const safeAnalysisId = assertId(analysisId, "analysisId");

  const analysis = await prisma.resumeAnalysis.findFirst({
    where: { id: safeAnalysisId, userId: user.id },
  });
  if (!analysis) throw new Error("Analysis not found");
  if (analysis.resumeUrl === "builder") {
    throw new Error("Builder analyses cannot be re-run via PDF analysis");
  }
  if (analysis.status !== "PENDING" && analysis.status !== "ERROR") {
    throw new Error("Analysis is already in progress or completed");
  }

  // ── Rate limit: 5 resume analyses per hour per user (after eligibility check) ─
  await checkRateLimit(resumeAnalysisLimiter, user.id, "resume analysis");

  // Atomic claim prevents concurrent duplicate Gemini runs and race overwrites.
  const claimed = await prisma.resumeAnalysis.updateMany({
    where: {
      id: safeAnalysisId,
      userId: user.id,
      status: { in: ["PENDING", "ERROR"] },
      resumeUrl: { not: "builder" },
    },
    data: { status: "PROCESSING" },
  });
  if (claimed.count !== 1) {
    throw new Error("Analysis is already in progress or completed");
  }
  await invalidateCache(cacheKeys.analyses(user.id));

  try {
    const feedback = await analyzeResumeWithGemini({
      userId: user.id,
      pdfUrl: analysis.resumeUrl,
      jobTitle: analysis.jobTitle,
      jobDescription: analysis.jobDescription,
    });

    await prisma.resumeAnalysis.updateMany({
      where: { id: safeAnalysisId, userId: user.id },
      data: {
        feedback,
        overallScore: feedback.overallScore,
        status: "DONE",
      },
    });

    await invalidateCache(cacheKeys.analyses(user.id));
    revalidatePath("/resume-analyzer");
    revalidatePath(`/resume-analyzer/${safeAnalysisId}`);

    return { success: true, analysisId: safeAnalysisId };
  } catch (error) {
    console.error("[analyzeResumeAction] failed:", error?.code ?? error?.name ?? "unknown");
    await prisma.resumeAnalysis
      .updateMany({
        where: { id: safeAnalysisId, userId: user.id },
        data: { status: "ERROR" },
      })
      .catch(() => {});
    await invalidateCache(cacheKeys.analyses(user.id));
    throw new Error("Resume analysis failed. Please try again.");
  }
}

// ─── Get all analyses for current user ───────────────────────────────────────

export async function getResumeAnalyses() {
  const user = await getDbUser();

  return cachedQuery({
    key: cacheKeys.analyses(user.id),
    ttl: 5 * 60, // 5 minutes
    fn: async () => {
      const analyses = await prisma.resumeAnalysis.findMany({
        where: { userId: user.id },
        orderBy: { createdAt: "desc" },
        select: {
          id: true,
          companyName: true,
          jobTitle: true,
          resumeUrl: true,
          resumeKey: true,
          overallScore: true,
          status: true,
          createdAt: true,
          feedback: true,
        },
      });

      // For any builder analyses, fetch the resume title and template
      const builderResumeIds = analyses
        .filter((a) => a.resumeUrl === "builder" && a.resumeKey)
        .map((a) => a.resumeKey);

      let resumeMap = {};
      if (builderResumeIds.length > 0) {
        // F-005: scope resume lookup to the current user - prevents reading another
        // user's resume metadata by guessing/leaking a Resume.id.
        const resumes = await prisma.resume.findMany({
          where: { id: { in: builderResumeIds }, userId: user.id },
          select: { id: true, title: true, template: true },
        });
        resumeMap = Object.fromEntries(resumes.map((r) => [r.id, r]));
      }

      return analyses.map((a) => ({
        ...a,
        resumeTitle: resumeMap[a.resumeKey]?.title || (a.feedback?.resumeTitle ?? "SensAI Resume"),
        resumeTemplate: resumeMap[a.resumeKey]?.template || "Standard",
        createdAt: a.createdAt.toISOString(),
      }));
    },
  });
}

// ─── Get single analysis ──────────────────────────────────────────────────────

export async function getResumeAnalysis(id) {
  const user = await getDbUser();
  if (!isValidId(id)) return null;

  const analysis = await prisma.resumeAnalysis.findFirst({
    where: { id, userId: user.id },
  });

  if (!analysis) return null;

  let resumeTitle = null;
  let resumeTemplate = null;
  if (analysis.resumeUrl === "builder" && analysis.resumeKey) {
    const resume = await prisma.resume.findFirst({
      where: { id: analysis.resumeKey, userId: user.id },
      select: { title: true, template: true },
    });
    if (resume) {
      resumeTitle = resume.title;
      resumeTemplate = resume.template;
    }
  }

  return {
    ...analysis,
    resumeTitle: resumeTitle || (analysis.feedback?.resumeTitle ?? "SensAI Resume"),
    resumeTemplate: resumeTemplate || "Standard",
    createdAt: analysis.createdAt.toISOString(),
    updatedAt: analysis.updatedAt.toISOString(),
  };
}

// ─── Delete analysis ──────────────────────────────────────────────────────────

export async function deleteResumeAnalysis(id) {
  const user = await getDbUser();
  const safeId = assertId(id, "analysisId");

  // Fetch both resumeKey and resumeUrl so builder analyses (Resume.id) are never sent to UTApi
  const record = await prisma.resumeAnalysis.findFirst({
    where: { id: safeId, userId: user.id },
    select: { resumeKey: true, resumeUrl: true },
  });

  await prisma.resumeAnalysis.deleteMany({
    where: { id: safeId, userId: user.id },
  });

  // Delete from UploadThing CDN strictly when ownership is confirmed in uploaded_files
  // AND no sibling analysis still references the same key.
  if (record?.resumeKey && record.resumeUrl !== "builder") {
    const siblingCount = await prisma.resumeAnalysis.count({
      where: { userId: user.id, resumeKey: record.resumeKey },
    });
    if (siblingCount === 0) {
      const ownedFile = await prisma.uploadedFile.findFirst({
        where: { userId: user.id, key: record.resumeKey },
        select: { id: true, key: true },
      });
      if (ownedFile) {
        try {
          const utapi = new UTApi();
          const res = await utapi.deleteFiles([ownedFile.key]);
          if (res?.success !== false) {
            await prisma.uploadedFile.deleteMany({
              where: { id: ownedFile.id, userId: user.id },
            });
          } else {
            console.error("[deleteResumeAnalysis] UploadThing delete returned failure");
          }
        } catch (e) {
          console.error("[deleteResumeAnalysis] UploadThing delete failed:", e?.code ?? e?.name ?? "unknown");
        }
      }
    }
  }

  await invalidateCache(cacheKeys.analyses(user.id));
  revalidatePath("/resume-analyzer");
  return { success: true };
}

// ─── Helper: Convert Resume Builder JSON → plain text ────────────────────────

function resumeJsonToText(resume) {
  const lines = [];
  const hidden = new Set(resume.hiddenSections ?? resume.personalInfo?._hiddenSections ?? []);

  // Personal Info
  const p = resume.personalInfo ?? {};
  if (p.fullName) lines.push(`Name: ${p.fullName}`);
  if (p.profession) lines.push(`Profession: ${p.profession}`);
  if (p.email) lines.push(`Email: ${p.email}`);
  if (p.phone) lines.push(`Phone: ${p.phone}`);
  if (p.location) lines.push(`Location: ${p.location}`);
  if (Array.isArray(p.links) && p.links.length > 0) {
    lines.push("Links: " + p.links.map((l) => `${l.label}: ${l.url}`).join(" | "));
  }

  // Professional Summary
  if (!hidden.has("summary") && resume.professionalSummary) {
    lines.push("\nPROFESSIONAL SUMMARY");
    lines.push(resume.professionalSummary);
  }

  // Skills
  if (!hidden.has("skills") && Array.isArray(resume.skills) && resume.skills.length > 0) {
    lines.push("\nSKILLS");
    resume.skills.forEach((s) => lines.push(s));
  }

  // Experience
  if (!hidden.has("experience") && Array.isArray(resume.experience) && resume.experience.length > 0) {
    lines.push("\nWORK EXPERIENCE");
    resume.experience.forEach((exp) => {
      lines.push(
        `${exp.position || ""} at ${exp.company || ""} (${exp.startDate || ""}${exp.isCurrent ? " – Present" : exp.endDate ? ` – ${exp.endDate}` : ""})`
      );
      if (exp.description) lines.push(exp.description);
    });
  }

  // Education
  if (!hidden.has("education") && Array.isArray(resume.education) && resume.education.length > 0) {
    lines.push("\nEDUCATION");
    resume.education.forEach((edu) => {
      lines.push(
        `${edu.degree || ""} in ${edu.field || ""} - ${edu.institution || ""} (${edu.graduationDate || ""})`
      );
      if (edu.gpa) lines.push(`GPA: ${edu.gpa}`);
    });
  }

  // Projects
  if (!hidden.has("projects") && Array.isArray(resume.projects) && resume.projects.length > 0) {
    lines.push("\nPROJECTS");
    resume.projects.forEach((proj) => {
      lines.push(`${proj.name || ""}${proj.type ? ` (${proj.type})` : ""}${proj.link ? ` [Link: ${proj.link}]` : ""}`);
      if (proj.description) lines.push(proj.description);
    });
  }

  return lines.join("\n");
}

// ─── Analyze from Resume Builder (no PDF upload needed) ──────────────────────

export async function analyzeResumeFromBuilder({ resumeId, companyName, jobTitle, jobDescription }) {
  const user = await getDbUser();
  const safeResumeId = assertId(resumeId, "resumeId");

  const parsedMeta = analysisMetaSchema.safeParse({ companyName, jobTitle, jobDescription });
  if (!parsedMeta.success) {
    throw new Error("Invalid job details for analysis");
  }
  const safeMeta = parsedMeta.data;

  // Fetch the resume, verify ownership
  const resume = await prisma.resume.findFirst({
    where: { id: safeResumeId, userId: user.id },
  });
  if (!resume) throw new Error("Resume not found");

  // Convert JSON → text
  const resumeText = resumeJsonToText(resume);
  if (!resumeText.trim()) throw new Error("Resume appears to be empty. Please fill in your resume before analyzing.");

  // ── Rate limit: shared 5/hour limit with PDF analysis (after validation) ─────
  await checkRateLimit(resumeAnalysisLimiter, user.id, "resume analysis");

  // Run Gemini text analysis
  const feedback = await analyzeResumeWithGeminiText({
    userId: user.id,
    resumeText,
    jobTitle: safeMeta.jobTitle,
    jobDescription: safeMeta.jobDescription,
  });

  // Create + immediately complete the analysis record
  const analysis = await prisma.resumeAnalysis.create({
    data: {
      userId: user.id,
      companyName: safeMeta.companyName,
      jobTitle: safeMeta.jobTitle,
      jobDescription: safeMeta.jobDescription,
      resumeUrl: "builder",       // placeholder - no PDF
      resumeKey: safeResumeId,    // store builder resumeId here
      feedback,
      overallScore: feedback.overallScore,
      status: "DONE",
    },
  });

  revalidatePath("/resume-analyzer");
  await invalidateCache(cacheKeys.analyses(user.id));
  return { id: analysis.id };
}
