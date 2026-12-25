"use client";
import { useState, useRef, useEffect } from "react";
import { createPortal } from "react-dom";
import { useRouter } from "next/navigation";
import { useClerk } from "@clerk/nextjs";
import { X, Loader2, Trash2, AlertTriangle } from "lucide-react";
import { toast } from "sonner";
import { updateUserProfile, deleteAccount } from "@/actions/user";

const SAFE_PROFILE_ERRORS = new Set([
  "Unauthorized",
  "Invalid profile details",
  "User not found",
]);

export function EditProfileModal({ open, onClose, initialData }) {
  const router = useRouter();
  const { signOut } = useClerk();
  const [saving, setSaving] = useState(false);
  const [deleteStep, setDeleteStep] = useState(0); // 0 = idle, 1 = confirm visible
  const [deleteConfirmText, setDeleteConfirmText] = useState("");
  const [deleting, setDeleting] = useState(false);

  // ── Form state ──────────────────────────────────────────────────────────────
  const [experience, setExperience] = useState(String(initialData?.experience ?? 0));
  const [bio, setBio] = useState(initialData?.bio ?? "");
  const [skills, setSkills] = useState(initialData?.skills ?? []);
  const [skillInput, setSkillInput] = useState("");
  const skillRef = useRef(null);

  // Reset when modal is opened with fresh data
  useEffect(() => {
    if (open) {
      setExperience(String(initialData?.experience ?? 0));
      setBio(initialData?.bio ?? "");
      setSkills(initialData?.skills ?? []);
      setSkillInput("");
      setDeleteStep(0);
      setDeleteConfirmText("");
    }
  }, [open, initialData]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e) => {
      if (e.key === "Escape" && !saving && !deleting) {
        onClose();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open, saving, deleting, onClose]);

  // ── Skill tag helpers ───────────────────────────────────────────────────────
  const addSkill = (raw) => {
    const parts = raw.split(",").map((s) => s.trim()).filter(Boolean);
    const next = [...new Set([...skills, ...parts])]; // deduplicate
    setSkills(next);
    setSkillInput("");
  };

  const removeSkill = (idx) => setSkills(skills.filter((_, i) => i !== idx));

  const handleSkillKeyDown = (e) => {
    if (e.key === "Enter" || e.key === ",") {
      e.preventDefault();
      if (skillInput.trim()) addSkill(skillInput);
    }
    if (e.key === "Backspace" && !skillInput && skills.length) {
      removeSkill(skills.length - 1);
    }
  };

  // ── Submit ──────────────────────────────────────────────────────────────────
  const handleSave = async () => {
    const trimmedExp = experience.trim();
    if (!/^\d+$/.test(trimmedExp)) {
      toast.error("Experience must be a whole number between 0 and 50 years");
      return;
    }
    const exp = Number(trimmedExp);
    if (exp < 0 || exp > 50) {
      toast.error("Experience must be between 0 and 50 years");
      return;
    }
    const trimmedBio = bio.trim();
    if (!trimmedBio) {
      toast.error("Bio cannot be empty");
      return;
    }
    if (trimmedBio.length > 500) {
      toast.error("Bio must be 500 characters or fewer");
      return;
    }
    if (skills.length === 0) {
      toast.error("Add at least one skill");
      return;
    }
    if (skills.length > 50) {
      toast.error("You can add at most 50 skills");
      return;
    }
    if (
      skills.some(
        (skill) =>
          typeof skill !== "string" || !skill.trim() || skill.trim().length > 60
      )
    ) {
      toast.error("Each skill must be between 1 and 60 characters");
      return;
    }

    setSaving(true);
    try {
      await updateUserProfile({
        experience: exp,
        skills: skills.map((skill) => skill.trim()),
        bio: trimmedBio,
      });
      toast.success("Profile updated!");
      onClose();
      router.refresh();
    } catch (e) {
      const message = SAFE_PROFILE_ERRORS.has(e?.message)
        ? e.message
        : "Failed to update profile";
      toast.error(message);
    } finally {
      setSaving(false);
    }
  };

  // ── Delete account ──────────────────────────────────────────────────────────
  const handleDeleteAccount = async () => {
    if (deleteStep === 0) {
      setDeleteConfirmText("");
      setDeleteStep(1);
      return;
    }
    if (deleteConfirmText.trim() !== "DELETE") {
      toast.error('Please type "DELETE" to confirm account deletion');
      return;
    }
    // Step 1 → confirmed
    setDeleting(true);
    const finishSignOut = async () => {
      try {
        await signOut({ redirectUrl: "/" });
      } catch {
        // User record is already deleted on Clerk; fall back to hard redirect.
      }
      if (typeof window !== "undefined" && window.location.pathname !== "/") {
        window.location.replace("/");
      }
    };
    try {
      const result = await deleteAccount();
      if (result && result.success === false) {
        const message =
          typeof result.message === "string" && result.message.trim()
            ? result.message
            : result.partial
              ? "Account data was removed, but some external cleanup could not finish."
              : "Failed to delete account";
        toast.error(message);
        if (result.clerkDeleted) {
          await finishSignOut();
          return;
        }
        setDeleting(false);
        setDeleteStep(0);
        setDeleteConfirmText("");
        return;
      }
      toast.success("Account deleted. Goodbye!");
      await finishSignOut();
    } catch (e) {
      const message = SAFE_PROFILE_ERRORS.has(e?.message)
        ? e.message
        : "Failed to delete account";
      toast.error(message);
      setDeleting(false);
      setDeleteStep(0);
      setDeleteConfirmText("");
    }
  };

  if (!open || typeof document === "undefined") return null;

  return createPortal(
    <div
      className="fixed inset-0 z-50 !m-0 flex items-center justify-center p-3 sm:p-4 bg-black/70 backdrop-blur-sm"
      onClick={(e) => {
        if (e.target === e.currentTarget && !saving && !deleting) {
          onClose();
        }
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="edit-profile-modal-title"
        className="mx-auto flex max-h-[88dvh] w-full max-w-lg flex-col rounded-xl border border-white/50 bg-[#0A0A0A] text-white shadow-2xl"
      >

        {/* ── Header ─────────────────────────────────────────────────────────── */}
        <div className="flex items-center justify-between border-b border-white/10 px-4 pt-5 pb-3.5 sm:px-6 sm:pt-6 sm:pb-4">
          <div>
            <h2 id="edit-profile-modal-title" className="text-base font-bold text-white">
              Edit Profile
            </h2>
            <p className="text-xs text-muted-foreground mt-0.5">
              Update your experience, skills &amp; bio
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            disabled={saving || deleting}
            aria-label="Close Edit Profile modal"
            className="cursor-pointer rounded-md p-1.5 text-muted-foreground hover:text-white hover:bg-white/10 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* ── Body ───────────────────────────────────────────────────────────── */}
        <div className="flex-1 space-y-5 overflow-y-auto px-4 py-4 sm:px-6 sm:py-5">

          {/* Experience */}
          <div className="space-y-1.5">
            <label className="text-sm font-medium text-white">
              Years of Experience
            </label>
            <input
              type="number"
              min="0"
              max="50"
              value={experience}
              onChange={(e) => setExperience(e.target.value)}
              className="h-11 w-full rounded-md border border-white/10 bg-white/5 px-4 text-base text-white placeholder:text-muted-foreground outline-none transition-colors focus:border-primary/50 sm:text-sm"
            />
          </div>

          {/* Skills ─ tag input */}
          <div className="space-y-1.5">
            <label className="text-sm font-medium text-white">Skills</label>
            <div
              className="min-h-[48px] w-full rounded-md border border-white/10 bg-white/5 px-3 py-2 flex flex-wrap gap-1.5 cursor-text focus-within:border-primary/50 transition-colors"
              onClick={() => skillRef.current?.focus()}
            >
              {skills.map((skill, i) => (
                <span
                  key={i}
                  className="inline-flex items-center gap-1 rounded-md bg-primary/15 border border-primary/25 px-2.5 py-0.5 text-xs font-medium text-primary"
                >
                  {skill}
                  <button
                    type="button"
                    onClick={(e) => { e.stopPropagation(); removeSkill(i); }}
                    aria-label={`Remove ${skill}`}
                    className="rounded-sm text-primary/60 hover:text-primary transition-colors"
                  >
                    <X className="h-3 w-3" />
                  </button>
                </span>
              ))}
              <input
                ref={skillRef}
                value={skillInput}
                onChange={(e) => setSkillInput(e.target.value)}
                onKeyDown={handleSkillKeyDown}
                onBlur={() => { if (skillInput.trim()) addSkill(skillInput); }}
                placeholder={skills.length === 0 ? "Type a skill and press Enter or comma…" : ""}
                className="min-w-[120px] flex-1 bg-transparent text-base text-white placeholder:text-muted-foreground/60 outline-none sm:text-sm"
              />
            </div>
            <p className="text-xs text-muted-foreground">
              Press <kbd className="px-1 py-0.5 rounded bg-white/10 text-[10px]">Enter</kbd> or{" "}
              <kbd className="px-1 py-0.5 rounded bg-white/10 text-[10px]">,</kbd> to add a skill
            </p>
          </div>

          {/* Bio */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <label className="text-sm font-medium text-white">Professional Bio</label>
              <span className={`text-xs ${bio.length > 480 ? "text-red-400" : "text-muted-foreground"}`}>
                {bio.length}/500
              </span>
            </div>
            <textarea
              rows={4}
              maxLength={500}
              value={bio}
              onChange={(e) => setBio(e.target.value)}
              placeholder="Tell us about your professional background…"
              className="w-full resize-none rounded-md border border-white/10 bg-white/5 px-4 py-3 text-base text-white placeholder:text-muted-foreground outline-none transition-colors focus:border-primary/50 sm:text-sm"
            />
          </div>

          {/* ── Danger Zone ─────────────────────────────────────────────────── */}
          <div className="rounded-xl border border-red-500/20 bg-red-500/5 p-4 space-y-3">
            <div className="flex items-center gap-2">
              <AlertTriangle className="h-4 w-4 text-red-400 shrink-0" />
              <p className="text-sm font-medium text-red-400">Danger Zone</p>
            </div>

            {deleteStep === 0 ? (
              <div className="flex flex-col items-start justify-between gap-3 sm:flex-row sm:items-center sm:gap-4">
                <p className="text-xs text-muted-foreground leading-relaxed">
                  Permanently delete your account and all associated data - resumes, interviews, roadmaps, cover letters. This cannot be undone.
                </p>
                <button
                  type="button"
                  onClick={handleDeleteAccount}
                  disabled={saving || deleting}
                  className="inline-flex w-full shrink-0 items-center justify-center gap-1.5 rounded-lg border border-red-500/30 bg-red-500/10 px-3 py-1.5 text-xs font-medium text-red-400 transition-all hover:border-red-500/50 hover:bg-red-500/20 disabled:cursor-not-allowed disabled:opacity-50 sm:w-auto"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  Delete Account
                </button>
              </div>
            ) : (
              <div className="space-y-3">
                <p className="text-xs font-semibold text-red-400">
                  Are you absolutely sure? This will permanently delete:
                </p>
                <ul className="text-xs text-muted-foreground space-y-1 list-disc list-inside">
                  <li>Your profile and all personal data</li>
                  <li>All resumes and uploaded files</li>
                  <li>All interviews and feedback reports</li>
                  <li>All career roadmaps and cover letters</li>
                </ul>
                <div className="space-y-1.5">
                  <label className="text-xs text-muted-foreground">
                    Type <span className="font-semibold text-white">DELETE</span> to confirm
                  </label>
                  <input
                    value={deleteConfirmText}
                    onChange={(e) => setDeleteConfirmText(e.target.value)}
                    placeholder="DELETE"
                    autoComplete="off"
                    className="w-full rounded-lg border border-red-500/30 bg-black/30 px-3 py-2 text-xs text-white placeholder:text-muted-foreground/60 focus:outline-none focus:ring-2 focus:ring-red-500/40"
                  />
                </div>
                <div className="flex gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => {
                      setDeleteStep(0);
                      setDeleteConfirmText("");
                    }}
                    disabled={deleting}
                    className="flex-1 rounded-lg border border-white/10 bg-white/5 py-2 text-xs font-medium text-white hover:bg-white/10 disabled:opacity-50 transition-all"
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    onClick={handleDeleteAccount}
                    disabled={deleting || deleteConfirmText.trim() !== "DELETE"}
                    className="flex-1 rounded-lg bg-red-600 py-2 text-xs font-semibold text-white hover:bg-red-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all flex items-center justify-center gap-1.5"
                  >
                    {deleting && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                    {deleting ? "Deleting…" : "Yes, delete everything"}
                  </button>
                </div>
              </div>
            )}
          </div>

        </div>

        {/* ── Footer ─────────────────────────────────────────────────────────── */}
        <div className="flex flex-col-reverse gap-2.5 border-t border-white/10 px-4 py-3.5 sm:flex-row sm:gap-3 sm:px-6 sm:py-4">
          <button
            type="button"
            onClick={onClose}
            disabled={saving || deleting}
            className="h-11 flex-1 cursor-pointer rounded-md border border-white/15 bg-transparent text-sm font-medium text-white hover:bg-white/10 disabled:opacity-50 transition-colors"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={handleSave}
            disabled={saving || deleting}
            className="h-11 flex-1 cursor-pointer rounded-md bg-white text-sm font-semibold text-black hover:bg-white/90 disabled:opacity-50 disabled:cursor-not-allowed transition-colors flex items-center justify-center gap-2"
          >
            {saving && <Loader2 className="h-4 w-4 animate-spin" />}
            {saving ? "Saving…" : "Save Changes"}
          </button>
        </div>
      </div>
    </div>,
    document.body
  );
}
