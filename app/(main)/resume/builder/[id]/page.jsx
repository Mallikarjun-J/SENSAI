import { auth } from "@clerk/nextjs/server";
import { notFound, redirect } from "next/navigation";
import { getResumeById } from "@/actions/resume";
import { isValidId } from "@/lib/validation";
import { BuilderClient } from "@/app/(main)/resume/_components/BuilderClient";

export const dynamic = "force-dynamic";

const HEX_COLOR_RE = /^#[0-9a-fA-F]{6}$/;
const ALLOWED_TEMPLATES = new Set(["classic", "modern", "minimal", "photo", "tech"]);
const ALLOWED_FONTS = new Set([
  "inter",
  "lato",
  "roboto",
  "poppins",
  "raleway",
  "nunito",
  "source-sans",
  "merriweather",
  "playfair",
  "eb-garamond",
  "georgia",
  "times",
]);

export default async function BuilderPage({ params }) {
  const { userId } = await auth();
  if (!userId) {
    redirect("/sign-in");
  }

  const { id } = await params;
  if (!isValidId(id)) {
    notFound();
  }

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

  const safeTemplate = ALLOWED_TEMPLATES.has(resume.template) ? resume.template : "classic";
  const safeFont = ALLOWED_FONTS.has(rawPersonalInfo._font) ? rawPersonalInfo._font : "inter";
  const rawHiddenSections = Array.isArray(resume.hiddenSections)
    ? resume.hiddenSections
    : Array.isArray(rawPersonalInfo._hiddenSections)
    ? rawPersonalInfo._hiddenSections
    : [];
  const safeHiddenSections = rawHiddenSections.filter((section) => typeof section === "string");

  const initial = {
    template: safeTemplate,
    ascentColor: safeColor,
    font: safeFont,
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
    hiddenSections: safeHiddenSections,
    customSections: Array.isArray(resume.customSections) ? resume.customSections : [],
  };

  return <BuilderClient resumeId={resume.id} initial={initial} />;
}
