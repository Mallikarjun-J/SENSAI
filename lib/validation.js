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
