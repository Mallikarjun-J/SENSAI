import { auth } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";
import { getUserOnboardingStatus } from "@/actions/user";
import { getWorkspaceOverview } from "@/actions/overview";
import OverviewView from "./_components/overview-view";

export const metadata = {
  title: "Workspace Overview | SensAI",
  description: "Overview of your resumes, analyses, voice interviews, cover letters, and roadmaps.",
};

export default async function OverviewPage() {
  const { userId } = await auth();
  if (!userId) {
    redirect("/sign-in");
  }

  const { isOnboarded } = await getUserOnboardingStatus();

  if (!isOnboarded) {
    redirect("/onboarding");
  }

  const data = await getWorkspaceOverview();

  return (
    <div className="w-full min-w-0">
      <OverviewView data={data} />
    </div>
  );
}
