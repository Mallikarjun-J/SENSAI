import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import { getCoverLetter } from "@/actions/cover-letter";
import CoverLetterPreview from "../_components/cover-letter-preview";

export default async function EditCoverLetterPage({ params }) {
  const { id } = await params;
  const coverLetter = await getCoverLetter(id);

  return (
    <div className="container mx-auto py-2">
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

        <h1 className="text-2xl sm:text-3xl md:text-4xl lg:text-5xl font-bold gradient-title mb-4 break-words">
          {coverLetter?.jobTitle} at {coverLetter?.companyName}
        </h1>
      </div>

      <CoverLetterPreview content={coverLetter?.content} id={coverLetter?.id} />
    </div>
  );
}
