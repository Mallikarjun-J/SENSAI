import { serve } from "inngest/next";
import { inngest } from "@/lib/inngest/client";
import { generateIndustryInsights } from "@/lib/inngest/function";

const serveHost = process.env.INNGEST_SERVE_HOST?.trim();

export const { GET, POST, PUT } = serve({
  client: inngest,
  functions: [generateIndustryInsights],
  servePath: "/api/inngest",
  signingKey: process.env.INNGEST_SIGNING_KEY,
  ...(serveHost ? { serveHost } : {}),
});