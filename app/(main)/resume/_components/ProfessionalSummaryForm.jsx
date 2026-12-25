"use client";
import { useState } from "react";
import { Loader2, PenLine } from "lucide-react";
import { enhanceSummary } from "@/actions/resume";
import { toast } from "sonner";
import { getFriendlyErrorMessage } from "@/lib/friendly-error";
import { Button } from "@/components/ui/button";

export function ProfessionalSummaryForm({ value, onChange }) {
  const [loading, setLoading] = useState(false);

  return (
    <div className="space-y-3">
      <textarea
        value={value ?? ""}
        rows={6}
        placeholder="Write a short, direct summary of who you are and what you've achieved."
        onChange={(e) => onChange(e.target.value)}
        className="w-full rounded-md border border-white/10 bg-white/5 px-3 py-2 text-sm placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/50 transition-all resize-y"
      />
      <div className="flex items-center justify-between">
        <Button
          type="button"
          variant="outline"
          disabled={loading || !(value ?? "").trim() || (value ?? "").trim().length < 10}
          onClick={async () => {
            setLoading(true);
            try {
              const { enhancedContent } = await enhanceSummary(value);
              if (enhancedContent) onChange(enhancedContent);
              toast.success("Summary enhanced!");
            } catch (e) {
              toast.error(
                getFriendlyErrorMessage(e, "Failed to enhance summary. Please try again.")
              );
            } finally {
              setLoading(false);
            }
          }}
          className="border-white/20 bg-white/5 text-white hover:bg-white/10 hover:text-white"
        >
          {loading ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <PenLine className="h-4 w-4" />
          )}
          {loading ? "Enhancing..." : "Enhance with AI"}
        </Button>
        <p className="text-xs text-muted-foreground">
          Write a draft first, then enhance.
        </p>
      </div>
    </div>
  );
}
