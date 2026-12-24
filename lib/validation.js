import { z } from "zod";

/**
 * Accepts non-empty CUID or UUID string IDs while rejecting Prisma filter objects
 * (e.g. `{ not: "" }`), null bytes, and oversized strings.
 */
export const safeIdSchema = z
  .string()
  .trim()
  .min(1)
  .max(128)
  .refine((v) => !v.includes("\0"), { message: "Invalid ID" });

export function assertId(value, label = "ID") {
  const parsed = safeIdSchema.safeParse(value);
  if (!parsed.success) {
    throw new Error(`Invalid ${label}`);
  }
  return parsed.data;
}

export function isValidId(value) {
  return safeIdSchema.safeParse(value).success;
}

/**
 * Parses a URL string strictly permitting `http:` or `https:`.
 * If `allowBareDomain` is true, bare hostnames like `linkedin.com/in/foo` are
 * accepted ONLY when they contain no scheme prefix (`:` before `/`).
 */
export function isSafeHttpUrl(raw, { allowBareDomain = false } = {}) {
  if (typeof raw !== "string") return false;
  const trimmed = raw.trim();
  if (!trimmed || trimmed.length > 1000) return false;

  const hasScheme = /^[a-zA-Z][a-zA-Z\d+\-.]*:/.test(trimmed);
  let candidate = trimmed;
  if (!hasScheme) {
    if (!allowBareDomain || /\s/.test(trimmed) || !/^[\w-]+(\.[\w-]+)+([/?#].*)?$/.test(trimmed)) {
      return false;
    }
    candidate = `https://${trimmed}`;
  }

  try {
    const parsed = new URL(candidate);
    if (parsed.protocol !== "https:" && parsed.protocol !== "http:") return false;
    if (!parsed.hostname || !parsed.hostname.includes(".")) return false;
    return true;
  } catch {
    return false;
  }
}

export function normalizeSafeHttpUrl(raw, { allowBareDomain = true } = {}) {
  if (typeof raw !== "string") return "";
  const trimmed = raw.trim();
  if (!trimmed) return "";
  if (!isSafeHttpUrl(trimmed, { allowBareDomain })) return "";
  const candidate = /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`;
  try {
    return new URL(candidate).toString();
  } catch {
    return "";
  }
}

export const safeHttpUrlSchema = z
  .string()
  .trim()
  .max(1000)
  .refine((v) => !v || isSafeHttpUrl(v, { allowBareDomain: true }), {
    message: "Enter a valid http/https URL (e.g. https://linkedin.com/...)",
  });

export const hexColorSchema = z
  .string()
  .trim()
  .regex(/^#[0-9a-fA-F]{6}$/, "Invalid hex color");

export const MAX_PHOTO_DATA_URL_LENGTH = 1_400_000; // ~1 MB binary image encoded in base64

export const safeImageDataUrlSchema = z
  .string()
  .max(MAX_PHOTO_DATA_URL_LENGTH)
  .refine(
    (v) =>
      !v ||
      /^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/.test(v),
    { message: "Photo must be a JPEG, PNG, or WebP image" }
  );

/**
 * Shared Zod schema for AI-generated & cron-updated IndustryInsight payloads.
 */
export const industryInsightsSchema = z.object({
  salaryRanges: z
    .array(
      z.object({
        role: z.string().trim().min(1).max(120),
        min: z.number().finite().min(0).max(50_000_000),
        max: z.number().finite().min(0).max(50_000_000),
        median: z.number().finite().min(0).max(50_000_000),
        location: z.string().trim().max(120).optional().default("Global"),
      })
    )
    .min(1)
    .max(15),
  growthRate: z.number().finite().min(-100).max(500),
  demandLevel: z.enum(["High", "Medium", "Low"]),
  topSkills: z.array(z.string().trim().min(1).max(100)).min(1).max(20),
  marketOutlook: z.enum(["Positive", "Neutral", "Negative"]),
  keyTrends: z.array(z.string().trim().min(1).max(300)).min(1).max(20),
  recommendedSkills: z.array(z.string().trim().min(1).max(100)).min(1).max(20),
});

/**
 * Shared Zod schema for Resume Analyzer Gemini JSON output.
 */
const score0to100 = z
  .number()
  .finite()
  .min(0)
  .max(100)
  .transform((n) => Math.round(n));

const baseTipSchema = z.object({
  type: z.enum(["good", "improve"]),
  tip: z.string().trim().min(1).max(500),
  explanation: z.string().trim().max(1500).optional(),
});

const sectionFeedbackSchema = z.object({
  score: score0to100,
  tips: z.array(baseTipSchema).max(20),
});

export const resumeAnalysisFeedbackSchema = z.object({
  overallScore: score0to100,
  resumeTitle: z.string().trim().max(160).optional(),
  ATS: sectionFeedbackSchema,
  toneAndStyle: sectionFeedbackSchema,
  content: sectionFeedbackSchema,
  structure: sectionFeedbackSchema,
  skills: sectionFeedbackSchema,
});

/**
 * Safe text-delimiting helper for LLM prompts (neutralizes accidental closing tags).
 */
export function wrapPromptData(value, tag = "user_input") {
  const safeTag = tag.replace(/[^a-z0-9_]/gi, "") || "user_input";
  const closeTagRe = new RegExp(`</${safeTag}\\s*>`, "gi");
  const text = String(value ?? "").replace(closeTagRe, `[/${safeTag}]`);
  return `<${safeTag}>\n${text}\n</${safeTag}>`;
}

