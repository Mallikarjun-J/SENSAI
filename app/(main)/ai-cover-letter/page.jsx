import { getCoverLetters } from "@/actions/cover-letter";
import Link from "next/link";
import { Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import CoverLetterList from "./_components/cover-letter-list";

export default async function CoverLetterPage() {
  const coverLetters = await getCoverLetters();

  return (
    <div>
      <div className="mb-5 flex flex-col items-start justify-between gap-3 md:flex-row md:items-center">
        <h1 className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-bold gradient-title">My Cover Letters</h1>
        <Button asChild>
          <Link href="/ai-cover-letter/new">
            <Plus className="h-4 w-4" />
            Create New
          </Link>
        </Button>
      </div>

      <CoverLetterList coverLetters={coverLetters} />
    </div>
  );
}