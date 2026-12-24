import { auth } from "@clerk/nextjs/server";
import { notFound, redirect } from "next/navigation";
import { getResumeById } from "@/actions/resume";
import { BuilderClient } from "@/app/(main)/resume/_components/BuilderClient";

export const dynamic = "force-dynamic";

const HEX_COLOR_RE = /^#[0-9a-fA-F]{6}$/;

export default async function BuilderPage({ params }) {
  const { userId } = await auth();
  if (!userId) {
    redirect("/sign-in");
  }

  const { id } = await params;

  let resume;
  try {
    resume = await getResumeById(id);
  } catch {
    notFound();
  }
  if (!resume) {
    notFound();
  }

  const rawPersonalInfo =
    typeof resume.personalInfo === "object" && resume.personalInfo ? resume.personalInfo : {};
  const sanitizedPersonalInfo = Object.fromEntries(
    Object.entries(rawPersonalInfo).filter(([key]) => !key.startsWith("_"))
  );

  const safeColor =
    typeof resume.ascentColor === "string" && HEX_COLOR_RE.test(resume.ascentColor)
      ? resume.ascentColor
      : "#a78bfa";
  const rawScale = Number(resume.fontScale);
  const safeFontScale =
    Number.isFinite(rawScale) && rawScale > 2 ? Math.min(14, Math.max(7, rawScale)) : 10.5;

  const initial = {
    template: resume.template ?? "classic",
    ascentColor: safeColor,
    font: typeof rawPersonalInfo._font === "string" ? rawPersonalInfo._font : "inter",
    fontScale: safeFontScale,
    professionalSummary: resume.professionalSummary ?? "",
    skills: Array.isArray(resume.skills) ? resume.skills : [],
    personalInfo: sanitizedPersonalInfo,
    experience: Array.isArray(resume.experience) ? resume.experience : [],
    projects: Array.isArray(resume.projects) ? resume.projects : [],
    education: Array.isArray(resume.education) ? resume.education : [],
    sectionOrder: Array.isArray(resume.sectionOrder) && resume.sectionOrder.length
      ? resume.sectionOrder
      : ["summary", "experience", "education", "projects", "skills"],
    hiddenSections: Array.isArray(resume.hiddenSections)
      ? resume.hiddenSections
      : Array.isArray(rawPersonalInfo._hiddenSections)
      ? rawPersonalInfo._hiddenSections
      : [],
    customSections: Array.isArray(resume.customSections) ? resume.customSections : [],
  };

  return <BuilderClient asChild resumeId={id} initial={initial} />;
}
