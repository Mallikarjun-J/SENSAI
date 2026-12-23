"use client";
import { useCallback, useMemo, useState } from "react";
import { toast } from "sonner";
import { ArrowLeft, Sparkles, CircleCheckBig } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import RoadmapCanvas from "../../_components/roadmap-canvas";
import { updateCompletedSteps } from "@/actions/roadmap";
import SkillReviewModal from "../../_components/skill-review-modal";

export default function RoadmapViewer({ roadmap }) {
  const [completedSteps, setCompletedSteps] = useState(
    new Set(Array.isArray(roadmap.completedSteps) ? roadmap.completedSteps : [])
  );

  // Map<nodeId, rawTitle> - steps completed this session, not yet synced
  const [pendingSkills, setPendingSkills] = useState(new Map());
  const [modalOpen,     setModalOpen]     = useState(false);

  const nodes = Array.isArray(roadmap.roadmapNodes) ? roadmap.roadmapNodes : [];

  // O(1) nodeId → node lookup
  const nodeMap = useMemo(
    () => new Map(nodes.map((n) => [n.id, n])),
    [nodes]
  );

  const stepNodes    = nodes.filter((n) => n.isStep);
  const completionPct =
    stepNodes.length > 0
      ? Math.round((completedSteps.size / stepNodes.length) * 100)
      : 0;

  /* ── Toggle step + maintain pending queue ─────────────────────────────── */
  const handleToggleStep = useCallback(
    async (nodeId, completed) => {
      const next = new Set(completedSteps);
      if (completed) { next.add(nodeId); } else { next.delete(nodeId); }
      setCompletedSteps(next);

      setPendingSkills((prev) => {
        const updated = new Map(prev);
        if (completed) {
          const node = nodeMap.get(nodeId);
          if (node?.isStep && node.title) updated.set(nodeId, node.title);
        } else {
          updated.delete(nodeId);
        }
        return updated;
      });

      const result = await updateCompletedSteps(roadmap.id, [...next]);
      if (!result.success) {
        setCompletedSteps(completedSteps);
        toast.error("Failed to save progress");
      }
    },
    [completedSteps, nodeMap, roadmap.id]
  );

  const rawTitles = Array.from(pendingSkills.values());

  return (
    <div
      data-full-bleed
      className="flex flex-col h-[calc(100vh-4rem)] -mt-8 -mb-20 -mx-4 sm:-mx-6 lg:-mx-8"
    >
      {/* Top bar */}
      <div className="flex items-center justify-between px-4 sm:px-6 lg:px-8 py-3 border-b border-white/10 bg-background/80 backdrop-blur-sm flex-shrink-0">
        <div className="flex items-center gap-4">
          <Button
            variant="outline"
            size="sm"
            asChild
            className="w-fit gap-1.5 border-white/15 bg-white/[0.04] text-zinc-300 hover:bg-white/10 hover:text-white"
          >
            <Link href="/career-roadmap">
              <ArrowLeft className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Back</span>
            </Link>
          </Button>
          <div>
            <h1 className="font-semibold text-white text-sm sm:text-base leading-tight">
              {roadmap.title}
            </h1>
            <p className="text-xs text-muted-foreground">
              {completedSteps.size} / {stepNodes.length} steps · {completionPct}% complete
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          {/* Open review modal - visible when queue is non-empty */}
          {pendingSkills.size > 0 && (
            <Button
              size="sm"
              onClick={() => setModalOpen(true)}
              className="gap-2 h-8 text-xs font-semibold border border-white/20 bg-white/10 text-white hover:bg-white/20 hover:text-white transition-all"
            >
              <CircleCheckBig className="h-3 w-3" />
              Add {pendingSkills.size} skill{pendingSkills.size === 1 ? "" : "s"} to profile
            </Button>
          )}

          {/* Progress bar */}
          <div className="hidden sm:flex items-center gap-2">
            <div className="w-28 h-1.5 rounded-full bg-white/10 overflow-hidden">
              <div
                className="h-full rounded-full bg-white transition-all duration-500"
                style={{ width: `${completionPct}%` }}
              />
            </div>
            <span className="text-xs font-semibold text-white">
              {completionPct}%
            </span>
          </div>
        </div>
      </div>

      {/* Canvas */}
      <div className="flex-1 relative min-h-0">
        <RoadmapCanvas
          nodes={nodes}
          completedSteps={completedSteps}
          onToggleStep={handleToggleStep}
        />
      </div>

      {/* Skill review modal */}
      {modalOpen && (
        <SkillReviewModal
          open={modalOpen}
          rawTitles={rawTitles}
          onClose={() => setModalOpen(false)}
          onSaved={() => {
            setPendingSkills(new Map()); // clear queue after save
            setModalOpen(false);
          }}
        />
      )}
    </div>
  );
}
