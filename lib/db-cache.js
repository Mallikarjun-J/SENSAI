import "server-only";

import redis from "./redis";
import { assertId } from "./validation";

const MAX_KEY_LENGTH = 256;
const MAX_TTL_SECONDS = 24 * 60 * 60;
const MAX_CACHE_BYTES = 256 * 1024;

function isValidDbCacheKey(key) {
  return typeof key === "string" && key.startsWith("db:") && key.length > 3 && key.length <= MAX_KEY_LENGTH;
}

function assertValidDbCacheKey(key) {
  if (!isValidDbCacheKey(key)) {
    throw new Error("Invalid DB cache key");
  }
}

/**
 * Cache a DB list query result in Redis.
 * Reads from cache first; on miss runs fn() and stores the result.
 * Optional `schema` re-validates cached Redis entries before returning.
 *
 * @param {{ key: string, ttl: number, fn: () => Promise<any>, schema?: any }} opts
 */
export async function cachedQuery({ key, ttl, fn, schema }) {
  assertValidDbCacheKey(key);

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
    console.warn("[db-cache] Redis GET failed, falling back to DB:", err?.name ?? "unknown");
  }

  const result = await fn();

  if (result !== null && result !== undefined && Number.isInteger(ttl) && ttl > 0) {
    const effectiveTtl = Math.min(ttl, MAX_TTL_SECONDS);
    try {
      const bytes = Buffer.byteLength(JSON.stringify(result), "utf8");
      if (bytes <= MAX_CACHE_BYTES) {
        await redis.set(key, result, { ex: effectiveTtl });
      }
    } catch (err) {
      console.warn("[db-cache] Redis SET failed:", err?.name ?? "unknown");
    }
  }

  return result;
}

/**
 * Invalidate (delete) one or more cache keys.
 * Guards against empty key arrays (Redis DEL throws on 0 args).
 *
 * @param {...string} keys
 */
export async function invalidateCache(...keys) {
  const validKeys = keys.filter(isValidDbCacheKey);
  if (validKeys.length === 0) return;
  try {
    await redis.del(...validKeys);
  } catch (err) {
    console.warn("[db-cache] Redis DEL failed:", err?.name ?? "unknown");
  }
}

/** Consistent key builders - one per feature */
export const cacheKeys = {
  assessments: (userId) => `db:assessments:${assertId(userId, "userId")}`,
  roadmaps:    (userId) => `db:roadmaps:${assertId(userId, "userId")}`,
  analyses:    (userId) => `db:analyses:${assertId(userId, "userId")}`,
};
