"use client";
import { useRef, useState } from "react";
import { X, Plus, Loader2, Cpu, ArrowRight, ArrowLeft, ListChecks } from "lucide-react";
import { toast } from "sonner";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import AIProcessingState from "@/components/ai-processing-state";
import { normalizeSkillTitles, saveSkillsToProfile } from "@/actions/user";

export default function SkillReviewModal({ open, rawTitles = [], onClose, onSaved }) {
  // Step in the modal: "preview" (see completed steps) | "review" (review AI-extracted skills)
  const [step, setStep] = useState("preview");
  const [selectedTitles, setSelectedTitles] = useState(() =>
    Array.isArray(rawTitles) ? [...rawTitles] : []
  );
  const [normalizing, setNormalizing] = useState(false);
  const [recognized, setRecognized] = useState([]); // chips in "to add" list
  const [skipped, setSkipped] = useState([]); // chips in "also available"
  const [customInput, setCustomInput] = useState("");
  const [saving, setSaving] = useState(false);

  // Prevent duplicate AI calls for the exact same selection or double-clicks
  const lastAnalysisRef = useRef({ key: null, recognized: [], skipped: [] });
  const inFlightRef = useRef(false);

  /* ── Stage 1: remove a single title by index ──────────────────────────── */
  const removeTitle = (idxToRemove) => {
    setSelectedTitles((prev) => prev.filter((_, idx) => idx !== idxToRemove));
  };

  /* ── Trigger AI normalization on user request (1 batched call, cached) ── */
  const handleStartAnalysis = async () => {
    if (!selectedTitles.length || inFlightRef.current) return;

    const titlesKey = [...selectedTitles]
      .map((t) => t.trim().toLowerCase())
      .sort()
      .join("||");

    if (lastAnalysisRef.current.key === titlesKey) {
      setRecognized(lastAnalysisRef.current.recognized);
      setSkipped(lastAnalysisRef.current.skipped);
      setCustomInput("");
      setStep("review");
      return;
    }

    inFlightRef.current = true;
    setStep("review");
    setNormalizing(true);
    setRecognized([]);
    setSkipped([]);
    setCustomInput("");

    try {
      const { recognized: r, skipped: s } = await normalizeSkillTitles(selectedTitles);
      lastAnalysisRef.current = { key: titlesKey, recognized: r, skipped: s };
      setRecognized(r);
      setSkipped(s);
    } catch {
      toast.error("Failed to analyse skills. You can still add them manually.");
      setRecognized(selectedTitles);
    } finally {
      inFlightRef.current = false;
      setNormalizing(false);
    }
  };

  /* ── Chip helpers ──────────────────────────────────────────────────────── */
  const removeRecognized = (skill) =>
    setRecognized((prev) => prev.filter((s) => s !== skill));

  const addFromSkipped = (skill) => {
    setSkipped((prev) => prev.filter((s) => s !== skill));
    setRecognized((prev) => [...prev, skill]);
  };

  const addCustom = () => {
    const val = customInput.trim();
    if (!val) return;
    if (!recognized.includes(val)) setRecognized((prev) => [...prev, val]);
    setCustomInput("");
  };

  /* ── Save to profile ───────────────────────────────────────────────────── */
  const handleSave = async () => {
    if (!recognized.length) return;
    setSaving(true);
    try {
      const result = await saveSkillsToProfile(recognized);
      if (result.success) {
        if (result.added.length > 0) {
          toast.success(
            `${result.added.length} skill${result.added.length === 1 ? "" : "s"} added to your profile!`,
            { description: result.added.join(", ") }
          );
        } else {
          toast.info("All selected skills are already in your profile.");
        }
        onSaved?.();
        onClose?.();
      } else {
        toast.error("Failed to save skills.");
      }
    } catch {
      toast.error("Something went wrong.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={(v) => !v && onClose?.()}>
      <DialogContent className="rounded-xl border border-white/50 bg-[#0A0A0A] text-white shadow-2xl sm:max-w-lg">
        <DialogHeader className="border-b border-white/10 pb-4">
          <DialogTitle className="flex items-center gap-2 text-base font-bold text-white">
            <ListChecks className="h-4 w-4 text-white" />
            {step === "preview" ? "Completed Steps to Add" : "Review Skills to Add"}
          </DialogTitle>
          <DialogDescription className="text-sm text-muted-foreground">
            {step === "preview"
              ? "Review the completed roadmap steps below. Click 'Extract Skills with AI' to identify resume-ready skills in a single batch."
              : "AI has identified the skills below. Remove what you don't want, add back skipped items, or type a custom skill."}
          </DialogDescription>
        </DialogHeader>

        {/* ── STAGE 1: PREVIEW COMPLETED STEPS (NO AI CALL YET) ─────────── */}
        {step === "preview" && (
          <div className="space-y-3 py-1">
            <div className="flex items-center justify-between text-xs text-muted-foreground">
              <span>Completed Steps ({selectedTitles.length})</span>
              {selectedTitles.length > 0 && <span>1 AI batch call</span>}
            </div>

            {selectedTitles.length === 0 ? (
              <div className="rounded-md border border-dashed border-white/15 p-6 text-center text-sm text-muted-foreground">
                No steps selected. Check off steps in your roadmap to add them.
              </div>
            ) : (
              <div className="max-h-64 space-y-2 overflow-y-auto pr-1">
                {selectedTitles.map((title, idx) => (
                  <div
                    key={`${title}-${idx}`}
                    className="flex items-center justify-between gap-3 rounded-md border border-white/10 bg-white/5 px-3.5 py-2.5 text-sm text-white/90"
                  >
                    <div className="flex min-w-0 items-center gap-2.5">
                      <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full border border-white/20 bg-white/10 text-[11px] font-semibold text-white">
                        {idx + 1}
                      </span>
                      <span className="truncate">{title}</span>
                    </div>
                    <button
                      type="button"
                      onClick={() => removeTitle(idx)}
                      aria-label={`Remove ${title} from batch`}
                      className="shrink-0 cursor-pointer rounded-md p-1 text-white/40 transition-colors hover:bg-white/10 hover:text-red-400"
                      title="Remove from batch"
                    >
                      <X className="h-3.5 w-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* ── STAGE 2: AI REVIEW / LOADING ──────────────────────────────── */}
        {step === "review" && (
          <>
            {normalizing && (
              <div className="py-2">
                <AIProcessingState
                  title="Extracting skills"
                  steps={[
                    `Reading ${selectedTitles.length} completed step${selectedTitles.length === 1 ? "" : "s"}`,
                    "Filtering concrete resume-worthy skills",
                    "Formatting industry-standard names",
                  ]}
                  estimate="Single batched AI call · usually 3–8 seconds"
                  compact
                  stepIntervalMs={2200}
                />
              </div>
            )}

            {!normalizing && (
              <div className="space-y-5 py-1">
                {/* ── Skills to add ────────────────────────────────────────── */}
                <div className="space-y-2">
                  <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                    Skills to add ({recognized.length})
                  </p>
                  {recognized.length === 0 ? (
                    <p className="text-xs italic text-muted-foreground">
                      None selected - add from below or type a custom skill.
                    </p>
                  ) : (
                    <div className="flex max-h-48 flex-wrap gap-2 overflow-y-auto pr-1">
                      {recognized.map((skill) => (
                        <Badge
                          key={skill}
                          variant="outline"
                          className="gap-1.5 rounded-md border-white/20 bg-white/10 py-1 pl-3 pr-2 text-white hover:bg-white/15"
                        >
                          {skill}
                          <button
                            type="button"
                            onClick={() => removeRecognized(skill)}
                            className="cursor-pointer rounded-sm p-0.5 transition-colors hover:bg-white/10"
                            aria-label={`Remove ${skill}`}
                          >
                            <X className="h-3 w-3" />
                          </button>
                        </Badge>
                      ))}
                    </div>
                  )}
                </div>

                {/* ── Skipped by AI - user can add back ────────────────────── */}
                {skipped.length > 0 && (
                  <div className="space-y-2">
                    <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                      Also available - click to add
                    </p>
                    <div className="flex max-h-36 flex-wrap gap-2 overflow-y-auto pr-1">
                      {skipped.map((skill) => (
                        <button
                          key={skill}
                          type="button"
                          onClick={() => addFromSkipped(skill)}
                          className="inline-flex cursor-pointer items-center gap-1.5 rounded-md border border-white/10 bg-white/[0.03] py-1 pl-3 pr-2 text-xs font-medium text-white/60 transition-colors hover:border-white/25 hover:text-white"
                        >
                          {skill}
                          <Plus className="h-3 w-3" />
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {/* ── Custom skill input ───────────────────────────────────── */}
                <div className="space-y-2">
                  <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                    Add a custom skill
                  </p>
                  <div className="flex gap-2">
                    <Input
                      placeholder="e.g. API Security, System Design…"
                      value={customInput}
                      onChange={(e) => setCustomInput(e.target.value)}
                      onKeyDown={(e) => e.key === "Enter" && addCustom()}
                      className="h-10 rounded-md border-white/10 bg-white/5 dark:bg-white/5 px-4 text-sm text-white placeholder:text-muted-foreground shadow-none focus-visible:border-primary/50 focus-visible:ring-0"
                    />
                    <Button
                      type="button"
                      variant="outline"
                      onClick={addCustom}
                      disabled={!customInput.trim()}
                      aria-label="Add custom skill"
                      className="h-10 shrink-0 cursor-pointer rounded-md border-white/15 bg-transparent px-3 text-white hover:bg-white/10 hover:text-white"
                    >
                      <Plus className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              </div>
            )}
          </>
        )}

        <DialogFooter className="gap-2.5 border-t border-white/10 pt-4 sm:gap-3">
          {step === "preview" ? (
            <>
              <Button
                type="button"
                variant="outline"
                onClick={onClose}
                className="h-10 cursor-pointer rounded-md border-white/15 bg-transparent text-white hover:bg-white/10 hover:text-white"
              >
                Cancel
              </Button>
              <Button
                type="button"
                onClick={handleStartAnalysis}
                disabled={selectedTitles.length === 0 || normalizing}
                className="h-10 cursor-pointer gap-2 rounded-md bg-white font-semibold text-black hover:bg-white/90"
              >
                <Cpu className="h-4 w-4" />
                Extract Skills with AI
                <ArrowRight className="h-4 w-4" />
              </Button>
            </>
          ) : (
            <>
              <Button
                type="button"
                variant="outline"
                onClick={() => setStep("preview")}
                disabled={saving || normalizing}
                className="h-10 cursor-pointer gap-1.5 rounded-md border-white/15 bg-transparent text-white hover:bg-white/10 hover:text-white"
              >
                <ArrowLeft className="h-4 w-4" />
                Back to Steps
              </Button>
              <Button
                type="button"
                onClick={handleSave}
                disabled={saving || normalizing || recognized.length === 0}
                className="h-10 cursor-pointer gap-2 rounded-md bg-white font-semibold text-black hover:bg-white/90"
              >
                {saving ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" /> Saving…
                  </>
                ) : (
                  `Save ${recognized.length > 0 ? recognized.length : ""} skill${
                    recognized.length === 1 ? "" : "s"
                  } to Profile`
                )}
              </Button>
            </>
          )}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
