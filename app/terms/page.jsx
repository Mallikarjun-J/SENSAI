import Link from "next/link";
import LegalLayout from "@/components/landing/legal-layout";

export const metadata = {
  title: "Terms of Service - SensAI",
  description: "Terms governing access to and use of the SensAI AI career coaching workspace.",
};

const SECTIONS = [
  {
    title: "1. Overview of Service & Eligibility",
    items: [
      "SensAI provides AI-assisted career preparation tools, including Industry Insights, a multi-template Resume Builder, ATS Resume Analyzer, Cover Letter Generator, Mock Quizzes, LiveKit Voice Interviews, and Career Roadmaps.",
      "You must be at least 13 years old (or the minimum age required in your jurisdiction) and maintain an authenticated account via Clerk to save workspaces, upload resumes, or run personalized AI tools.",
    ],
  },
  {
    title: "2. AI Outputs & Advisory Disclaimer",
    items: [
      "ATS compatibility scores, interview evaluations, salary ranges, generated cover letters, and roadmap recommendations are informational estimates produced by third-party AI models.",
      "SensAI does not guarantee interviews, job offers, or hiring outcomes. You are responsible for reviewing and verifying all resumes, cover letters, and details before submitting job applications.",
    ],
  },
  {
    title: "3. Ownership & Intellectual Property",
    items: [
      "You retain full ownership of the personal details, resumes, PDF uploads, cover letters, and career information you enter into SensAI.",
      "You grant the SensAI operator permission only to store and process those inputs to render previews, run requested AI analyses, and deliver voice interview sessions.",
      "The SensAI platform—including its software, design, resume templates, layout code, and branding—remains the intellectual property of the SensAI operator and may not be copied, redistributed, or resold without permission.",
    ],
  },
  {
    title: "4. Fair Use & Service Limits",
    items: [
      "To keep the workspace fast and reliable for everyone, resource-intensive actions enforce rate limits (including 5 resume analyses/hour, 3 roadmap generations/hour, 5 cover letters/hour, 4MB max PDF uploads, and up to 5 PDF-imported resumes).",
      "You agree not to automate bulk scraping, probe or bypass rate limits and authentication checks, or upload unlawful or malicious content.",
    ],
  },
  {
    title: "5. Account Termination",
    items: [
      "You may stop using SensAI and permanently delete your account and stored data at any time through Dashboard → Edit Profile.",
      "SensAI may suspend or restrict access if an account engages in abuse or threatens service availability.",
    ],
  },
  {
    title: "6. Warranty, Liability & Contact",
    items: [
      "SensAI is provided on an \"as is\" and \"as available\" basis without warranties of uninterrupted availability, fitness for a particular purpose, or accuracy of AI-generated outputs.",
      "To the maximum extent permitted by applicable law, the SensAI operator is not liable for indirect, incidental, special, or consequential damages, lost opportunities, or loss of data arising from use of the service, reliance on AI suggestions, or temporary outages.",
      "These terms are governed by the laws applicable to the SensAI operator's jurisdiction unless local consumer law requires otherwise. Questions may be sent to the SensAI operator via the Contact form on the home page.",
    ],
  },
];

export default function TermsOfServicePage() {
  return (
    <LegalLayout
      badge="Legal"
      title="Terms of Service"
      subtitle="The rules and responsibilities for using SensAI's resume, interview, cover letter, and roadmap tools."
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
      <p className="px-1 text-xs leading-relaxed text-[#A1A1AA]">
        For details on how personal information, uploads, and third-party services are handled, see our{" "}
        <Link href="/privacy" className="text-[#FAFAFA] underline underline-offset-4 hover:text-zinc-300">
          Privacy Policy
        </Link>
        .
      </p>
    </LegalLayout>
  );
}
