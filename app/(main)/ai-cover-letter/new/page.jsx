import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import CoverLetterGenerator from "../_components/cover-letter-generator";

export default function NewCoverLetterPage() {
  return (
    <div className="container mx-auto py-6">
      <div className="flex flex-col space-y-2">
        <Button
          variant="outline"
          size="sm"
          asChild
          className="w-fit gap-1.5 border-white/15 bg-white/[0.04] text-zinc-300 hover:bg-white/10 hover:text-white"
        >
          <Link href="/ai-cover-letter">
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to Cover Letters
          </Link>
        </Button>

        <div className="pb-6">
          <h1 className="text-6xl font-bold gradient-title">
            Create Cover Letter
          </h1>
          <p className="text-muted-foreground">
            Generate a tailored cover letter for your job application
          </p>
        </div>
      </div>

      <CoverLetterGenerator />
    </div>
  );
}