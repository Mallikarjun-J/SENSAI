import { redirect, notFound } from "next/navigation";
import { auth } from "@clerk/nextjs/server";
import BackButton from "@/components/back-button";
import { getCoverLetter } from "@/actions/cover-letter";
import CoverLetterPreview from "../_components/cover-letter-preview";

export default async function EditCoverLetterPage({ params }) {
  const { userId } = await auth();
  if (!userId) redirect("/sign-in");

  const { id } = await params;
  const coverLetter = await getCoverLetter(id);
  if (!coverLetter) notFound();

  return (
    <div className="container mx-auto py-2">
      <div className="flex flex-col gap-4">
        <BackButton href="/ai-cover-letter" label="Back to Cover Letters" />

        <h1 className="text-2xl sm:text-3xl md:text-4xl lg:text-5xl font-bold gradient-title mb-4 break-words">
          {coverLetter.jobTitle} at {coverLetter.companyName}
        </h1>
      </div>

      <CoverLetterPreview content={coverLetter.content} id={coverLetter.id} />
    </div>
  );
}
