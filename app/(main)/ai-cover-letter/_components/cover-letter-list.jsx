"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { format } from "date-fns";
import { Eye, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { getFriendlyErrorMessage } from "@/lib/friendly-error";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { deleteCoverLetter } from "@/actions/cover-letter";

function cleanSnippet(raw) {
  if (typeof raw !== "string") return "";
  return raw
    .replace(/[\r\n\t]+/g, " ")
    .replace(/^\s*[-*•]+\s+/g, "")
    .replace(/\s+[-*•]+\s+/g, " · ")
    .replace(/\s{2,}/g, " ")
    .trim();
}

export default function CoverLetterList({ coverLetters }) {
  const router = useRouter();

  const handleDelete = async (id) => {
    try {
      await deleteCoverLetter(id);
      toast.success("Cover letter deleted successfully!");
      router.refresh();
    } catch (error) {
      toast.error(
        getFriendlyErrorMessage(error, "Failed to delete cover letter. Please try again.")
      );
    }
  };

  if (!coverLetters?.length) {
    return (
      <Card className="border border-white/50">
        <CardHeader>
          <CardTitle>No Cover Letters Yet</CardTitle>
          <CardDescription>
            Create your first cover letter to get started
          </CardDescription>
        </CardHeader>
      </Card>
    );
  }

  return (
    <div className="space-y-4">
      {coverLetters.map((letter) => (
        <Card
          key={letter.id}
          className="group relative border border-white/50 transition-colors hover:border-white/75 hover:bg-muted/80"
        >
          <CardHeader>
            <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-start">
              <div className="min-w-0">
                <CardTitle className="text-xl break-words">
                  <Link
                    href={`/ai-cover-letter/${letter.id}`}
                    className="gradient-title transition-opacity hover:opacity-85 focus-visible:underline focus-visible:outline-none"
                  >
                    {letter.jobTitle} at {letter.companyName}
                  </Link>
                </CardTitle>
                <CardDescription>
                  Created {format(new Date(letter.createdAt), "PPP")}
                </CardDescription>
              </div>
              <div className="flex shrink-0 space-x-2 self-start">
                <Button
                  variant="outline"
                  size="icon"
                  asChild
                >
                  <Link
                    href={`/ai-cover-letter/${letter.id}`}
                    aria-label={`View cover letter for ${letter.jobTitle} at ${letter.companyName}`}
                  >
                    <Eye className="h-4 w-4" />
                  </Link>
                </Button>
                <AlertDialog>
                  <AlertDialogTrigger asChild>
                    <Button
                      variant="outline"
                      size="icon"
                      aria-label={`Delete cover letter for ${letter.jobTitle} at ${letter.companyName}`}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </AlertDialogTrigger>
                  <AlertDialogContent>
                    <AlertDialogHeader>
                      <AlertDialogTitle>Delete Cover Letter?</AlertDialogTitle>
                      <AlertDialogDescription>
                        This action cannot be undone. This will permanently
                        delete your cover letter for {letter.jobTitle} at{" "}
                        {letter.companyName}.
                      </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                      <AlertDialogCancel>Cancel</AlertDialogCancel>
                      <AlertDialogAction
                        onClick={() => handleDelete(letter.id)}
                        className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                      >
                        Delete
                      </AlertDialogAction>
                    </AlertDialogFooter>
                  </AlertDialogContent>
                </AlertDialog>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <p className="line-clamp-2 text-sm text-muted-foreground">
              {cleanSnippet(letter.jobDescription) || "No job description provided."}
            </p>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}