import { auth } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";
import prisma from "@/lib/prisma";
import MockQuizWrapper from "../_components/mock-quiz-wrapper";

export const metadata = {
  title: "Mock Quiz - SensAI",
  description: "Configure and take a custom AI-generated MCQ quiz",
};

export default async function MockInterviewPage() {
  const { userId: clerkUserId } = await auth();
  if (!clerkUserId) redirect("/sign-in");

  await prisma.user.findUnique({
    where: { clerkUserId },
    select: { industry: true },
  });

  return (
    <div className="w-full max-w-4xl lg:max-w-5xl mx-auto">
      <MockQuizWrapper defaultTopics={[]} />
    </div>
  );
}
