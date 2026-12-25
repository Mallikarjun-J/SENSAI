import { z } from "zod";
import { isSafeHttpUrl, safeIdSchema } from "@/lib/validation";

// ── Month-year date utilities ─────────────────────────────────────────────────

const MONTH_MAP = Object.assign(Object.create(null), {
  jan: 0, january: 0,
  feb: 1, february: 1,
  mar: 2, march: 2,
  apr: 3, april: 3,
  may: 4,
  jun: 5, june: 5,
  jul: 6, july: 6,
  aug: 7, august: 7,
  sep: 8, september: 8,
  oct: 9, october: 9,
  nov: 10, november: 10,
  dec: 11, december: 11,
});

/** Parse "Jan 2022" or "January 2022" → Date object. Returns null if unparseable. */
export function parseMonthYear(str) {
  if (typeof str !== "string" || !str.trim()) return null;
  const match = str.trim().match(/^([a-zA-Z]+)\s+(\d{4})$/);
  if (!match) return null;
  const key = match[1].toLowerCase();
  const monthNum = Object.hasOwn(MONTH_MAP, key) ? MONTH_MAP[key] : undefined;
  const year = parseInt(match[2], 10);
  if (monthNum === undefined || isNaN(year) || year < 1900 || year > 2100) return null;
  const date = new Date(year, monthNum, 1);
  return Number.isNaN(date.getTime()) ? null : date;
}

const PRESENT_KEYWORDS = ["present", "current", "till date", "ongoing", "now"];

function isPresent(val) {
  return PRESENT_KEYWORDS.includes((val ?? "").trim().toLowerCase());
}

function isFutureDate(str) {
  const parsed = parseMonthYear(str);
  if (!parsed) return false;
  const now = new Date();
  const thisMonth = new Date(now.getFullYear(), now.getMonth(), 1);
  return parsed > thisMonth;
}

// ── Schemas ───────────────────────────────────────────────────────────────────

export const personalInfoSchema = z.object({
  fullName: z.string().trim().min(2, "Full name must be at least 2 characters").max(120),
  profession: z.string().trim().max(120).optional(),
  email: z
    .string()
    .trim()
    .max(254)
    .refine(
      (v) => !v || z.email().safeParse(v).success,
      { message: "Invalid email address" }
    )
    .optional(),
  phone: z
    .string()
    .trim()
    .max(40)
    .refine(
      (v) => !v || /^[+\d][\d\s\-().]{4,17}$/.test(v),
      { message: "Invalid phone number" }
    )
    .optional(),
  location: z.string().trim().max(160).optional(),
  links: z
    .array(
      z.object({
        id: z.union([z.literal(""), safeIdSchema]).optional(),
        label: z.string().trim().min(1, "Label is required").max(80),
        url: z
          .string()
          .trim()
          .min(1, "URL is required")
          .max(1000)
          .refine((v) => isSafeHttpUrl(v, { allowBareDomain: true }), {
            message: "Enter a valid URL (e.g. https://linkedin.com/...)",
          }),
      })
    )
    .max(20)
    .optional(),
});

export const experienceEntrySchema = z
  .object({
    company:     z.string().trim().min(1, "Company name is required").max(160),
    position:    z.string().trim().min(1, "Job title is required").max(160),
    startDate:   z
      .string()
      .trim()
      .min(1, "Start date is required")
      .max(60)
      .refine((v) => Boolean(parseMonthYear(v)), {
        message: 'Use format "Mon YYYY" (e.g. Jan 2022)',
      })
      .refine((v) => !isFutureDate(v), { message: "Start date cannot be in the future" }),
    endDate:     z.string().trim().max(60).optional(),
    isCurrent:   z.boolean().optional(),
    description: z.string().max(5000).optional(),
  })
  .refine(
    (val) => val.isCurrent || !!val.endDate?.trim(),
    { path: ["endDate"], message: 'End date required (or check "Currently working here")' }
  )
  .refine(
    (val) => {
      if (val.isCurrent || !val.endDate?.trim() || isPresent(val.endDate)) return true;
      return Boolean(parseMonthYear(val.endDate));
    },
    { path: ["endDate"], message: 'Use format "Mon YYYY" (e.g. Jan 2022)' }
  )
  .refine(
    (val) => {
      if (val.isCurrent || !val.endDate?.trim() || isPresent(val.endDate)) return true;
      return !isFutureDate(val.endDate);
    },
    { path: ["endDate"], message: "End date cannot be in the future" }
  )
  .refine(
    (val) => {
      if (val.isCurrent || !val.endDate?.trim() || isPresent(val.endDate)) return true;
      const start = parseMonthYear(val.startDate);
      const end   = parseMonthYear(val.endDate);
      if (!start || !end) return true;
      return end >= start;
    },
    { path: ["endDate"], message: "End date must be after start date" }
  );

export const experienceArraySchema = z.array(experienceEntrySchema).max(30);

export const educationEntrySchema = z.object({
  institution: z.string().trim().min(1, "Institution name is required").max(200),
  degree: z.string().trim().min(1, "Degree is required").max(160),
  field: z.string().trim().max(160).optional(),
  // graduationDate is intentionally allowed to be future (expected graduation)
  graduationDate: z.string().trim().max(60).optional(),
  gpa: z
    .string()
    .trim()
    .max(40)
    .refine(
      (v) => !v || /^\d+(\.\d+)?\s*%?$/.test(v.trim()),
      { message: "GPA should be a number (e.g. 8.5 or 85%)" }
    )
    .optional(),
});

export const educationArraySchema = z.array(educationEntrySchema).max(20);

export const projectEntrySchema = z.object({
  name: z.string().trim().min(1, "Project name is required").max(160),
  type: z.string().trim().max(100).optional(),
  link: z
    .string()
    .trim()
    .max(1000)
    .refine((v) => !v || isSafeHttpUrl(v, { allowBareDomain: true }), {
      message: "Enter a valid URL (e.g. https://github.com/...)",
    })
    .optional(),
  description: z.string().max(5000).optional(),
});

export const projectArraySchema = z.array(projectEntrySchema).max(30);

export const customSectionEntrySchema = z.object({
  id: z.union([z.literal(""), safeIdSchema]).optional(),
  title: z.string().trim().min(1, "Entry title is required").max(160),
  subtitle: z.string().max(200).optional(),
  date: z.string().trim().max(60).optional(),
  description: z.string().max(2500).optional(),
});

export const customSectionItemSchema = z.object({
  id: z.union([z.literal(""), safeIdSchema]).optional(),
  name: z.string().trim().min(1, "Section name is required").max(80),
  entries: z.array(customSectionEntrySchema).max(20),
});

export const customSectionsSchema = z.array(customSectionItemSchema).max(10);

// ── Error utilities ───────────────────────────────────────────────────────────

/**
 * Convert a ZodError into a flat Record<string, string>.
 * Paths like [0, "company"] become "0.company".
 */
const UNSAFE_ERROR_KEYS = new Set(["__proto__", "constructor", "prototype"]);

export function formatZodErrors(zodError) {
  const out = {};
  for (const issue of zodError.issues) {
    if (issue.path.some((seg) => UNSAFE_ERROR_KEYS.has(String(seg)))) continue;
    const key = issue.path.join(".");
    if (UNSAFE_ERROR_KEYS.has(key)) continue;
    if (!Object.hasOwn(out, key)) out[key] = issue.message;
  }
  return out;
}

/**
 * Run safeParse and return a flat error map (empty if valid).
 */
export function validateSection(schema, data) {
  const result = schema.safeParse(data);
  if (result.success) return {};
  return formatZodErrors(result.error);
}
