/** @type {import('next').NextConfig} */

// ─── Startup environment validation ──────────────────────────────────────────
// Runs at build time and server startup. Fails fast with a clear message
// instead of a cryptic runtime error deep inside a request handler.
const REQUIRED_ENV_VARS = [
  // Database
  "DATABASE_URL",
  // Clerk auth
  "CLERK_SECRET_KEY",
  "NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY",
  // Global AI
  "GEMINI_API_KEY",
  "GEMINI_MODEL",
  // Mock Interview & Voice AI
  "INTERVIEW_API_KEY",
  "INTERVIEW_MODEL",
  // Resume Analyzer
  "RESUME_ANALYSIS_KEY",
  "RESUME_ANALYSIS_MODEL",
  // Resume Builder
  "RESUME_BUILDER_API_KEY",
  "RESUME_BUILDER_MODEL",
  // Resume PDF Parser
  "RESUME_PARSER_API_KEY",
  "RESUME_PARSER_MODEL",
  // Career Roadmap (accepts ROADMAP_API_KEY or legacy ROADMAP_API below)
  "ROADMAP_MODEL",
  // AI Cover Letter
  "COVER_LETTER_API_KEY",
  "COVER_LETTER_MODEL",
  // Dashboard Insights
  "DASHBOARD_API_KEY",
  "DASHBOARD_MODEL",
  // User Skills Extraction
  "USER_SKILLS_API_KEY",
  "USER_SKILLS_MODEL",
  // Inngest Background Jobs AI
  "INNGEST_GEMINI_API_KEY",
  "INNGEST_GEMINI_MODEL",
  // LiveKit
  "LIVEKIT_API_KEY",
  "LIVEKIT_API_SECRET",
  "NEXT_PUBLIC_LIVEKIT_URL",
  "LIVEKIT_AGENT_NAME",
  // Redis / Upstash rate limiting & caching
  "UPSTASH_REDIS_REST_URL",
  "UPSTASH_REDIS_REST_TOKEN",
  // File uploads
  "UPLOADTHING_TOKEN",
  // Inngest background jobs
  "INNGEST_SIGNING_KEY",
];

const missing = REQUIRED_ENV_VARS.filter((key) => !process.env[key]?.trim());
if (!process.env.ROADMAP_API_KEY?.trim() && !process.env.ROADMAP_API?.trim()) {
  missing.push("ROADMAP_API_KEY (or ROADMAP_API)");
}
if (missing.length > 0) {
  throw new Error(
    `\n\n🚨 Missing required environment variables:\n\n` +
    missing.map((k) => `  ❌  ${k}`).join("\n") +
    `\n\nSet these in your .env file or deployment environment before starting the app.\n` +
    `See .env.example for the full list of required variables.\n`
  );
}

const isProd = process.env.NODE_ENV === "production";
const isDeployedProd =
  process.env.VERCEL_ENV === "production" || process.env.DEPLOY_ENV === "production";
const clerkPublishableKey = process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY.trim();
const clerkSecretKey = process.env.CLERK_SECRET_KEY.trim();
const rawLiveKitUrl = process.env.NEXT_PUBLIC_LIVEKIT_URL.trim();

if (isDeployedProd) {
  if (clerkPublishableKey.startsWith("pk_test_") || clerkSecretKey.startsWith("sk_test_")) {
    throw new Error(
      "Production deployments must use live Clerk keys (pk_live_ / sk_live_), not test keys."
    );
  }
  let parsedLiveKit;
  try {
    parsedLiveKit = new URL(rawLiveKitUrl);
  } catch {
    throw new Error("NEXT_PUBLIC_LIVEKIT_URL must be a valid wss:// or https:// URL in production.");
  }
  if (
    (parsedLiveKit.protocol !== "wss:" && parsedLiveKit.protocol !== "https:") ||
    !parsedLiveKit.origin ||
    parsedLiveKit.origin === "null"
  ) {
    throw new Error("NEXT_PUBLIC_LIVEKIT_URL must use wss:// or https:// in production.");
  }
}

const allowClerkDevOrigins =
  !isDeployedProd && (!isProd || clerkPublishableKey.startsWith("pk_test_"));

// ─── Derive LiveKit CSP origins safely from NEXT_PUBLIC_LIVEKIT_URL ───────────
function getLiveKitOrigins(rawUrl) {
  if (!rawUrl) return [];
  try {
    const parsed = new URL(rawUrl.trim());
    if (!parsed.origin || parsed.origin === "null") return [];
    const isLocalhost =
      parsed.hostname === "localhost" || parsed.hostname === "127.0.0.1";
    const isSecure = parsed.protocol === "wss:" || parsed.protocol === "https:";
    const isLocalDevInsecure =
      !isProd && isLocalhost && (parsed.protocol === "ws:" || parsed.protocol === "http:");
    if (!isSecure && !isLocalDevInsecure) {
      return [];
    }
    const origins = new Set([parsed.origin]);
    if (parsed.protocol === "wss:") {
      origins.add(`https://${parsed.host}`);
    } else if (parsed.protocol === "https:") {
      origins.add(`wss://${parsed.host}`);
    } else if (parsed.protocol === "ws:") {
      origins.add(`http://${parsed.host}`);
    } else if (parsed.protocol === "http:") {
      origins.add(`ws://${parsed.host}`);
    }
    return [...origins];
  } catch {
    return [];
  }
}

const liveKitOrigins = getLiveKitOrigins(rawLiveKitUrl);
const uploadThingAppOrigin = (() => {
  const raw = process.env.NEXT_PUBLIC_UPLOADTHING_APP_HOST?.trim();
  if (!raw) return "";
  try {
    const parsed = new URL(raw.startsWith("http") ? raw : `https://${raw}`);
    if (parsed.protocol !== "https:" || !parsed.origin || parsed.origin === "null") {
      return "";
    }
    return parsed.origin;
  } catch {
    return "";
  }
})();
const uploadThingFileOrigins = uploadThingAppOrigin
  ? [uploadThingAppOrigin]
  : ["https://utfs.io", "https://*.ufs.sh"];
const customClerkOrigin = (() => {
  const raw = process.env.NEXT_PUBLIC_CLERK_CUSTOM_DOMAIN?.trim();
  if (!raw) return "";
  try {
    const parsed = new URL(raw.startsWith("http") ? raw : `https://${raw}`);
    return parsed.protocol === "https:" ? parsed.origin : "";
  } catch {
    return "";
  }
})();

const connectSrc = [
  "'self'",
  "https://clerk.com",
  "https://*.clerk.com",
  ...(allowClerkDevOrigins ? ["https://*.clerk.accounts.dev"] : []),
  ...(customClerkOrigin ? [customClerkOrigin] : []),
  ...liveKitOrigins,
  ...uploadThingFileOrigins,
  "https://uploadthing.com",
  "https://api.uploadthing.com",
  "https://*.ingest.uploadthing.com",
  "https://vitals.vercel-insights.com",
  "https://va.vercel-scripts.com",
  "https://fonts.googleapis.com",
  "https://fonts.gstatic.com",
].join(" ");

const scriptSrc = [
  "'self'",
  "'unsafe-inline'",
  ...(!isProd ? ["'unsafe-eval'"] : []),
  "https://clerk.com",
  "https://*.clerk.com",
  ...(allowClerkDevOrigins ? ["https://*.clerk.accounts.dev"] : []),
  ...(customClerkOrigin ? [customClerkOrigin] : []),
  "https://challenges.cloudflare.com",
  "https://va.vercel-scripts.com",
].join(" ");

const frameSrc = [
  "https://clerk.com",
  "https://*.clerk.com",
  ...(allowClerkDevOrigins ? ["https://*.clerk.accounts.dev"] : []),
  ...(customClerkOrigin ? [customClerkOrigin] : []),
  "https://challenges.cloudflare.com",
  ...uploadThingFileOrigins,
].join(" ");

const imgSrc = [
  "'self'",
  "data:",
  "blob:",
  "https://img.clerk.com",
  ...uploadThingFileOrigins,
  "https://cdn.jsdelivr.net",
  "https://img.youtube.com",
  "https://i.ytimg.com",
  "https://randomuser.me",
].join(" ");

// ─── Security headers ─────────────────────────────────────────────────────────
const securityHeaders = [
  // Prevent MIME-type sniffing
  {
    key: "X-Content-Type-Options",
    value: "nosniff",
  },
  // Disallow embedding in iframes (clickjacking protection)
  // SAMEORIGIN used instead of DENY because Clerk renders its UI in iframes
  {
    key: "X-Frame-Options",
    value: "SAMEORIGIN",
  },
  // Force HTTPS for 1 year (only meaningful in production behind TLS)
  ...(isProd
    ? [
        {
          key: "Strict-Transport-Security",
          value: "max-age=31536000; includeSubDomains",
        },
      ]
    : []),
  // Don't send full URL in Referer header to third parties
  {
    key: "Referrer-Policy",
    value: "strict-origin-when-cross-origin",
  },
  // Restrict browser feature access to only what this app needs:
  // camera + microphone required for voice interview; everything else denied
  {
    key: "Permissions-Policy",
    value: "camera=(self), microphone=(self), geolocation=(), payment=(), usb=()",
  },
  // Isolate top-level window while allowing print/auth popups
  {
    key: "Cross-Origin-Opener-Policy",
    value: "same-origin-allow-popups",
  },
  {
    key: "Cross-Origin-Resource-Policy",
    value: "same-origin",
  },
  {
    key: "X-Permitted-Cross-Domain-Policies",
    value: "none",
  },
  // Content Security Policy
  // Rationale for each directive:
  //   script-src  'unsafe-eval' gated to non-production (PDF.js runs with isEvalSupported: false)
  //   connect-src explicit origins → Clerk, LiveKit, UploadThing, Vercel Analytics, Google Fonts
  //   frame-src   clerk + uploadthing domains → Clerk auth UI & PDF previews
  //   worker-src  'self' blob: → self-hosted pdf.worker.min.mjs
  //   media-src   blob: → webcam MediaStream for voice interview
  {
    key: "Content-Security-Policy",
    value: [
      "default-src 'self'",
      `script-src ${scriptSrc}`,
      "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
      "font-src 'self' https://fonts.gstatic.com data:",
      `img-src ${imgSrc}`,
      "media-src 'self' blob:",
      `connect-src ${connectSrc}`,
      `frame-src ${frameSrc}`,
      "worker-src 'self' blob:",
      "object-src 'none'",
      "frame-ancestors 'self'",
      "form-action 'self'",
      "base-uri 'self'",
      ...(isProd ? ["upgrade-insecure-requests"] : []),
    ].join("; "),
  },
];

const nextConfig = {
  poweredByHeader: false,
  reactCompiler: true,
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'randomuser.me',
        pathname: '/api/portraits/**',
      },
      {
        protocol: 'https',
        hostname: 'img.clerk.com',
      }
    ],
  },
  async headers() {
    return [
      {
        // Apply security headers to every route
        source: "/(.*)",
        headers: securityHeaders,
      },
    ];
  },
};

export default nextConfig;
