import { randomUUID } from "node:crypto";
import { auth } from "@clerk/nextjs/server";
import { GoogleGenerativeAI } from "@google/generative-ai";
import { z } from "zod";
import prisma from "@/lib/prisma";
import redis from "@/lib/redis";
import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { AI_CONFIG } from "@/lib/ai-config";
import { hasPdfMagicBytes } from "@/lib/server/safe-fetch";
import { resumeImportLimiter, checkRateLimit, RateLimitError } from "@/lib/rate-limit";

const RESUME_LIMIT = 5;
const MAX_UPLOAD_BYTES = 4 * 1024 * 1024; // 4 MB
const MAX_REQUEST_BYTES = 5 * 1024 * 1024; // 5 MB multipart overhead cap
const RELEASE_LOCK_LUA =
  "if redis.call('get', KEYS[1]) == ARGV[1] then return redis.call('del', KEYS[1]) else return 0 end";

function safeOptionalHttpUrl(raw) {
  if (typeof raw !== "string") return "";
  const trimmed = raw.trim();
  if (!trimmed) return "";
  const candidate = /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`;
  try {
    const parsed = new URL(candidate);
    if (parsed.protocol !== "https:" && parsed.protocol !== "http:") return "";
    return parsed.toString();
  } catch {
    return "";
  }
}

const parsedResumeSchema = z.object({
  professionalSummary: z.string().max(4000).optional().default(""),
  skills: z.array(z.string().max(500)).max(50).optional().default([]),
  personalInfo: z
    .object({
      fullName: z.string().max(120).optional().default(""),
      profession: z.string().max(120).optional().default(""),
      email: z.string().max(254).optional().default(""),
      phone: z.string().max(40).optional().default(""),
      location: z.string().max(160).optional().default(""),
      links: z
        .array(
          z.object({
            label: z.string().max(80).optional().default(""),
            url: z.string().max(500).optional().default("").transform(safeOptionalHttpUrl),
          })
        )
        .max(20)
        .optional()
        .default([]),
    })
    .optional()
    .default({}),
  experience: z
    .array(
      z.object({
        company: z.string().max(160).optional().default(""),
        position: z.string().max(160).optional().default(""),
        startDate: z.string().max(60).optional().default(""),
        endDate: z.string().max(60).optional().default(""),
        description: z.string().max(4000).optional().default(""),
        isCurrent: z.boolean().optional().default(false),
      })
    )
    .max(30)
    .optional()
    .default([]),
  projects: z
    .array(
      z.object({
        name: z.string().max(160).optional().default(""),
        type: z.string().max(100).optional().default(""),
        description: z.string().max(4000).optional().default(""),
      })
    )
    .max(30)
    .optional()
    .default([]),
  education: z
    .array(
      z.object({
        institution: z.string().max(200).optional().default(""),
        degree: z.string().max(160).optional().default(""),
        field: z.string().max(160).optional().default(""),
        graduationDate: z.string().max(60).optional().default(""),
        gpa: z.string().max(40).optional().default(""),
      })
    )
    .max(20)
    .optional()
    .default([]),
});

const EXTRACT_PROMPT = `Extract resume data from this PDF and return ONLY strict JSON matching exactly this shape (no extra fields, no markdown, no backticks, no commentary):
{
  "professionalSummary": string,
  "skills": string[],
  "personalInfo": {
    "fullName": string, "profession": string, "email": string, "phone": string, "location": string,
    "links": [ { "label": string, "url": string } ]
  },
  "experience": [ { "company": string, "position": string, "startDate": string, "endDate": string, "description": string, "isCurrent": boolean } ],
  "projects": [ { "name": string, "type": string, "description": string } ],
  "education": [ { "institution": string, "degree": string, "field": string, "graduationDate": string, "gpa": string } ]
}

SKILLS RULES - this is critical:
- Group skills by category. Each element of "skills" must be ONE string in this exact format: "CategoryName: skill1, skill2, skill3"
- Common categories (use only relevant ones, infer from context): Languages, Web & Frameworks, Databases, AI / ML, DevOps & Cloud, Tools, Core Concepts
- Do NOT put individual skills as separate array items. Always group them.
- Example: ["Languages: Java, Python, C++", "Web & Frameworks: React, Next.js, Node.js", "Databases: MySQL, PostgreSQL, MongoDB"]

LINKS RULES:
- Put ALL social/professional links (LinkedIn, GitHub, Portfolio, personal website, etc.) in the "links" array as { "label": "LinkedIn", "url": "https://..." }
- There is no limit - include every link you find in the resume.
- Use empty array [] if no links found.

OTHER RULES:
- Use empty strings/arrays where information is not present.
- Return ONLY the JSON object, nothing else.`;

export async function POST(request) {
  let lockKey = null;
  const lockToken = randomUUID();
  let lockAcquired = false;

  try {
    // ── Auth ────────────────────────────────────────────────────────────────────
    const { userId: clerkUserId } = await auth();
    if (!clerkUserId)
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const user = await prisma.user.findUnique({
      where: { clerkUserId },
      select: { id: true },
    });
    if (!user)
      return NextResponse.json({ error: "User not found" }, { status: 401 });

    // ── Rate limit: 5 resume imports per hour per user ──────────────────────────
    try {
      await checkRateLimit(resumeImportLimiter, user.id, "resume import");
    } catch (err) {
      if (err instanceof RateLimitError) {
        return NextResponse.json(
          { error: err.message },
          { status: 429, headers: { "Retry-After": String(err.retryAfterSeconds ?? 60) } }
        );
      }
      return NextResponse.json({ error: "Service unavailable" }, { status: 503 });
    }

    // ── Guard request Content-Length before buffering multipart body ────────────
    const contentLengthHeader = request.headers.get("content-length");
    if (contentLengthHeader) {
      const declared = Number(contentLengthHeader);
      if (Number.isFinite(declared) && declared > MAX_REQUEST_BYTES) {
        return NextResponse.json(
          { error: "PDF file exceeds the 4 MB limit" },
          { status: 413 }
        );
      }
    }

    // ── Per-user lock prevents TOCTOU race on RESUME_LIMIT ──────────────────────
    lockKey = `lock:resume-import:${user.id}`;
    lockAcquired = Boolean(await redis.set(lockKey, lockToken, { nx: true, ex: 60 }));
    if (!lockAcquired) {
      return NextResponse.json(
        { error: "Another resume import is already in progress. Please wait." },
        { status: 429 }
      );
    }

    // ── Limit check ─────────────────────────────────────────────────────────────
    const count = await prisma.resume.count({ where: { userId: user.id } });
    if (count >= RESUME_LIMIT)
      return NextResponse.json(
        { error: `Resume limit reached (max ${RESUME_LIMIT})` },
        { status: 400 }
      );

    // ── Read & strictly validate file from FormData ─────────────────────────────
    const formData = await request.formData();
    const file = formData.get("file");
    const rawTitle = formData.get("title");
    const title = typeof rawTitle === "string" ? rawTitle.trim().slice(0, 120) : "";

    if (!file || !(file instanceof File))
      return NextResponse.json({ error: "No PDF file provided" }, { status: 400 });

    if (file.size === 0)
      return NextResponse.json({ error: "Uploaded file is empty" }, { status: 400 });

    if (file.size > MAX_UPLOAD_BYTES)
      return NextResponse.json(
        { error: "PDF file exceeds the 4 MB limit" },
        { status: 413 }
      );

    const fileName = typeof file.name === "string" ? file.name.toLowerCase() : "";
    if (!fileName.endsWith(".pdf") || file.type !== "application/pdf")
      return NextResponse.json(
        { error: "Only PDF files are supported" },
        { status: 400 }
      );

    const bytes = await file.arrayBuffer();
    if (bytes.byteLength > MAX_UPLOAD_BYTES)
      return NextResponse.json(
        { error: "PDF file exceeds the 4 MB limit" },
        { status: 413 }
      );

    if (!hasPdfMagicBytes(bytes))
      return NextResponse.json(
        { error: "File contents are not a valid PDF" },
        { status: 400 }
      );

    const pdfBase64 = Buffer.from(bytes).toString("base64");

    // ── Gemini extraction ────────────────────────────────────────────────────────
    const { apiKey, model: modelName } = AI_CONFIG.resumeParser;
    const genAI = new GoogleGenerativeAI(apiKey);
    const model = genAI.getGenerativeModel({ model: modelName });
    const result = await model.generateContent({
      contents: [
        {
          role: "user",
          parts: [
            { inlineData: { mimeType: "application/pdf", data: pdfBase64 } },
            { text: EXTRACT_PROMPT },
          ],
        },
      ],
      generationConfig: { temperature: 0.1, maxOutputTokens: 8192 },
    });

    const raw = result.response.text();
    const cleaned = raw
      .replace(/^```json\s*/i, "")
      .replace(/^```\s*/i, "")
      .replace(/\s*```$/i, "")
      .trim();

    // Parse JSON and fail loudly with 422 rather than creating an empty resume
    let rawParsed = null;
    try {
      rawParsed = JSON.parse(cleaned);
    } catch {
      const match = cleaned.match(/\{[\s\S]*\}/);
      if (match) {
        try {
          rawParsed = JSON.parse(match[0]);
        } catch {
          rawParsed = null;
        }
      }
    }

    if (!rawParsed || typeof rawParsed !== "object") {
      return NextResponse.json(
        { error: "Could not extract structured data from this PDF." },
        { status: 422 }
      );
    }

    const validated = parsedResumeSchema.safeParse(rawParsed);
    if (!validated.success) {
      return NextResponse.json(
        { error: "Extracted resume data failed validation. Please try another PDF." },
        { status: 422 }
      );
    }

    const parsed = validated.data;

    // ── Atomic count check + create resume in DB ────────────────────────────────
    const resume = await prisma.$transaction(async (tx) => {
      const latestCount = await tx.resume.count({ where: { userId: user.id } });
      if (latestCount >= RESUME_LIMIT) {
        return null;
      }
      const derivedTitle =
        title ||
        (parsed.personalInfo?.fullName
          ? `${parsed.personalInfo.fullName}'s Resume`.slice(0, 120)
          : "Imported Resume");

      return tx.resume.create({
        data: {
          userId: user.id,
          title: derivedTitle,
          professionalSummary: parsed.professionalSummary,
          skills: parsed.skills,
          personalInfo: {
            ...parsed.personalInfo,
            links: parsed.personalInfo.links.filter((l) => l.url),
          },
          experience: parsed.experience,
          projects: parsed.projects,
          education: parsed.education,
        },
      });
    });

    if (!resume) {
      return NextResponse.json(
        { error: `Resume limit reached (max ${RESUME_LIMIT})` },
        { status: 400 }
      );
    }

    revalidatePath("/resume");
    return NextResponse.json({ resumeId: resume.id });
  } catch (err) {
    console.error("[parse-resume-pdf]", err?.code ?? err?.name ?? "unknown");
    return NextResponse.json(
      { error: "Failed to parse PDF. Please try again." },
      { status: 500 }
    );
  } finally {
    if (lockAcquired && lockKey) {
      try {
        await redis.eval(RELEASE_LOCK_LUA, [lockKey], [lockToken]);
      } catch (err) {
        console.warn("[parse-resume-pdf] Lock release failed:", err?.name ?? "unknown");
      }
    }
  }
}
