import { RotateCcw } from "lucide-react";
import BackButton from "@/components/back-button";
import Link from "next/link";
import { redirect } from "next/navigation";
import { auth } from "@clerk/nextjs/server";
import { Button } from "@/components/ui/button";
import { getAssessmentById } from "@/actions/interview";
import { isValidId } from "@/lib/validation";
import QuizResult from "../../_components/quiz-result";

export const metadata = {
  title: "Quiz Results - SensAI",
  description: "Review your MCQ quiz performance and AI improvement recommendations",
};

export default async function QuizResultPage({ params }) {
  const { id } = await params;

  const { userId: clerkUserId } = await auth();
  if (!clerkUserId) redirect("/sign-in");
  if (!isValidId(id)) redirect("/interview");

  const assessment = await getAssessmentById(id);
  if (!assessment) redirect("/interview");

  const assessmentDto = {
    id: assessment.id,
    quizScore: assessment.quizScore,
    questions: assessment.questions,
    category: assessment.category,
    improvementTip: assessment.improvementTip,
    createdAt: assessment.createdAt,
  };

  return (
    <div className="w-full max-w-4xl lg:max-w-5xl mx-auto space-y-4 pb-12">
      <BackButton href="/interview" label="Back to Interview Prep" />

      <QuizResult result={assessmentDto} hideStartNew />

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
