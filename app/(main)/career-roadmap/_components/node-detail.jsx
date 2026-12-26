"use client";
import { useEffect, useState } from "react";
import {
  X,
  ExternalLink,
  Play,
  Search,
  ListOrdered,
  BookOpen,
  BookMarked,
  CheckCircle2,
  Circle,
  Loader2,
} from "lucide-react";
import { normalizeSafeHttpUrl } from "@/lib/validation";

const YOUTUBE_THUMB_HOSTS = new Set(["i.ytimg.com", "img.youtube.com"]);

function safeYouTubeThumb(raw) {
  if (typeof raw !== "string") return null;
  try {
    const parsed = new URL(raw.trim());
    if (parsed.protocol !== "https:" || !YOUTUBE_THUMB_HOSTS.has(parsed.hostname)) {
      return null;
    }
    return parsed.toString();
  } catch {
    return null;
  }
}

export default function NodeDetail({ node, allNodes = [], onClose, isCompleted = false, onToggleComplete }) {
  const [instructions, setInstructions] = useState([]);
  const [loadingAI, setLoadingAI] = useState(false);

  /* ── Reset state when switching nodes ──────────────────────────────────── */
  useEffect(() => {
    setInstructions([]);
    setLoadingAI(false);
  }, [node.id]);

  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [onClose]);

  const loadInstructions = async () => {
    if (instructions.length || loadingAI) return;
    const description = String(node.description ?? "")
      .replace(/[\x00-\x1f\x7f\u0080-\u009f\u00ad\u061c\u200b-\u200f\u2028\u2029\u202a-\u202e\u2060\u2066-\u2069\ufeff]/g, "")
      .trim()
      .slice(0, 300);
    if (!description) return;
    setLoadingAI(true);
    try {
      const res = await fetch("/api/roadmap/instructions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ description }),
      });
      if (!res.ok) return;
      const data = await res.json();
      if (Array.isArray(data?.instructions)) {
        setInstructions(data.instructions.filter((item) => typeof item === "string"));
      }
    } catch {
      /* silent */
    } finally {
      setLoadingAI(false);
    }
  };

  const effectiveKeyTopics = (() => {
    if (Array.isArray(node.keyTopics) && node.keyTopics.length > 0) {
      return node.keyTopics;
    }

    if (node.isPhase) {
      const phaseSteps = (allNodes || []).filter(
        (n) => n.isStep && n.phaseNumber === node.phaseNumber
      );
      if (phaseSteps.length > 0) {
        return phaseSteps.map((s) => s.title);
      }
      return [
        `Core principles & architecture of ${node.title}`,
        `Standard industry workflows & tooling`,
        `Production implementation patterns`,
        `Testing & deployment best practices`,
      ];
    }

    if (node.isStep) {
      const cleanTitle = (node.title || "")
        .replace(/^(Learn|Master|Understand|Intro to|Introduction to|Build with)\s+/i, "")
        .trim();
      return [
        `Core principles & architecture of ${cleanTitle}`,
        `Standard tooling & practical workflows`,
        `Performance, security & best practices`,
        `Real-world implementation & common pitfalls`,
      ];
    }

    return [];
  })();

  return (
    <div className="absolute inset-0 flex items-end sm:items-start justify-center sm:justify-end px-4 pt-24 pb-4 pointer-events-none z-10">
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="node-detail-title"
        className="pointer-events-auto w-full sm:w-96 max-h-full flex flex-col rounded-2xl shadow-2xl shadow-black/60 overflow-hidden animate-in slide-in-from-right-4 duration-300"
        style={{
          background: "rgba(15, 15, 20, 0.97)",
          border: "1px solid rgba(255,255,255,0.15)",
          backdropFilter: "blur(20px)",
        }}
      >
        {/* Header */}
        <div
          className="flex items-start justify-between p-5"
          style={{ borderBottom: "1px solid rgba(255,255,255,0.06)" }}
        >
          <div className="flex-1 mr-3">
            {node.isPhase && (
              <p className="text-xs font-semibold uppercase tracking-wider mb-1 text-white/80">
                Phase {node.phaseNumber}
              </p>
            )}
            {node.isStep && (
              <p className="text-xs font-semibold uppercase tracking-wider mb-1 text-white/75">
                Step {node.stepNumber}
              </p>
            )}
            <h3 id="node-detail-title" className="font-bold text-lg leading-tight text-white">
              {node.title}
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close step details"
            className="p-1.5 rounded-lg hover:bg-white/5 transition-colors flex-shrink-0 text-white/40 hover:text-white"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Mark complete - steps only */}
        {node.isStep && onToggleComplete && (
          <div className="px-5 py-3" style={{ borderBottom: "1px solid rgba(255,255,255,0.06)" }}>
            <button
              onClick={() => onToggleComplete(node.id, !isCompleted)}
              className="w-full flex items-center justify-center gap-2.5 py-2.5 px-4 rounded-md font-semibold text-sm transition-all"
              style={
                isCompleted
                  ? {
                      background: "rgba(34,197,94,0.12)",
                      border: "1px solid rgba(34,197,94,0.3)",
                      color: "#4ade80",
                    }
                  : {
                      background: "rgba(255,255,255,0.04)",
                      border: "1px solid rgba(255,255,255,0.08)",
                      color: "rgba(255,255,255,0.6)",
                    }
              }
            >
              {isCompleted ? (
                <><CheckCircle2 className="w-4 h-4" /> Completed - click to undo</>
              ) : (
                <><Circle className="w-4 h-4" /> Mark as Complete</>
              )}
            </button>
          </div>
        )}

        <div className="flex-1 overflow-y-auto p-5 space-y-5">

          {/* Must Learn - steps and phase milestones */}
          {effectiveKeyTopics.length > 0 && (
            <div>
              <div className="flex items-center gap-2 mb-2.5">
                <BookMarked className="w-3.5 h-3.5 text-white/70" />
                <p className="text-xs font-semibold uppercase tracking-wider text-white/50">
                  {node.isPhase ? "Phase Milestones & Must Learn" : "Must Learn"}
                </p>
              </div>
              <ul className="space-y-1.5">
                {effectiveKeyTopics.map((topic, i) => (
                  <li key={i} className="flex items-start gap-2 text-sm text-white/65">
                    <span className="mt-1.5 w-1.5 h-1.5 rounded-full flex-shrink-0 bg-white/60" />
                    <span className="leading-relaxed">{topic}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* AI Summary */}
          {node.resources?.aiSummary && (
            <div>
              <div className="flex items-center gap-2 mb-2">
                <BookOpen className="w-3.5 h-3.5 text-white/70" />
                <p className="text-xs font-semibold uppercase tracking-wider text-white/50">
                  Summary
                </p>
              </div>
              <p className="text-sm leading-relaxed text-white/60">
                {node.resources.aiSummary}
              </p>
            </div>
          )}

          {/* AI Instructions */}
          {node.isStep && (
            <div>
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-2">
                  <ListOrdered className="w-3.5 h-3.5 text-white/70" />
                  <p className="text-xs font-semibold uppercase tracking-wider text-white/50">
                    AI Instructions
                  </p>
                </div>
                {!instructions.length && (
                  <button
                    type="button"
                    onClick={loadInstructions}
                    disabled={loadingAI}
                    className="text-xs font-medium text-white hover:text-white/80 disabled:opacity-60 flex items-center gap-1 cursor-pointer"
                  >
                    {loadingAI ? (
                      <><Loader2 className="w-3 h-3 animate-spin" /> Loading...</>
                    ) : (
                      "Generate"
                    )}
                  </button>
                )}
              </div>
              {instructions.length > 0 && (
                <ol className="space-y-2">
                  {instructions.map((ins, i) => (
                    <li key={i} className="flex gap-2.5 text-sm text-white/60">
                      <span className="font-bold text-xs mt-0.5 flex-shrink-0 text-white/75">
                        {i + 1}.
                      </span>
                      <span className="leading-relaxed">{ins}</span>
                    </li>
                  ))}
                </ol>
              )}
            </div>
          )}

          {/* YouTube Videos */}
          {node.resources?.youtubeVideos?.length > 0 && (
            <div>
              <div className="flex items-center gap-2 mb-3">
                <Play className="w-3.5 h-3.5 text-white/70" />
                <p className="text-xs font-semibold uppercase tracking-wider text-white/50">
                  Video Resources
                </p>
              </div>
              <div className="space-y-2.5">
                {node.resources.youtubeVideos.map((vid, i) => {
                  const href = normalizeSafeHttpUrl(vid?.url, { allowBareDomain: false });
                  if (!href) return null;
                  const thumb = safeYouTubeThumb(vid?.thumbnail);
                  const cleanTitle = String(vid.title ?? "").replace(/\btutorial\s+tutorial\b/gi, "Tutorial");
                  return (
                  <a
                    key={i}
                    href={href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-3 p-2.5 rounded-xl transition-all hover:border-white/10 group"
                    style={{
                      background: "rgba(255,255,255,0.03)",
                      border: "1px solid rgba(255,255,255,0.06)",
                    }}
                  >
                    {thumb && (
                      <img
                        src={thumb}
                        alt={cleanTitle}
                        referrerPolicy="no-referrer"
                        className="w-16 h-12 rounded-lg object-cover flex-shrink-0"
                        style={{ background: "#1a1c20" }}
                      />
                    )}
                    <div className="flex-1 min-w-0">
                      <p className="text-xs font-medium line-clamp-2 text-white/60 group-hover:text-white/80 transition-colors">
                        {cleanTitle}
                      </p>
                    </div>
                    <ExternalLink className="w-3.5 h-3.5 flex-shrink-0 text-white/20" />
                  </a>
                  );
                })}
              </div>
            </div>
          )}

          {/* Search Results */}
          {node.resources?.searchResults?.length > 0 && (
            <div>
              <div className="flex items-center gap-2 mb-3">
                <Search className="w-3.5 h-3.5 text-white/30" />
                <p className="text-xs font-semibold uppercase tracking-wider text-white/30">
                  Search Resources
                </p>
              </div>
              <div className="space-y-2">
                {node.resources.searchResults.map((r, i) => {
                  const href = normalizeSafeHttpUrl(r?.url, { allowBareDomain: false });
                  if (!href) return null;
                  return (
                  <a
                    key={i}
                    href={href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center justify-between p-3 rounded-xl transition-all hover:border-white/10 group"
                    style={{
                      background: "rgba(255,255,255,0.03)",
                      border: "1px solid rgba(255,255,255,0.06)",
                    }}
                  >
                    <span className="text-xs font-medium text-white/60 group-hover:text-white/80 transition-colors">
                      {r.title}
                    </span>
                    <ExternalLink className="w-3 h-3 flex-shrink-0 ml-2 text-white/20" />
                  </a>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
