"use client";
import { useCallback, useMemo, useState } from "react";
import { toast } from "sonner";
import { CircleCheckBig } from "lucide-react";
import BackButton from "@/components/back-button";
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

  const nodes = useMemo(
    () => (Array.isArray(roadmap.roadmapNodes) ? roadmap.roadmapNodes : []),
    [roadmap.roadmapNodes]
  );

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

  const completedTitles = useMemo(() => {
    const titles = [];
    for (const id of completedSteps) {
      const node = nodeMap.get(id);
      if (node?.isStep && node.title) titles.push(node.title);
    }
    return titles;
  }, [completedSteps, nodeMap]);

  const rawTitles = (
    pendingSkills.size > 0 ? Array.from(pendingSkills.values()) : completedTitles
  ).slice(0, 30);
  const canSyncSkills = rawTitles.length > 0;
  const skillButtonLabel =
    pendingSkills.size > 0
      ? `Add ${pendingSkills.size} skill${pendingSkills.size === 1 ? "" : "s"}`
      : "Add skills";

  return (
    <div
      data-full-bleed
      className="relative flex flex-col h-[calc(100vh-5rem)] -mt-4 -mb-20 -mx-4 sm:-mx-6 lg:-mx-8"
    >
      {/* Centered floating canvas bar with bottom-edge progress track */}
      <header className="pointer-events-none absolute inset-x-0 top-4 z-20 px-4 sm:px-6 lg:px-8">
        <div className="pointer-events-auto relative mx-auto flex w-full max-w-5xl items-center justify-between gap-3 overflow-hidden rounded-xl border border-white/15 bg-[#0A0A0A]/85 px-3 py-2.5 shadow-2xl backdrop-blur-md sm:px-4">
          {/* Left: Back button */}
          <BackButton
            href="/career-roadmap"
            label="Back to Roadmaps"
            labelClassName="hidden sm:inline"
          />

          {/* Center: Title + step counter */}
          <div className="min-w-0 flex-1 text-center">
            <h1 className="truncate text-sm font-bold leading-tight text-white sm:text-base">
              {roadmap.title}
            </h1>
            <p className="text-[11px] text-muted-foreground">
              {completedSteps.size} / {stepNodes.length} steps completed
            </p>
          </div>

          {/* Right: Progress badge + optional skill sync action */}
          <div className="flex shrink-0 items-center gap-2">
            {canSyncSkills && (
              <Button
                size="sm"
                onClick={() => setModalOpen(true)}
                className="h-8 gap-1.5 cursor-pointer bg-white text-xs font-semibold text-black hover:bg-white/90"
              >
                <CircleCheckBig className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">{skillButtonLabel}</span>
                <span className="sm:hidden">+{rawTitles.length}</span>
              </Button>
            )}
            <span className="rounded-md border border-[#a78bfa]/30 bg-[#a78bfa]/10 px-2.5 py-1 text-xs font-semibold tabular-nums text-[#c4b5fd]">
              {completionPct}%
            </span>
          </div>

          {/* Slim bottom-edge progress line */}
          <div className="absolute inset-x-0 bottom-0 h-[2px] bg-white/10">
            <div
              className="h-full bg-[#a78bfa] transition-all duration-500"
              style={{ width: `${completionPct}%` }}
            />
          </div>
        </div>
      </header>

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
