import BackButton from "@/components/back-button";
import CoverLetterGenerator from "../_components/cover-letter-generator";

export default function NewCoverLetterPage() {
  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4">
        <BackButton href="/ai-cover-letter" label="Back to Cover Letters" />

        <div>
          <h1 className="text-3xl sm:text-4xl md:text-5xl font-bold gradient-title">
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