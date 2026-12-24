import { auth } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";
import ResumeListClient from "./_components/resume-list-client";

export default async function ResumePage() {
  const { userId } = await auth();
  if (!userId) {
    redirect("/sign-in");
  }

  return <ResumeListClient />;
}
