import { cache } from "react";
import { notFound, redirect } from "next/navigation";
import { auth } from "@clerk/nextjs/server";
import { getRoadmapById } from "@/actions/roadmap";
import { isValidId } from "@/lib/validation";
import RoadmapViewer from "./_components/roadmap-viewer";

const loadRoadmap = cache(async (id) => {
  if (!isValidId(id)) return null;
  return getRoadmapById(id);
});

export async function generateMetadata({ params }) {
  const { userId } = await auth();
  if (!userId) return { title: "Career Roadmap - SensAI" };
  const { id } = await params;
  if (!isValidId(id)) return { title: "Career Roadmap - SensAI" };
  const roadmap = await loadRoadmap(id);
  return {
    title: roadmap ? `${roadmap.title} - SensAI` : "Career Roadmap - SensAI",
  };
}

export default async function RoadmapPage({ params }) {
  const { userId } = await auth();
  if (!userId) redirect("/sign-in");

  const { id } = await params;
  if (!isValidId(id)) notFound();

  const roadmap = await loadRoadmap(id);
  if (!roadmap) redirect("/career-roadmap");

  const roadmapDto = {
    id: roadmap.id,
    title: roadmap.title,
    phases: Array.isArray(roadmap.phases) ? roadmap.phases : [],
    roadmapNodes: Array.isArray(roadmap.roadmapNodes) ? roadmap.roadmapNodes : [],
    completedSteps: Array.isArray(roadmap.completedSteps) ? roadmap.completedSteps : [],
    createdAt: roadmap.createdAt,
    updatedAt: roadmap.updatedAt,
  };

  return <RoadmapViewer roadmap={roadmapDto} />;
}
