import "server-only";

import { createHash } from "crypto";
import redis from "./redis";

const MAX_CACHE_BYTES = 256 * 1024;
const MAX_KEY_LENGTH = 256;
const MAX_TTL_SECONDS = 7 * 24 * 60 * 60;
const MAX_CANONICAL_DEPTH = 12;

function assertValidAiCacheKey(key) {
  if (typeof key !== "string" || !key.startsWith("ai:") || key.length <= 3 || key.length > MAX_KEY_LENGTH) {
    throw new Error("Invalid AI cache key");
  }
}

function canonicalize(value, seen = new WeakSet(), depth = 0) {
  if (value === undefined || typeof value === "function" || typeof value === "symbol") {
    return { __t: "undef" };
  }
  if (typeof value === "number" && !Number.isFinite(value)) {
    return { __t: String(value) };
  }
  if (value === null || typeof value !== "object") return value;
  if (depth >= MAX_CANONICAL_DEPTH) {
    throw new Error("Cache key input exceeds maximum nesting depth");
  }
  if (seen.has(value)) {
    throw new Error("Cache key input contains a circular reference");
  }
  seen.add(value);
  try {
    if (value instanceof Set) {
      return { __t: "Set", v: [...value].map((item) => canonicalize(item, seen, depth + 1)) };
    }
    if (value instanceof Map) {
      return {
        __t: "Map",
        v: [...value.entries()].map((entry) => canonicalize(entry, seen, depth + 1)),
      };
    }
    if (Array.isArray(value)) {
      return value.map((item) => canonicalize(item, seen, depth + 1));
    }
    const out = Object.create(null);
    for (const k of Object.keys(value).sort()) {
      out[k] = canonicalize(value[k], seen, depth + 1);
    }
    return out;
  } finally {
    seen.delete(value);
  }
}

/**
 * Generate a short, stable cache key by SHA-256 hashing canonicalized inputs.
 * @param {string} prefix - namespace prefix
 * @param {...any} parts  - values uniquely identifying the request
 * @returns {string}
 */
export function makeCacheKey(prefix, ...parts) {
  const safePrefix = String(prefix ?? "default").replace(/[^a-z0-9:_-]/gi, "") || "default";
  const ns = safePrefix.startsWith("ai:") ? safePrefix : `ai:${safePrefix}`;
  const hash = createHash("sha256")
    .update(JSON.stringify(canonicalize(parts)))
    .digest("hex")
    .slice(0, 40);
  return `${ns}:${hash}`;
}

/**
 * Generic cache-aside wrapper for expensive AI calls.
 * Optional `schema` re-validates cached Redis entries before returning.
 *
 * @param {{ key: string, ttl: number, fn: () => Promise<any>, schema?: any }} options
 */
export async function cachedAICall({ key, ttl, fn, schema }) {
  assertValidAiCacheKey(key);

  // 1. Check cache
  try {
    const cached = await redis.get(key);
    if (cached !== null && cached !== undefined) {
      if (schema) {
        const parsed = schema.safeParse(cached);
        if (parsed.success) return parsed.data;
        await redis.del(key).catch(() => {});
      } else {
        return cached;
      }
    }
  } catch (err) {
    // Redis down? Log and fall through to live call - never block the user.
    console.warn("[ai-cache] Redis GET failed, falling back to live call:", err?.name ?? "unknown");
  }

  // 2. Cache miss - run the real AI call
  const result = await fn();

  // 3. Store valid non-empty results within byte cap (best-effort)
  const isEmpty =
    result === null ||
    result === undefined ||
    result === "" ||
    (Array.isArray(result) && result.length === 0) ||
    (typeof result === "object" && !Array.isArray(result) && Object.keys(result).length === 0);
  if (!isEmpty && Number.isInteger(ttl) && ttl > 0) {
    const effectiveTtl = Math.min(ttl, MAX_TTL_SECONDS);
    try {
      const bytes = Buffer.byteLength(JSON.stringify(result), "utf8");
      if (bytes <= MAX_CACHE_BYTES) {
        await redis.set(key, result, { ex: effectiveTtl });
      }
    } catch (err) {
      console.warn("[ai-cache] Redis SET failed:", err?.name ?? "unknown");
    }
  }

  return result;
}
