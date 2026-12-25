/**
 * Ensures Next.js production Server Component / Server Action errors
 * (which replace the message with a generic notice and attach `digest`)
 * never leak raw internal wording to users.
 */
const NEXT_REDACTED_ERROR_RE =
  /Server Components render|specific message is omitted|digest property/i;

export function getFriendlyErrorMessage(
  error,
  fallback = "Something went wrong. Please try again."
) {
  const msg = typeof error?.message === "string" ? error.message.trim() : "";
  if (!msg) return fallback;
  if (NEXT_REDACTED_ERROR_RE.test(msg)) return fallback;
  if (typeof error?.digest === "string" && error.digest.length > 0) {
    return fallback;
  }
  return msg;
}
