import LegalLayout from "@/components/landing/legal-layout";

export const metadata = {
  title: "Privacy Policy - SensAI",
  description: "How SensAI collects, processes, and protects your career workspace data.",
};

const SECTIONS = [
  {
    title: "1. Information We Collect",
    items: [
      "Account details managed through Clerk authentication, including your name, email address, and profile avatar.",
      "Career profile preferences provided during onboarding and profile edits (industry, specialization, bio, years of experience, and skills).",
      "Workspace content you create or upload: builder resumes, uploaded PDF resumes, ATS job descriptions and feedback reports, cover letters, mock quiz records, voice interview transcripts/feedback, and career roadmaps.",
      "Inquiries submitted through the public Contact form (name, email, selected topic, and message).",
    ],
  },
  {
    title: "2. How We Use Your Data",
    items: [
      "Generate personalized industry benchmarks, tailored cover letters, ATS resume evaluations, practice questions, and learning roadmaps.",
      "Respect your Resume Builder section visibility toggles when rendering previews, scanning resumes, or creating Resume + JD interview questions.",
      "Protect platform stability through caching, distributed locks, and per-account / per-IP rate limiting.",
    ],
  },
  {
    title: "3. Third-Party Services & Infrastructure",
    items: [
      "Clerk handles sign-in, authentication sessions, cookies, and account deletion; Cloudflare Turnstile may run during authentication to block automated abuse.",
      "UploadThing stores uploaded PDF resumes used for ATS resume analysis.",
      "PostgreSQL and Upstash Redis store structured workspace records, temporary AI response caches, mock quiz answer sessions, and rate-limit counters (including Upstash Ratelimit usage analytics).",
      "Resend delivers messages submitted through the public Contact form.",
      "Inngest runs scheduled background jobs to refresh weekly industry insight benchmarks.",
      "AI & Voice providers (Google Gemini, OpenAI, LiveKit, Deepgram, and Cartesia) process prompts, uploaded PDFs, and real-time audio streams solely to deliver requested features. Each provider handles submitted payloads under its own API terms and privacy policies; please do not submit sensitive government IDs, payment details, or confidential employer secrets.",
      "Google Fonts, jsDelivr CDN, YouTube thumbnail hosts (img.youtube.com, i.ytimg.com), and randomuser.me serve optional resume typography, technology stack icons, career roadmap video thumbnails, and sample landing-page testimonial avatars.",
      "Vercel Analytics collects aggregated page-view and performance metrics in production; query strings and URL fragments are stripped before transmission and /sign-in and /sign-up routes are excluded.",
    ],
  },
  {
    title: "4. Cookies, Retention & Your Rights",
    items: [
      "Essential session cookies set by Clerk keep you signed in and protect account actions.",
      "Account and workspace records are retained by the SensAI operator while your account remains active or until you delete them. Temporary Redis caches, quiz grading records, and rate-limit counters expire automatically, and Contact form inquiries are kept only as long as needed to respond.",
      "You can delete individual resumes, resume analyses (removing associated UploadThing files), cover letters, assessments, voice interviews, and roadmaps at any time, or permanently delete your entire account via Dashboard → Edit Profile → Delete Account.",
      "SensAI is intended for users aged 13 or older (or the minimum age of digital consent in your jurisdiction). We do not knowingly collect personal information from children below that age.",
      "To ask privacy questions, request assistance with your data, or report an issue, contact the SensAI operator through the Contact form on the home page.",
    ],
  },
];

export default function PrivacyPolicyPage() {
  return (
    <LegalLayout
      badge="Legal"
      title="Privacy Policy"
      subtitle="Clear, straightforward terms explaining what data SensAI stores and how you stay in control of your career records."
      updatedAt="December 2026"
    >
      {SECTIONS.map((section) => (
        <section
          key={section.title}
          className="relative overflow-hidden rounded-2xl border border-white/[0.08] bg-[#111113] p-6 sm:p-7"
        >
          <div
            aria-hidden
            className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-white/20 to-transparent"
          />
          <h2 className="text-base font-semibold tracking-tight text-[#FAFAFA] sm:text-lg">
            {section.title}
          </h2>
          <ul className="mt-4 space-y-2.5 text-sm leading-relaxed text-[#A1A1AA]">
            {section.items.map((item) => (
              <li key={item} className="flex items-start gap-2.5">
                <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-white/40" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </LegalLayout>
  );
}
