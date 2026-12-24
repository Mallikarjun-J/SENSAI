import "server-only";

/**
 * Centralized AI Configuration
 *
 * Provides module-specific API keys and model names configured via environment variables (.env),
 * with sensible fallbacks so that missing individual keys fall back cleanly to global keys.
 *
 * No AI model names or keys are hardcoded in the application logic.
 */

const MODEL_NAME_RE = /^[a-z0-9._-]+$/i;

function resolveApiKey(...values) {
  for (const raw of values) {
    if (typeof raw === "string") {
      const trimmed = raw.trim();
      if (trimmed) return trimmed;
    }
  }
  return "";
}

function resolveModel(fallback, ...values) {
  for (const raw of values) {
    if (typeof raw === "string") {
      const trimmed = raw.trim();
      if (trimmed && MODEL_NAME_RE.test(trimmed)) return trimmed;
    }
  }
  return fallback;
}

export const AI_CONFIG = Object.freeze({
  // Global / Universal fallback
  global: Object.freeze({
    get apiKey() {
      return resolveApiKey(process.env.GEMINI_API_KEY);
    },
    get model() {
      return resolveModel("gemini-2.5-flash", process.env.GEMINI_MODEL);
    },
  }),

  // Mock Interview & Voice AI (quiz generation, voice interview questions, scoring feedback)
  interview: Object.freeze({
    get apiKey() {
      return resolveApiKey(process.env.INTERVIEW_API_KEY, process.env.GEMINI_API_KEY);
    },
    get model() {
      return resolveModel("gemini-2.5-flash", process.env.INTERVIEW_MODEL, process.env.GEMINI_MODEL);
    },
  }),

  // Resume Analyzer (PDF & text evaluation, ATS scoring, tailored suggestions)
  resumeAnalysis: Object.freeze({
    get apiKey() {
      return resolveApiKey(process.env.RESUME_ANALYSIS_KEY, process.env.GEMINI_API_KEY);
    },
    get model() {
      return resolveModel("gemini-3.1-flash-lite", process.env.RESUME_ANALYSIS_MODEL);
    },
  }),

  // Resume Builder (AI enhance bullets, summary rewrite, project description, text parse)
  resumeBuilder: Object.freeze({
    get apiKey() {
      return resolveApiKey(process.env.RESUME_BUILDER_API_KEY, process.env.GEMINI_API_KEY);
    },
    get model() {
      return resolveModel("gemini-3.1-flash-lite", process.env.RESUME_BUILDER_MODEL);
    },
  }),

  // Resume PDF Parser (Extract structured data when importing existing PDF resume)
  resumeParser: Object.freeze({
    get apiKey() {
      return resolveApiKey(process.env.RESUME_PARSER_API_KEY, process.env.GEMINI_API_KEY);
    },
    get model() {
      return resolveModel("gemini-2.5-flash", process.env.RESUME_PARSER_MODEL, process.env.GEMINI_MODEL);
    },
  }),

  // Career Roadmap (Phases, steps, key topics, and instructions)
  roadmap: Object.freeze({
    get apiKey() {
      return resolveApiKey(
        process.env.ROADMAP_API_KEY,
        process.env.ROADMAP_API,
        process.env.GEMINI_API_KEY
      );
    },
    get model() {
      return resolveModel("gemini-2.5-flash", process.env.ROADMAP_MODEL, process.env.GEMINI_MODEL);
    },
  }),

  // AI Cover Letter (Tailored role-specific cover letter generation)
  coverLetter: Object.freeze({
    get apiKey() {
      return resolveApiKey(process.env.COVER_LETTER_API_KEY, process.env.GEMINI_API_KEY);
    },
    get model() {
      return resolveModel("gemini-2.5-flash", process.env.COVER_LETTER_MODEL, process.env.GEMINI_MODEL);
    },
  }),

  // Dashboard Insights (Industry salary ranges, demand, market outlook, trends)
  dashboard: Object.freeze({
    get apiKey() {
      return resolveApiKey(process.env.DASHBOARD_API_KEY, process.env.GEMINI_API_KEY);
    },
    get model() {
      return resolveModel("gemini-2.5-flash", process.env.DASHBOARD_MODEL, process.env.GEMINI_MODEL);
    },
  }),

  // User Skills Extraction (Normalizing step titles into recognized resume skills)
  userSkills: Object.freeze({
    get apiKey() {
      return resolveApiKey(
        process.env.USER_SKILLS_API_KEY,
        process.env.ROADMAP_API_KEY,
        process.env.ROADMAP_API,
        process.env.GEMINI_API_KEY
      );
    },
    get model() {
      return resolveModel("gemini-2.5-flash", process.env.USER_SKILLS_MODEL, process.env.GEMINI_MODEL);
    },
  }),

  // Inngest Background Jobs (Weekly industry insights cron)
  inngest: Object.freeze({
    get apiKey() {
      return resolveApiKey(process.env.INNGEST_GEMINI_API_KEY, process.env.GEMINI_API_KEY);
    },
    get model() {
      return resolveModel("gemini-2.5-flash", process.env.INNGEST_GEMINI_MODEL, process.env.GEMINI_MODEL);
    },
  }),
});
