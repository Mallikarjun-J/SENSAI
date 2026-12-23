import Link from "next/link";
import { redirect } from "next/navigation";
import { auth } from "@clerk/nextjs/server";
import { Button } from "@/components/ui/button";
import { ArrowLeft } from "lucide-react";
import UploadForm from "../_components/upload-form";
import prisma from "@/lib/prisma";

export const metadata = {
  title: "Analyze Resume - SensAI",
  description: "Upload your resume for AI-powered analysis",
};

// Server-side clock helper outside component scope for react-hooks/purity compliance
const getCurrentTimestamp = () => Date.now();

export default async function NewAnalysisPage() {
  const { userId } = await auth();
  if (!userId) redirect("/sign-in");

  // Fetch user's resume builder resumes for the "Resume Builder" source option
  const dbUser = await prisma.user.findUnique({
    where: { clerkUserId: userId },
    select: { id: true },
  });

  const builderResumes = dbUser
    ? await prisma.resume.findMany({
        where: { userId: dbUser.id },
        orderBy: { updatedAt: "desc" },
        select: { id: true, title: true, template: true, updatedAt: true },
      })
    : [];

  const now = getCurrentTimestamp();
  const resumes = builderResumes.map((r) => ({
    id: r.id,
    title: r.title,
    template: r.template,
    updatedAt: r.updatedAt.toISOString(),
  }));

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-2">
        <Button
          variant="outline"
          size="sm"
          asChild
          className="w-fit gap-1.5 border-white/15 bg-white/[0.04] text-zinc-300 hover:bg-white/10 hover:text-white"
        >
          <Link href="/resume-analyzer">
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to Analyzer
          </Link>
        </Button>
        <h1 className="text-2xl sm:text-3xl md:text-4xl font-bold gradient-title">Analyze Your Resume</h1>
        <p className="text-muted-foreground">
          Get AI feedback on ATS compatibility, content, structure, tone, and skills.
        </p>
      </div>

      {/* Form card */}
      <div className="max-w-2xl mx-auto rounded-xl border border-white/20 bg-card text-card-foreground shadow-sm p-4 sm:p-8">
        <UploadForm resumes={resumes} now={now} />
      </div>
    </div>
  );
}
