import { z } from "zod";

/**
 * Accepts non-empty CUID or UUID string IDs while rejecting Prisma filter objects
 * (e.g. `{ not: "" }`), null bytes, and oversized strings.
 */
export const safeIdSchema = z
  .string()
  .trim()
  .regex(/^[a-zA-Z0-9_-]{1,128}$/, { message: "Invalid ID" });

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
function isBlockedHostname(rawHost) {
  const host = rawHost.toLowerCase().replace(/^\[|\]$/g, "").replace(/\.+$/, "");
  if (!host) return true;
  if (
    host === "localhost" ||
    host.endsWith(".localhost") ||
    host.endsWith(".localdomain") ||
    host.endsWith(".internal") ||
    host === "local" ||
    host.endsWith(".local") ||
    host === "home.arpa" ||
    host.endsWith(".home.arpa")
  ) {
    return true;
  }
  // IPv4 (Node's URL parser already normalizes decimal/octal/hex/short IPv4 into dotted quads)
  const ipv4 = host.match(/^(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})$/);
  if (ipv4) {
    const [a, b, c] = [Number(ipv4[1]), Number(ipv4[2]), Number(ipv4[3])];
    if (a === 0 || a === 10 || a === 127) return true;
    if (a === 169 && b === 254) return true;
    if (a === 172 && b >= 16 && b <= 31) return true;
    if (a === 192 && b === 0 && (c === 0 || c === 2)) return true;
    if (a === 192 && b === 88 && c === 99) return true;
    if (a === 192 && b === 168) return true;
    if (a === 198 && (b === 18 || b === 19)) return true;
    if (a === 198 && b === 51 && c === 100) return true;
    if (a === 203 && b === 0 && c === 113) return true;
    if (a === 100 && b >= 64 && b <= 127) return true;
    if (a >= 224) return true;
  }
  // IPv6 literals (brackets stripped above)
  if (host.includes(":")) {
    if (
      host === "::" ||
      host === "::1" ||
      host.startsWith("::ffff:") ||
      /^fe[89ab][0-9a-f]:/.test(host) ||
      /^f[cd][0-9a-f]{2}:/.test(host) ||
      /^ff[0-9a-f]{2}:/.test(host) ||
      host.startsWith("64:ff9b::") ||
      host.startsWith("2001:db8:")
    ) {
      return true;
    }
  }
  return false;
}

function parseSafeHttpUrl(raw, { allowBareDomain = false } = {}) {
  if (typeof raw !== "string") return null;
  const trimmed = raw.trim();
  if (!trimmed || trimmed.length > 1000 || trimmed.includes("\\") || /[\x00-\x1f\x7f]/.test(trimmed)) {
    return null;
  }

  const hasScheme = /^[a-zA-Z][a-zA-Z\d+\-.]*:/.test(trimmed);
  let candidate = trimmed;
  if (hasScheme) {
    if (!/^https?:\/\//i.test(trimmed)) return null;
  } else {
    if (!allowBareDomain || /\s/.test(trimmed) || !/^[\w-]+(\.[\w-]+)+([/?#].*)?$/.test(trimmed)) {
      return null;
    }
    candidate = `https://${trimmed}`;
  }

  try {
    const parsed = new URL(candidate);
    if (parsed.protocol !== "https:" && parsed.protocol !== "http:") return null;
    if (parsed.username || parsed.password) return null;
    const host = parsed.hostname.replace(/^\[|\]$/g, "");
    if (!host || !host.includes(".") || isBlockedHostname(parsed.hostname)) return null;
    return parsed;
  } catch {
    return null;
  }
}

export function isSafeHttpUrl(raw, options) {
  return parseSafeHttpUrl(raw, options) !== null;
}

export function normalizeSafeHttpUrl(raw, { allowBareDomain = true } = {}) {
  const parsed = parseSafeHttpUrl(raw, { allowBareDomain });
  return parsed ? parsed.toString() : "";
}

export const safeHttpUrlSchema = z
  .string()
  .trim()
  .max(1000)
  .refine((v) => !v || isSafeHttpUrl(v, { allowBareDomain: true }), {
    message: "Enter a valid http/https URL (e.g. https://linkedin.com/...)",
  })
  .transform((v) => (v ? normalizeSafeHttpUrl(v, { allowBareDomain: true }) : ""));

export const hexColorSchema = z
  .string()
  .trim()
  .regex(/^#[0-9a-fA-F]{6}$/, "Invalid hex color");

export const MAX_PHOTO_DATA_URL_LENGTH = 1_400_000; // ~1 MB binary image encoded in base64

function hasValidImageMagicBytes(mime, b64) {
  if (!b64 || b64.length % 4 !== 0 || !/^[A-Za-z0-9+/]*={0,2}$/.test(b64)) {
    return false;
  }
  try {
    const head = globalThis.atob(b64.slice(0, 24));
    const bytes = Uint8Array.from(head, (ch) => ch.charCodeAt(0));
    if (mime === "jpeg") {
      return bytes.length >= 3 && bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff;
    }
    if (mime === "png") {
      return (
        bytes.length >= 8 &&
        bytes[0] === 0x89 && bytes[1] === 0x50 && bytes[2] === 0x4e && bytes[3] === 0x47 &&
        bytes[4] === 0x0d && bytes[5] === 0x0a && bytes[6] === 0x1a && bytes[7] === 0x0a
      );
    }
    if (mime === "webp") {
      return (
        bytes.length >= 12 &&
        bytes[0] === 0x52 && bytes[1] === 0x49 && bytes[2] === 0x46 && bytes[3] === 0x46 &&
        bytes[8] === 0x57 && bytes[9] === 0x45 && bytes[10] === 0x42 && bytes[11] === 0x50
      );
    }
    return false;
  } catch {
    return false;
  }
}

export const safeImageDataUrlSchema = z
  .string()
  .max(MAX_PHOTO_DATA_URL_LENGTH)
  .refine(
    (v) => {
      if (!v) return true;
      const match = v.match(/^data:image\/(jpeg|png|webp);base64,([A-Za-z0-9+/=]+)$/);
      return match ? hasValidImageMagicBytes(match[1], match[2]) : false;
    },
    { message: "Photo must be a JPEG, PNG, or WebP image" }
  );

/**
 * Shared Zod schema for AI-generated & cron-updated IndustryInsight payloads.
 */
export const industryInsightsSchema = z.object({
  salaryRanges: z
    .array(
      z
        .object({
          role: z.string().trim().min(1).max(120),
          min: z.number().finite().min(0).max(50_000_000),
          max: z.number().finite().min(0).max(50_000_000),
          median: z.number().finite().min(0).max(50_000_000),
          location: z.string().trim().max(120).optional().default("Global"),
        })
        .refine((r) => r.min <= r.median && r.median <= r.max, {
          message: "Invalid salary range ordering",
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
 * Safe text-delimiting helper for LLM prompts using a per-call random nonce tag
 * so technical angle brackets (e.g. `vector<string>`, `<div>`, `> 50%`) stay intact.
 */
function safeToString(value) {
  if (value === null || value === undefined) return "";
  if (typeof value === "string") return value;
  try {
    return String(value);
  } catch {
    try {
      return JSON.stringify(value) ?? "";
    } catch {
      return "";
    }
  }
}

export function wrapPromptDataWithTag(value, tag = "user_input") {
  const safeBase =
    typeof tag === "string" ? tag.replace(/[^a-z0-9_]/gi, "") || "user_input" : "user_input";
  const nonceBytes = new Uint8Array(8);
  globalThis.crypto.getRandomValues(nonceBytes);
  const nonce = Array.from(nonceBytes, (b) => b.toString(16).padStart(2, "0")).join("");
  const nonceTag = `${safeBase}_${nonce}`;
  const text = safeToString(value)
    .slice(0, 50_000)
    .replace(new RegExp(nonceTag, "gi"), `[${safeBase}]`);
  return { tag: nonceTag, wrapped: `<${nonceTag}>\n${text}\n</${nonceTag}>` };
}

export function wrapPromptData(value, tag = "user_input") {
  return wrapPromptDataWithTag(value, tag).wrapped;
}

