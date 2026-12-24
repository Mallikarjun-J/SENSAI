import { serve } from "inngest/next";
import { inngest } from "@/lib/inngest/client";
import { generateIndustryInsights } from "@/lib/inngest/function";

const isDeployedProd =
  process.env.VERCEL_ENV === "production" ||
  process.env.DEPLOY_ENV === "production";
const signingKey = process.env.INNGEST_SIGNING_KEY?.trim() || undefined;
const signingKeyFallback =
  process.env.INNGEST_SIGNING_KEY_FALLBACK?.trim() || undefined;

if (isDeployedProd) {
  if (process.env.INNGEST_DEV) {
    throw new Error("INNGEST_DEV must not be enabled in production");
  }
  if (!signingKey) {
    throw new Error("INNGEST_SIGNING_KEY is required in production");
  }
}

const rawServeHost = process.env.INNGEST_SERVE_HOST?.trim();
let serveHost;
if (rawServeHost) {
  let parsedServeHost;
  try {
    parsedServeHost = new URL(rawServeHost);
  } catch {
    throw new Error("INNGEST_SERVE_HOST must be a valid URL");
  }
  const allowedProtocols = isDeployedProd ? ["https:"] : ["http:", "https:"];
  if (!allowedProtocols.includes(parsedServeHost.protocol)) {
    throw new Error(
      isDeployedProd
        ? "INNGEST_SERVE_HOST must use https: in production"
        : "INNGEST_SERVE_HOST must use http: or https:"
    );
  }
  serveHost = parsedServeHost.origin;
}

// Standard serverless timeout export for Inngest webhook execution (seconds).
export const maxDuration = 60;

export const { GET, POST, PUT } = serve({
  client: inngest,
  functions: [generateIndustryInsights],
  servePath: "/api/inngest",
  signingKey,
  ...(signingKeyFallback ? { signingKeyFallback } : {}),
  ...(serveHost ? { serveHost } : {}),
});