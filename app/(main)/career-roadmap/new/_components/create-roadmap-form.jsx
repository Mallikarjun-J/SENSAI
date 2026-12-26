"use client";
import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Loader2, Map, ArrowRight, User, X, AlertCircle } from "lucide-react";
import AIProcessingState from "@/components/ai-processing-state";

function normalizeRole(value) {
  return String(value ?? "").trim().replace(/\s+/g, " ").toLowerCase();
}

const SUGGESTIONS = [
  "Full Stack Developer",
  "Machine Learning Engineer",
  "DevOps Engineer",
  "Data Scientist",
  "Mobile App Developer",
  "Cybersecurity Analyst",
  "Cloud Architect",
  "UI/UX Designer",
  "Product Manager",
  "Backend Developer",
];

export default function CreateRoadmapForm({
  suggestedCareer = "",
  userSkills = [],
  userExperience = 0,
  existingRoadmaps = [],
}) {
  const router = useRouter();
  const [career, setCareer] = useState(suggestedCareer);
  const [loading, setLoading] = useState(false);
  const [step, setStep] = useState("idle");
  const [showAllSkills, setShowAllSkills] = useState(false);

  const normalizedCareer = normalizeRole(career);
  const duplicateRoadmap = normalizedCareer
    ? existingRoadmaps.find((r) => normalizeRole(r?.title) === normalizedCareer) ?? null
    : null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!career.trim()) {
      toast.error("Please enter a career goal.");
      return;
    }

    setLoading(true);
    setStep("generating");

    try {
      const res = await fetch("/api/roadmap/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          career: career.trim(),
          skills: userSkills,
          experience: userExperience,
        }),
      });

      const data = await res.json();

      if (!res.ok || !data.roadmapId) {
        toast.error(data.error ?? "Generation failed. Please try again.");
        setLoading(false);
        setStep("idle");
        return;
      }

      setStep("saving");
      toast.success(`"${data.title}" roadmap created!`);
      router.push(`/career-roadmap/${data.roadmapId}`);
    } catch (err) {
      console.error(err);
      toast.error("Something went wrong. Please try again.");
      setLoading(false);
      setStep("idle");
    }
  };

  const stepLabel = {
    idle: null,
    generating: "Generating your personalised roadmap…",
    saving: "Saving your roadmap…",
  }[step];

  const hasProfile = suggestedCareer || userSkills.length > 0 || userExperience > 0;

  return (
    <div className="w-full max-w-2xl mx-auto">
      {/* Unified form card with integrated profile context header */}
      <div className="rounded-xl border border-white/50 bg-[#0A0A0A] text-white shadow-sm overflow-hidden">
        {hasProfile && (
          <div className="border-b border-white/10 bg-white/[0.03] px-6 sm:px-8 py-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <User className="h-4 w-4 text-white" />
                <p className="text-sm font-semibold text-white">
                  Based on your profile
                </p>
              </div>
              {(suggestedCareer || userExperience > 0) && (
                <div className="flex flex-wrap items-center gap-2 text-xs text-white/70">
                  {suggestedCareer && (
                    <span>
                      <span className="text-white/40 mr-1">Career:</span>
                      <span className="font-medium text-white">{suggestedCareer}</span>
                    </span>
                  )}
                  {suggestedCareer && userExperience > 0 && (
                    <span className="text-white/30">·</span>
                  )}
                  {userExperience > 0 && (
                    <span>{userExperience} yr{userExperience === 1 ? "" : "s"} exp</span>
                  )}
                </div>
              )}
            </div>

            {userSkills.length > 0 && (
              <div className="flex flex-wrap items-center gap-1.5">
                {(showAllSkills ? userSkills : userSkills.slice(0, 8)).map((s) => (
                  <span
                    key={s}
                    className="px-2 py-0.5 rounded-md border border-white/15 bg-white/10 text-xs text-white"
                  >
                    {s}
                  </span>
                ))}
                {userSkills.length > 8 && (
                  <button
                    type="button"
                    onClick={() => setShowAllSkills((prev) => !prev)}
                    className="px-2 py-0.5 rounded-md border border-white/15 bg-white/[0.04] hover:bg-white/10 text-xs text-white/70 hover:text-white cursor-pointer transition-colors"
                  >
                    {showAllSkills ? "Show less" : `+${userSkills.length - 8} more`}
                  </button>
                )}
              </div>
            )}
          </div>
        )}

        <form onSubmit={handleSubmit} className="p-6 sm:p-8 space-y-6">

          {/* Career input */}
          <div className="space-y-2">
            <label htmlFor="career-input" className="text-sm font-medium text-white">
              Target career role
              <span className="text-red-400 ml-1">*</span>
            </label>
            <div className="relative">
              <input
                id="career-input"
                type="text"
                value={career}
                onChange={(e) => setCareer(e.target.value)}
                placeholder="e.g. Full Stack Developer"
                disabled={loading}
                className="h-11 w-full rounded-md bg-white/5 border border-white/10 focus:border-primary/50 outline-none px-4 pr-10 text-white text-sm placeholder:text-muted-foreground transition-colors disabled:opacity-50"
                autoComplete="off"
                autoFocus
              />
              {career && !loading && (
                <button
                  type="button"
                  onClick={() => setCareer("")}
                  aria-label="Clear target career role"
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-white/30 hover:text-white/60 transition-colors"
                >
                  <X className="h-4 w-4" />
                </button>
              )}
            </div>
            {suggestedCareer && career !== suggestedCareer && (
              <button
                type="button"
                onClick={() => setCareer(suggestedCareer)}
                className="text-xs text-white/70 hover:text-white cursor-pointer transition-colors"
              >
                Use my profile career: {suggestedCareer}
              </button>
            )}
            {duplicateRoadmap && !loading && (
              <div
                role="status"
                className="flex items-start gap-2 rounded-md border border-amber-400/25 bg-amber-400/[0.06] px-3 py-2 text-xs leading-relaxed text-amber-100/90"
              >
                <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-300" />
                <p>
                  You already have a{" "}
                  <span className="font-semibold text-white">
                    {duplicateRoadmap.title}
                  </span>{" "}
                  roadmap
                  {duplicateRoadmap.totalCount > 0
                    ? ` (${duplicateRoadmap.completedCount}/${duplicateRoadmap.totalCount} steps done)`
                    : ""}
                  .{" "}
                  <Link
                    href={`/career-roadmap/${encodeURIComponent(duplicateRoadmap.id)}`}
                    className="font-medium text-amber-200 underline underline-offset-2 hover:text-white"
                  >
                    Open existing
                  </Link>{" "}
                  or generate a fresh one.
                </p>
              </div>
            )}
          </div>

          {/* Suggestions */}
          <div className="space-y-2">
            <p className="text-xs text-muted-foreground">Or pick a popular career</p>
            <div className="flex flex-wrap gap-2">
              {SUGGESTIONS.filter((s) => s.toLowerCase() !== career.toLowerCase()).slice(0, 8).map((s) => (
                <button
                  key={s}
                  type="button"
                  disabled={loading}
                  onClick={() => setCareer(s)}
                  className="px-3 py-1.5 rounded-md text-xs transition-all border cursor-pointer disabled:opacity-40 text-white/50 hover:text-white/80"
                  style={{
                    background: "rgba(255,255,255,0.04)",
                    borderColor: "rgba(255,255,255,0.1)",
                  }}
                >
                  {s}
                </button>
              ))}
            </div>
          </div>

          {/* Loading status */}
          {loading && stepLabel && (
            <AIProcessingState
              title="Building your roadmap"
              steps={[
                "Analyzing your profile & career goal",
                "Structuring learning phases",
                "Mapping step dependencies & resources",
                "Saving roadmap to your workspace",
              ]}
              activeStep={step === "saving" ? 3 : undefined}
              estimate="Usually takes 20–30 seconds"
              compact
              stepIntervalMs={5000}
            />
          )}

          <div className="border-t border-white/10" />

          <Button
            id="generate-roadmap-submit"
            type="submit"
            disabled={loading}
            className="w-full min-h-12 rounded-md bg-white text-black hover:bg-white/90 font-semibold text-base gap-2 cursor-pointer"
          >
            {loading ? (
              <><Loader2 className="h-4 w-4 animate-spin" />Building Roadmap…</>
            ) : (
              <><Map className="h-4 w-4" />Generate My Roadmap <ArrowRight className="h-4 w-4" /></>
            )}
          </Button>

          <p className="text-center text-xs text-muted-foreground">
            Generation takes ~20-30 seconds · AI is personalising your roadmap
          </p>
        </form>
      </div>
    </div>
  );
}
