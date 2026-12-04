import { ArrowLeft, RotateCcw } from "lucide-react";
import Link from "next/link";
import { redirect } from "next/navigation";
import { auth } from "@clerk/nextjs/server";
import { Button } from "@/components/ui/button";
import { getAssessmentById } from "@/actions/interview";
import QuizResult from "../../_components/quiz-result";

export const metadata = {
  title: "Quiz Results - SensAI",
  description: "Review your MCQ quiz performance and AI improvement recommendations",
};

export default async function QuizResultPage({ params }) {
  const { id } = await params;

  const { userId: clerkUserId } = await auth();
  if (!clerkUserId) redirect("/sign-in");

  const assessment = await getAssessmentById(id);
  if (!assessment) redirect("/interview");

  return (
    <div className="w-full max-w-4xl lg:max-w-5xl mx-auto space-y-6 pb-12">
      <Button
        variant="outline"
        size="sm"
        asChild
        className="w-fit gap-1.5 border-white/15 bg-white/[0.04] text-zinc-300 hover:bg-white/10 hover:text-white"
      >
        <Link href="/interview">
          <ArrowLeft className="h-3.5 w-3.5" />
          Back
        </Link>
      </Button>

      <QuizResult result={assessment} hideStartNew />

      <div className="flex flex-col sm:flex-row gap-4">
        <Button asChild className="flex-1 gap-2">
          <Link href="/interview/mock">
            <RotateCcw className="h-4 w-4" />
            Start New Quiz
          </Link>
        </Button>
        <Button variant="outline" asChild className="flex-1">
          <Link href="/interview">Back to Quiz Practice</Link>
        </Button>
      </div>
    </div>
  );
}
