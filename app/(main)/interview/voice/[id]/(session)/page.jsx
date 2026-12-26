import BackButton from "@/components/back-button";
import ScrollToTop from "@/components/scroll-to-top";
import { redirect } from "next/navigation";
import { currentUser } from "@clerk/nextjs/server";
import { auth } from "@clerk/nextjs/server";
import Agent from "../../../_components/agent";
import DisplayTechIcons from "../../../_components/display-tech-icons";
import { getVoiceInterviewById, getVoiceFeedbackByInterviewId } from "@/actions/interview";
import prisma from "@/lib/prisma";
import { isValidId } from "@/lib/validation";

export async function generateMetadata({ params }) {
  const { userId } = await auth();
  if (!userId) return { title: "Voice Interview - SensAI" };
  const { id } = await params;
  if (!isValidId(id)) return { title: "Voice Interview - SensAI" };
  const interview = await getVoiceInterviewById(id);
  return {
    title: interview ? `${interview.role} Interview - SensAI` : "Voice Interview - SensAI",
  };
}

export default async function VoiceInterviewSessionPage({ params }) {
  const { id } = await params;

  const clerkUser = await currentUser();
  if (!clerkUser) redirect("/sign-in");
  if (!isValidId(id)) redirect("/interview");

  const dbUser = await prisma.user.findUnique({
    where: { clerkUserId: clerkUser.id },
    select: { id: true, name: true },
  });
  if (!dbUser) redirect("/onboarding");

  const interview = await getVoiceInterviewById(id);
  if (!interview) redirect("/interview");

  const feedback = await getVoiceFeedbackByInterviewId({
    interviewId: interview.id,
  });

  const userName =
    dbUser.name ||
    clerkUser.fullName ||
    `${clerkUser.firstName ?? clerkUser.first_name ?? ""} ${clerkUser.lastName ?? clerkUser.last_name ?? ""}`.trim() ||
    "Candidate";

  return (
    <div className="space-y-8">
      <ScrollToTop />
      {/* Header */}
      <div className="flex flex-col gap-4">
        <BackButton href="/interview/voice" label="Back to Voice Interviews" />

        <div className="flex flex-row gap-4 items-center justify-between flex-wrap">
          <div className="flex flex-row gap-3 items-center flex-wrap">
            <h1 className="capitalize text-2xl font-bold text-white">
              {interview.role} Interview
            </h1>
            <DisplayTechIcons techStack={interview.techstack} />
          </div>

          <span className="px-4 py-1.5 rounded-md bg-white/5 border border-white/10 text-sm text-muted-foreground">
            {interview.type}
          </span>
        </div>

        <p className="text-sm text-muted-foreground">
          {interview.level} level · {interview.questions.length} questions prepared
        </p>
      </div>

      {/* Agent */}
      <Agent
        userName={userName}
        userImageUrl={clerkUser.imageUrl}
        interviewId={interview.id}
        type="interview"
        feedbackId={feedback?.id}
      />
    </div>
  );
}
