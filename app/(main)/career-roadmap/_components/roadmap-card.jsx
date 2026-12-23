"use client";
import Link from "next/link";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Map, Calendar, CheckCircle2, Trash2, ArrowRight, Loader2 } from "lucide-react";
import dayjs from "dayjs";
import { deleteRoadmap } from "@/actions/roadmap";
import { ConfirmDeleteDialog } from "@/components/confirm-delete-dialog";

export default function RoadmapCard({ roadmap }) {
  const router = useRouter();
  const [deleting, setDeleting] = useState(false);

  const nodes = Array.isArray(roadmap.roadmapNodes) ? roadmap.roadmapNodes : [];
  const completed = Array.isArray(roadmap.completedSteps) ? roadmap.completedSteps : [];
  const stepNodes = nodes.filter((n) => n.isStep);
  const phaseCount = nodes.filter((n) => n.isPhase).length;
  const completionPct =
    stepNodes.length > 0 ? Math.round((completed.length / stepNodes.length) * 100) : 0;

  const handleDelete = async () => {
    setDeleting(true);
    const result = await deleteRoadmap(roadmap.id);
    if (result.success) {
      toast.success("Roadmap deleted");
      router.refresh();
    } else {
      toast.error("Failed to delete roadmap");
      setDeleting(false);
    }
  };

  return (
    <div className="group rounded-2xl border border-white/10 bg-gradient-to-b from-[#1A1C20] to-[#08090D] p-6 flex flex-col gap-4 hover:border-white/20 transition-all duration-300 hover:shadow-lg hover:shadow-white/5 relative overflow-hidden">
      {/* Glow accent */}
      <div className="absolute top-0 right-0 w-32 h-32 rounded-full bg-white opacity-5 blur-2xl pointer-events-none" />

      {/* Header */}
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="flex items-center justify-center size-11 rounded-xl border border-white/10 bg-white/[0.06]">
            <Map className="h-5 w-5 text-white" />
          </div>
          <div>
            <h3 className="font-semibold text-white leading-tight line-clamp-2">
              {roadmap.title}
            </h3>
            <p className="text-xs text-muted-foreground mt-0.5">
              {phaseCount} phases · {stepNodes.length} steps
            </p>
          </div>
        </div>
        <ConfirmDeleteDialog
          trigger={
            <button
              type="button"
              disabled={deleting}
              aria-label={`Delete ${roadmap.title}`}
              className="p-1.5 rounded-lg text-white/70 hover:text-red-400 hover:bg-red-500/10 transition-colors flex-shrink-0 cursor-pointer"
            >
              {deleting ? (
                <Loader2 className="h-4 w-4 animate-spin" strokeWidth={2.25} />
              ) : (
                <Trash2 className="h-4 w-4" strokeWidth={2.25} />
              )}
            </button>
          }
          title="Delete Roadmap?"
          description="This will permanently delete your roadmap and all progress. This action cannot be undone."
          onConfirm={handleDelete}
          loading={deleting}
        />
      </div>

      {/* Progress bar */}
      <div className="space-y-1.5">
        <div className="flex items-center justify-between text-xs">
          <span className="text-muted-foreground flex items-center gap-1.5">
            <CheckCircle2 className="h-3 w-3" style={{ color: "#4ade80" }} />
            {completed.length} / {stepNodes.length} steps
          </span>
          <span className="font-semibold text-white">
            {completionPct}%
          </span>
        </div>
        <div className="h-1.5 rounded-full bg-white/5 overflow-hidden">
          <div
            className="h-full rounded-full bg-white transition-all duration-500"
            style={{ width: `${completionPct}%` }}
          />
        </div>
      </div>

      {/* Footer */}
      <div className="flex items-center justify-between mt-auto pt-1">
        <span className="flex items-center gap-1.5 text-xs text-muted-foreground">
          <Calendar className="h-3 w-3" />
          {dayjs(roadmap.createdAt).format("MMM D, YYYY")}
        </span>
        <Button size="sm" className=" gap-1.5 text-xs h-8" asChild>
          <Link href={`/career-roadmap/${roadmap.id}`}>
            {completionPct === 100 ? "Review" : "Continue"}
            <ArrowRight className="h-3 w-3" />
          </Link>
        </Button>
      </div>
    </div>
  );
}
