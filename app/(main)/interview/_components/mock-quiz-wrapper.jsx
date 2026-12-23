"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Loader2, RotateCcw, ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import { generateQuiz, saveQuizResult } from "@/actions/interview";
import MockQuizForm from "./mock-quiz-form";
import QuizResult from "./quiz-result";
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Label } from "@/components/ui/label";
import { formatPlainText } from "@/lib/utils";

// States: "setup" | "generating" | "quiz" | "saving" | "result"

export default function MockQuizWrapper({ defaultTopic = "", defaultTopics = [] }) {
  const router = useRouter();
  const [stage, setStage] = useState("setup");
  const [config, setConfig] = useState(null);
  const [questions, setQuestions] = useState([]);
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [answers, setAnswers] = useState([]);
  const [showExplanation, setShowExplanation] = useState(false);
  const [result, setResult] = useState(null);
  const [saving, setSaving] = useState(false);

  // ── Form submit → generate ──────────────────────────────────────────────────
  const handleGenerate = async (formConfig) => {
    setConfig(formConfig);
    setStage("generating");
    try {
      const qs = await generateQuiz(formConfig);
      if (!qs || qs.length === 0) {
        toast.error("No questions were generated. Please try again.");
        setStage("setup");
        return;
      }
      setQuestions(qs);
      setAnswers(new Array(qs.length).fill(null));
      setCurrentQuestion(0);
      setShowExplanation(false);
      setStage("quiz");
    } catch (err) {
      toast.error(err?.message || "Failed to generate questions. Please try again.");
      setStage("setup");
    }
  };

  // ── Quiz interactions ───────────────────────────────────────────────────────
  const handleAnswer = (answer) => {
    const updated = [...answers];
    updated[currentQuestion] = answer;
    setAnswers(updated);
  };

  const handleNext = () => {
    if (currentQuestion < questions.length - 1) {
      setCurrentQuestion((prev) => prev + 1);
      setShowExplanation(false);
    } else {
      finishQuiz();
    }
  };

  const finishQuiz = async () => {
    const score =
      (answers.filter((a, i) => a === questions[i].correctAnswer).length /
        questions.length) *
      100;
    setSaving(true);
    setStage("saving");
    try {
      const res = await saveQuizResult(questions, answers, score);
      toast.success("Quiz completed!");
      if (res?.id) {
        router.push(`/interview/mock/${res.id}`);
        return;
      }
      setResult(res);
      setStage("result");
      setSaving(false);
    } catch (err) {
      toast.error(err?.message || "Failed to save quiz results.");
      setStage("quiz"); // keep quiz visible so user doesn't lose answers
      setSaving(false);
    }
  };

  // ── Restart with same config ────────────────────────────────────────────────
  const handleRetry = () => {
    setResult(null);
    setQuestions([]);
    setAnswers([]);
    setCurrentQuestion(0);
    setShowExplanation(false);
    setStage("setup");
  };

  // ──────────────────────────────────────────────────────────────────────────
  // RENDER
  // ──────────────────────────────────────────────────────────────────────────

  const pageHeader = (
    <div className="flex flex-col gap-2">
      <Button
        variant="outline"
        size="sm"
        asChild
        className="w-fit gap-1.5 border-white/15 bg-white/[0.04] text-zinc-300 hover:bg-white/10 hover:text-white"
      >
        <Link href="/interview">
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to Interview Preparation
        </Link>
      </Button>
      <h1 className="text-3xl sm:text-4xl md:text-5xl font-bold gradient-title">
        Mock Quiz
      </h1>
      <p className="text-muted-foreground text-sm sm:text-base">
        Configure your quiz and let AI generate targeted MCQ questions for you.
      </p>
    </div>
  );

  // 1. Setup form
  if (stage === "setup") {
    return (
      <div className="space-y-6">
        {pageHeader}
        <MockQuizForm
          defaultTopic={defaultTopic}
          defaultTopics={defaultTopics}
          onGenerate={handleGenerate}
        />
      </div>
    );
  }

  // 2. Generating screen
  if (stage === "generating") {
    return (
      <div className="space-y-6">
        {pageHeader}
        <div className="flex flex-col items-center justify-center min-h-[340px] gap-6 text-center">
          <div className="rounded-xl border border-white/15 bg-zinc-950 text-white shadow-sm p-12 flex flex-col items-center gap-5 w-full max-w-md">
            <Loader2 className="h-10 w-10 text-primary animate-spin" />
            <div>
              <p className="text-white font-semibold text-lg">Generating your quiz…</p>
              <p className="text-muted-foreground text-sm mt-1">
                AI is crafting {config?.questionCount ?? 10} tailored questions on{" "}
                <span className="text-white font-medium">{config?.topic}</span>
              </p>
            </div>
            <div className="flex flex-wrap gap-2 justify-center">
              {[
                config?.difficulty,
                config?.type,
                ...(config?.topics?.slice(0, 3) ?? []),
              ]
                .filter(Boolean)
                .map((tag) => (
                  <span
                    key={tag}
                    className="text-[11px] px-2.5 py-0.5 rounded-md bg-primary/15 text-primary border border-primary/20"
                  >
                    {tag}
                  </span>
                ))}
            </div>
          </div>
        </div>
      </div>
    );
  }

  // 3. Quiz screen
  if (stage === "quiz" || stage === "saving") {
    const question = questions[currentQuestion];
    const progress = ((currentQuestion + 1) / questions.length) * 100;

    return (
      <div className="w-full max-w-3xl mx-auto space-y-3.5">
        {/* Compact bar: Back + config summary badges */}
        <div className="flex items-center justify-between flex-wrap gap-2">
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
          <div className="flex flex-wrap gap-2">
            <span className="text-xs px-2.5 py-0.5 rounded-md bg-white/5 border border-white/10 text-muted-foreground">
              {config?.topic}
            </span>
            <span className="text-xs px-2.5 py-0.5 rounded-md bg-primary/10 border border-primary/20 text-primary font-medium">
              {config?.difficulty}
            </span>
            <span className="text-xs px-2.5 py-0.5 rounded-md bg-white/5 border border-white/10 text-muted-foreground">
              {config?.type}
            </span>
          </div>
        </div>

        {/* Progress bar */}
        <div className="w-full h-1.5 rounded-full bg-white/10 overflow-hidden">
          <div
            className="h-full bg-primary rounded-full transition-all duration-500"
            style={{ width: `${progress}%` }}
          />
        </div>

        <Card className="border border-white/15 bg-zinc-950 text-white shadow-sm py-0 gap-0">
          <CardHeader className="px-5 py-3.5 border-b border-white/10">
            <CardTitle className="flex items-center justify-between gap-2 text-sm font-semibold text-white">
              <span>
                Question {currentQuestion + 1}{" "}
                <span className="text-muted-foreground font-normal text-xs">
                  of {questions.length}
                </span>
              </span>
              <span className="text-xs font-normal text-muted-foreground">
                {config?.topic} · {config?.difficulty}
              </span>
            </CardTitle>
          </CardHeader>

          <CardContent className="p-4 sm:p-5 space-y-3.5">
            <p className="text-sm sm:text-[15px] font-semibold text-white leading-snug whitespace-pre-line">
              {formatPlainText(question.question)}
            </p>
            <RadioGroup
              onValueChange={handleAnswer}
              value={answers[currentQuestion]}
              className="space-y-2"
            >
              {question.options.map((option, idx) => {
                const isSelected = answers[currentQuestion] === option;
                return (
                  <label
                    key={idx}
                    htmlFor={`opt-${idx}`}
                    className={`flex items-start gap-3 px-3.5 py-2.5 rounded-md border transition-all cursor-pointer ${
                      isSelected
                        ? "bg-primary/10 border-primary shadow-sm"
                        : "bg-white/[0.02] border-white/10 hover:border-primary/40 hover:bg-white/[0.04]"
                    }`}
                  >
                    <RadioGroupItem
                      value={option}
                      id={`opt-${idx}`}
                      className="mt-0.5 shrink-0"
                    />
                    <span className="text-sm font-normal text-zinc-200 flex-1 leading-snug">
                      {formatPlainText(option)}
                    </span>
                  </label>
                );
              })}
            </RadioGroup>

            {showExplanation && (
              <div className="p-3.5 bg-white/[0.03] border border-white/10 rounded-md space-y-1">
                <p className="font-semibold text-xs uppercase tracking-wide text-white">
                  Explanation
                </p>
                <p className="text-muted-foreground text-sm leading-relaxed whitespace-pre-line">
                  {formatPlainText(question.explanation)}
                </p>
              </div>
            )}
          </CardContent>

          <CardFooter className="px-5 py-3.5 [.border-t]:pt-3.5 flex flex-col-reverse sm:flex-row items-stretch sm:items-center justify-between gap-3 border-t border-white/10">
            {!showExplanation ? (
              <Button
                onClick={() => setShowExplanation(true)}
                variant="outline"
                disabled={!answers[currentQuestion]}
                className="w-full sm:w-auto"
              >
                Show Explanation
              </Button>
            ) : (
              <div className="hidden sm:block" />
            )}
            <Button
              onClick={handleNext}
              disabled={!answers[currentQuestion] || saving}
              className="w-full sm:w-auto ml-auto font-semibold"
            >
              {saving && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              {currentQuestion < questions.length - 1 ? "Next Question" : "Finish Quiz"}
            </Button>
          </CardFooter>
        </Card>
      </div>
    );
  }

  // 4. Saving screen
  if (stage === "saving") {
    return (
      <div className="space-y-6">
        {pageHeader}
        <div className="flex flex-col items-center justify-center min-h-[300px] gap-4">
          <Loader2 className="h-9 w-9 text-primary animate-spin" />
          <p className="text-muted-foreground text-sm font-medium">Saving your results…</p>
        </div>
      </div>
    );
  }

  // 5. Result screen fallback
  if (stage === "result" && result) {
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
        <QuizResult result={result} hideStartNew />
        <div className="flex flex-col sm:flex-row gap-4">
          <Button onClick={handleRetry} className="flex-1 gap-2">
            <RotateCcw className="h-4 w-4" />
            Start New Quiz
          </Button>
          <Button variant="outline" asChild className="flex-1">
            <Link href="/interview">Back to Quiz Practice</Link>
          </Button>
        </div>
      </div>
    );
  }

  return null;
}
