"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { generateCoverLetter } from "@/actions/cover-letter";
import { getFriendlyErrorMessage } from "@/lib/friendly-error";
import useFetch from "@/hooks/use-fetch";
import { coverLetterSchema } from "@/app/lib/schema";
import { useEffect } from "react";
import { useRouter } from "next/navigation";

export default function CoverLetterGenerator() {
  const router = useRouter();

  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
  } = useForm({
    resolver: zodResolver(coverLetterSchema),
  });

  const {
    loading: generating,
    fn: generateLetterFn,
    data: generatedLetter,
  } = useFetch(generateCoverLetter);

  // Update content when letter is generated
  useEffect(() => {
    if (generatedLetter) {
      toast.success("Cover letter generated successfully!");
      router.push(`/ai-cover-letter/${generatedLetter.id}`);
      reset();
    }
  }, [generatedLetter, reset, router]);

  const onSubmit = async (data) => {
    try {
      await generateLetterFn(data);
    } catch (error) {
      toast.error(
        getFriendlyErrorMessage(error, "Failed to generate cover letter. Please try again.")
      );
    }
  };

  return (
    <div className="mx-auto w-full max-w-2xl">
      <Card className="rounded-xl border border-white/50 bg-[#0A0A0A] text-white shadow-sm">
        <CardHeader>
          <CardTitle className="text-base font-bold">Job Details</CardTitle>
          <CardDescription>
            Provide information about the position you&apos;re applying for
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
            {/* Form fields remain the same */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="companyName" className="text-sm font-medium text-white">Company Name</Label>
                <Input
                  id="companyName"
                  placeholder="Enter company name"
                  className="h-11 rounded-md border-white/10 bg-white/5 dark:bg-white/5 px-4 text-sm text-white placeholder:text-muted-foreground shadow-none focus-visible:border-primary/50 focus-visible:ring-0"
                  {...register("companyName")}
                />
                {errors.companyName && (
                  <p className="text-sm text-red-500">
                    {errors.companyName.message}
                  </p>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="jobTitle" className="text-sm font-medium text-white">Job Title</Label>
                <Input
                  id="jobTitle"
                  placeholder="Enter job title"
                  className="h-11 rounded-md border-white/10 bg-white/5 dark:bg-white/5 px-4 text-sm text-white placeholder:text-muted-foreground shadow-none focus-visible:border-primary/50 focus-visible:ring-0"
                  {...register("jobTitle")}
                />
                {errors.jobTitle && (
                  <p className="text-sm text-red-500">
                    {errors.jobTitle.message}
                  </p>
                )}
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="jobDescription" className="text-sm font-medium text-white">Job Description</Label>
              <Textarea
                id="jobDescription"
                placeholder="Paste the job description here"
                className="h-32 resize-y rounded-md border-white/10 bg-white/5 dark:bg-white/5 px-4 py-3 text-sm text-white placeholder:text-muted-foreground shadow-none focus-visible:border-primary/50 focus-visible:ring-0"
                {...register("jobDescription")}
              />
              {errors.jobDescription && (
                <p className="text-sm text-red-500">
                  {errors.jobDescription.message}
                </p>
              )}
            </div>

            <div className="border-t border-white/10 pt-5">
              <Button
                type="submit"
                disabled={generating}
                className="h-11 w-full cursor-pointer rounded-md bg-white font-semibold text-black hover:bg-white/90"
              >
                {generating ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Generating...
                  </>
                ) : (
                  "Generate Cover Letter"
                )}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}