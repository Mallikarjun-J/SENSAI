"use client";

import { useState } from "react";
import { format } from "date-fns";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Trash2, Loader2 } from "lucide-react";
import { toast } from "sonner";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { deleteAssessment } from "@/actions/interview";
import { ConfirmDeleteDialog } from "@/components/confirm-delete-dialog";
import { formatPlainText } from "@/lib/utils";

export default function QuizList({ assessments }) {
  const router = useRouter();
  const [deletingId, setDeletingId] = useState(null);

  const handleDeleteQuiz = async (id) => {
    setDeletingId(id);
    try {
      await deleteAssessment(id);
      toast.success("Quiz deleted");
      router.refresh();
    } catch {
      toast.error("Failed to delete quiz");
    } finally {
      setDeletingId(null);
    }
  };

  return (
      <Card className="min-w-0 border border-white/50">
        <CardHeader>
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <CardTitle className="text-base font-bold">
                Recent Quizzes
              </CardTitle>
              <CardDescription>
                Review your past quiz performance
              </CardDescription>
            </div>
            <Button
              variant="outline"
              onClick={() => router.push("/interview/mock")}
              className="self-start shrink-0 border-white/20 sm:self-auto"
            >
              Start New Quiz
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          <div className="space-y-4 ">
            {assessments?.map((assessment, i) => (
              <Card
                key={assessment.id}
                className="cursor-pointer hover:bg-muted/80 transition-colors border border-white/20 relative"
                onClick={() => router.push(`/interview/mock/${assessment.id}`)}
              >
                {/* Delete button */}
                <div className="absolute top-3 right-3 z-10" onClick={(e) => e.stopPropagation()}>
                  <ConfirmDeleteDialog
                    trigger={
                      <button
                        disabled={deletingId === assessment.id}
                        className="w-7 h-7 rounded-md border border-white/10 bg-background flex items-center justify-center text-muted-foreground hover:text-red-400 hover:border-red-500/30 transition-colors"
                        title="Delete quiz"
                      >
                        {deletingId === assessment.id
                          ? <Loader2 className="h-3.5 w-3.5 animate-spin" />
                          : <Trash2 className="h-3.5 w-3.5" />}
                      </button>
                    }
                    title={`Delete Quiz ${i + 1}?`}
                    description="This will permanently delete this quiz assessment. This action cannot be undone."
                    onConfirm={() => handleDeleteQuiz(assessment.id)}
                    loading={deletingId === assessment.id}
                  />
                </div>

                <CardHeader>
                  <CardTitle className="gradient-title text-2xl pr-8">
                    Quiz {i + 1}
                  </CardTitle>
                  <CardDescription className="flex justify-between w-full">
                    <div>Score: {assessment.quizScore.toFixed(1)}%</div>
                    <div suppressHydrationWarning>
                      {format(
                        new Date(assessment.createdAt),
                        "MMMM dd, yyyy HH:mm"
                      )}
                    </div>
                  </CardDescription>
                </CardHeader>
                {assessment.improvementTip && (
                  <CardContent>
                    <p className="text-sm text-muted-foreground line-clamp-3 whitespace-pre-line">
                      {formatPlainText(assessment.improvementTip)}
                    </p>
                  </CardContent>
                )}
              </Card>
            ))}
          </div>
        </CardContent>
      </Card>
  );
}