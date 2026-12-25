import "server-only";

import { Redis } from "@upstash/redis";

/**
 * Singleton Upstash Redis client.
 * Uses HTTP REST - works perfectly in Next.js serverless/edge functions.
 */
const rawUrl = process.env.UPSTASH_REDIS_REST_URL?.trim();
const rawToken = process.env.UPSTASH_REDIS_REST_TOKEN?.trim();
const isProd = process.env.VERCEL_ENV === "production" || process.env.DEPLOY_ENV === "production";

if (isProd && (!rawUrl || !rawToken)) {
  throw new Error("Missing UPSTASH_REDIS_REST_URL or UPSTASH_REDIS_REST_TOKEN in production");
}

if (rawUrl) {
  let parsedUrl;
  try {
    parsedUrl = new URL(rawUrl);
  } catch {
    throw new Error("UPSTASH_REDIS_REST_URL must be a valid HTTPS URL");
  }
  if (parsedUrl.protocol !== "https:") {
    throw new Error("UPSTASH_REDIS_REST_URL must use HTTPS");
  }
}

const redis = new Redis({
  url: rawUrl || undefined,
  token: rawToken || undefined,
  retry: { retries: 1 },
});

export default redis;
