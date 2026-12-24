import "server-only";

import redis from "./redis";
import { assertId } from "./validation";

/**
 * Cache a DB list query result in Redis.
 * Reads from cache first; on miss runs fn() and stores the result.
 *
 * @param {{ key: string, ttl: number, fn: () => Promise<any> }} opts
 */
export async function cachedQuery({ key, ttl, fn }) {
  try {
    const cached = await redis.get(key);
    if (cached !== null && cached !== undefined) {
      return cached;
    }
  } catch (err) {
    console.warn("[db-cache] Redis GET failed, falling back to DB:", err?.name ?? "unknown");
  }

  const result = await fn();

  if (Number.isInteger(ttl) && ttl > 0) {
    try {
      await redis.set(key, result, { ex: ttl });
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
  const validKeys = keys.filter((k) => typeof k === "string" && k.length > 0);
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
