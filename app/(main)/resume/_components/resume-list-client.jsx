"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { FileUp, FileText } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  getUserResumes,
  createResume,
  deleteResume,
  renameResume,
  parseResumeFromText,
} from "@/actions/resume";
import { ConfirmDeleteDialog } from "@/components/confirm-delete-dialog";
import { getFriendlyErrorMessage } from "@/lib/friendly-error";

function isValidResumeId(id) {
  return typeof id === "string" && id.trim().length > 0 && id !== "." && id !== "..";
}

function EmptyState({ onCreate }) {
  return (
    <div className="flex min-h-[400px] flex-col items-center justify-center rounded-md border border-dashed border-white/50 bg-white/[0.02] text-center">
      <div className="mb-4 rounded-full bg-primary/10 p-5">
        <svg className="h-9 w-9 text-primary" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
        </svg>
      </div>
      <h3 className="mb-1 text-lg font-semibold">No resumes yet</h3>
      <p className="mb-5 text-sm text-muted-foreground">Create your first resume or import an existing one.</p>
      <Button onClick={onCreate} className="cursor-pointer">
        <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
        </svg>
        Create Resume
      </Button>
    </div>
  );
}

function ResumeCard({ resume, onDelete, onRename }) {
  const router = useRouter();
  const [editing, setEditing] = useState(false);
  const [title, setTitle] = useState(resume.title);

  const handleRename = async () => {
    const trimmed = title.trim();
    if (trimmed && trimmed !== resume.title) {
      await onRename({ resumeId: resume.id, title: trimmed });
    } else if (!trimmed) {
      setTitle(resume.title);
    }
    setEditing(false);
  };

  const accent =
    typeof resume.ascentColor === "string" && /^#[0-9a-fA-F]{6}$/.test(resume.ascentColor)
      ? resume.ascentColor
      : "#a78bfa";

  return (
    <div className="group relative flex flex-col overflow-hidden rounded-xl border border-white/50 bg-[#0A0A0A] hover:border-white/80 transition-all duration-200">
      {/* Subtle accent hairline & ambient glow */}
      <div
        className="h-0.5 w-full"
        style={{ background: `linear-gradient(to right, ${accent}, transparent)` }}
      />
      <div
        aria-hidden
        className="pointer-events-none absolute -top-8 -right-8 h-24 w-24 rounded-full opacity-[0.12] blur-2xl"
        style={{ background: accent }}
      />

      <div className="flex-1 p-5">
        {editing ? (
          <input
            autoFocus
            value={title}
            maxLength={120}
            onChange={(e) => setTitle(e.target.value)}
            onBlur={handleRename}
            onKeyDown={(e) => { if (e.key === "Enter") handleRename(); if (e.key === "Escape") { setTitle(resume.title); setEditing(false); } }}
            className="w-full rounded border border-primary/50 bg-white/5 px-2 py-1 text-base font-semibold focus:outline-none focus:ring-1 focus:ring-primary"
          />
        ) : (
          <h3
            className="truncate text-base font-semibold cursor-pointer hover:text-primary transition-colors"
            title={resume.title}
            onDoubleClick={() => setEditing(true)}
          >
            {resume.title}
          </h3>
        )}

        <div className="mt-2 flex items-center gap-2">
          <span className="inline-flex items-center gap-1.5 text-xs px-2 py-0.5 rounded-md border border-white/15 bg-white/[0.06] text-zinc-200 font-medium">
            <span
              className="h-1.5 w-1.5 rounded-full shrink-0"
              style={{ backgroundColor: accent }}
            />
            {resume.template ?? "classic"}
          </span>
          <span className="text-xs text-muted-foreground">
            {new Date(resume.updatedAt).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}
          </span>
        </div>
      </div>

      <div className="flex items-center gap-2 border-t border-white/10 bg-white/[0.02] px-4 py-3">
        <button
          onClick={() => {
            if (isValidResumeId(resume.id)) {
              router.push(`/resume/builder/${encodeURIComponent(resume.id)}`);
            }
          }}
          className="flex-1 cursor-pointer inline-flex items-center justify-center gap-1.5 rounded-md bg-white px-3 py-2 text-sm font-semibold text-black hover:bg-white/90 transition-colors"
        >
          <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
          </svg>
          Edit
        </button>
        <button
          onClick={() => setEditing(true)}
          className="rounded-md border border-white/10 bg-white/5 p-2 text-muted-foreground hover:text-foreground hover:bg-white/10 transition-all"
          title="Rename"
        >
          <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" />
          </svg>
        </button>
        <ConfirmDeleteDialog
          trigger={
            <button
              className="rounded-md border border-white/10 bg-white/5 p-2 text-muted-foreground hover:text-red-400 hover:border-red-400/30 hover:bg-red-400/10 transition-all"
              title="Delete"
            >
              <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
              </svg>
            </button>
          }
          title={`Delete "${resume.title}"?`}
          description="Are you sure you want to delete this resume? This cannot be undone."
          onConfirm={() => onDelete(resume.id)}
        />
      </div>
    </div>
  );
}

export default function ResumePage() {
  const router = useRouter();
  const qc = useQueryClient();

  const [createOpen, setCreateOpen] = useState(false);
  const [importOpen, setImportOpen] = useState(false);
  const [importTab, setImportTab] = useState("pdf"); // "pdf" | "text"
  const [newTitle, setNewTitle] = useState("");
  const [importTitle, setImportTitle] = useState("");
  const [resumeText, setResumeText] = useState("");
  const [pdfFile, setPdfFile] = useState(null);
  const [pdfName, setPdfName] = useState("");

  const { data: resumes = [], isLoading } = useQuery({
    queryKey: ["resumes"],
    queryFn: getUserResumes,
  });

  const createMut = useMutation({
    mutationFn: () => createResume({ title: newTitle.trim() }),
    onSuccess: (data) => {
      toast.success("Resume created!");
      setCreateOpen(false);
      setNewTitle("");
      qc.invalidateQueries({ queryKey: ["resumes"] });
      if (isValidResumeId(data?.id)) {
        router.push(`/resume/builder/${encodeURIComponent(data.id)}`);
      }
    },
    onError: () => toast.error("Failed to create resume"),
  });

  const deleteMut = useMutation({
    mutationFn: (id) => deleteResume(id),
    onSuccess: () => {
      toast.success("Deleted");
      qc.invalidateQueries({ queryKey: ["resumes"] });
    },
    onError: () => toast.error("Failed to delete"),
  });

  const renameMut = useMutation({
    mutationFn: ({ resumeId, title }) => renameResume({ resumeId, title }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["resumes"] }),
    onError: () => toast.error("Failed to rename resume"),
  });

  const importTextMut = useMutation({
    mutationFn: () => parseResumeFromText({ title: importTitle.trim(), resumeText }),
    onSuccess: (data) => {
      toast.success("Resume imported!");
      setImportOpen(false);
      setImportTitle("");
      setResumeText("");
      qc.invalidateQueries({ queryKey: ["resumes"] });
      if (isValidResumeId(data?.resumeId)) {
        router.push(`/resume/builder/${encodeURIComponent(data.resumeId)}`);
      }
    },
    onError: () => toast.error("Failed to import resume"),
  });

  const importPdfMut = useMutation({
    mutationFn: async () => {
      const fd = new FormData();
      fd.append("file", pdfFile);
      fd.append("title", importTitle.trim());
      const res = await fetch("/api/parse-resume-pdf", { method: "POST", body: fd });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        const message =
          typeof data?.error === "string" && data.error.trim()
            ? data.error.trim()
            : "Failed to parse PDF";
        throw new Error(message);
      }
      return data;
    },
    onSuccess: (data) => {
      toast.success("PDF imported!");
      setImportOpen(false);
      setImportTitle("");
      setPdfFile(null);
      setPdfName("");
      qc.invalidateQueries({ queryKey: ["resumes"] });
      if (isValidResumeId(data?.resumeId)) {
        router.push(`/resume/builder/${encodeURIComponent(data.resumeId)}`);
      }
    },
    onError: (err) =>
      toast.error(getFriendlyErrorMessage(err, "Failed to import PDF. Please try again.")),
  });

  useEffect(() => {
    if (!createOpen && !importOpen) return;
    const onKeyDown = (e) => {
      if (e.key !== "Escape") return;
      if (createOpen && !createMut.isPending) {
        setCreateOpen(false);
      } else if (importOpen && !importPdfMut.isPending && !importTextMut.isPending) {
        setImportOpen(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [createOpen, importOpen, createMut.isPending, importPdfMut.isPending, importTextMut.isPending]);

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-bold gradient-title">My Resumes</h1>
          <p className="mt-2 text-sm text-muted-foreground sm:text-base">
            Build, edit, and export ATS-ready resumes
          </p>
        </div>
        <div className="flex gap-2">
          <Button
            type="button"
            variant="outline"
            onClick={() => { setImportOpen(true); setImportTab("pdf"); }}
            className="cursor-pointer border-white/20"
          >
            <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12" />
            </svg>
            Import
          </Button>
          <Button
            type="button"
            onClick={() => setCreateOpen(true)}
            className="cursor-pointer"
          >
            <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
            </svg>
            Create New
          </Button>
        </div>
      </div>

      {/* Resume grid */}
      {isLoading ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-44 animate-pulse rounded-md border border-white/10 bg-white/5" />
          ))}
        </div>
      ) : resumes.length === 0 ? (
        <EmptyState onCreate={() => setCreateOpen(true)} />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {resumes.map((r) => (
            <ResumeCard
              key={r.id}
              resume={r}
              onDelete={(id) => deleteMut.mutate(id)}
              onRename={(args) => renameMut.mutate(args)}
            />
          ))}
          <button
              onClick={() => setCreateOpen(true)}
              className="flex min-h-[160px] cursor-pointer flex-col items-center justify-center gap-2 rounded-xl border border-dashed border-white/25 text-muted-foreground hover:border-white/50 hover:text-white hover:bg-white/[0.02] transition-all group"
            >
              <div className="rounded-full border border-white/20 p-3 group-hover:border-white/50 transition-all">
                <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                </svg>
              </div>
              <span className="text-sm font-medium">New Resume</span>
            </button>
        </div>
      )}

      {/* ── CREATE MODAL ── */}
      {createOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4"
          onClick={(e) => {
            if (e.target === e.currentTarget && !createMut.isPending) setCreateOpen(false);
          }}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="create-resume-modal-title"
            className="w-full max-w-md rounded-xl border border-white/50 bg-[#0A0A0A] text-white p-6 shadow-2xl"
          >
            <div className="mb-5 flex items-center justify-between">
              <h2 id="create-resume-modal-title" className="text-base font-bold text-white">
                Create New Resume
              </h2>
              <button
                type="button"
                onClick={() => setCreateOpen(false)}
                aria-label="Close create modal"
                className="cursor-pointer rounded-md p-1.5 text-muted-foreground hover:text-white hover:bg-white/10 transition-colors"
              >
                <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>
            <form onSubmit={(e) => { e.preventDefault(); createMut.mutate(); }} className="space-y-5">
              <div className="space-y-2">
                <label className="text-sm font-medium text-white">Resume Title</label>
                <input
                  required
                  autoFocus
                  value={newTitle}
                  maxLength={120}
                  onChange={(e) => setNewTitle(e.target.value)}
                  placeholder="e.g. Frontend Developer - Google"
                  className="h-11 w-full rounded-md border border-white/10 bg-white/5 px-4 text-sm text-white placeholder:text-muted-foreground outline-none focus:border-primary/50 transition-colors"
                />
              </div>
              <div className="flex gap-3 border-t border-white/10 pt-5">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setCreateOpen(false)}
                  className="h-11 flex-1 cursor-pointer rounded-md border-white/15 bg-transparent text-white hover:bg-white/10 hover:text-white"
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  disabled={createMut.isPending || !newTitle.trim()}
                  className="h-11 flex-1 cursor-pointer rounded-md bg-white font-semibold text-black hover:bg-white/90 disabled:opacity-50"
                >
                  {createMut.isPending ? "Creating…" : "Create"}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ── IMPORT MODAL ── */}
      {importOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4"
          onClick={(e) => {
            if (
              e.target === e.currentTarget &&
              !importPdfMut.isPending &&
              !importTextMut.isPending
            ) {
              setImportOpen(false);
            }
          }}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="import-resume-modal-title"
            className="w-full max-w-lg rounded-xl border border-white/50 bg-[#0A0A0A] text-white p-6 shadow-2xl"
          >
            <div className="mb-5 flex items-center justify-between">
              <h2 id="import-resume-modal-title" className="text-base font-bold text-white">
                Import Resume
              </h2>
              <button
                type="button"
                onClick={() => setImportOpen(false)}
                aria-label="Close import modal"
                className="cursor-pointer rounded-md p-1.5 text-muted-foreground hover:text-white hover:bg-white/10 transition-colors"
              >
                <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>

            {/* Tabs */}
            <div className="mb-5 flex rounded-md border border-white/10 bg-white/5 p-1 gap-1">
              <button
                type="button"
                onClick={() => setImportTab("pdf")}
                className={`flex-1 cursor-pointer inline-flex items-center justify-center gap-2 rounded-md py-2 text-sm font-medium transition-colors ${importTab === "pdf" ? "bg-white text-black shadow-sm" : "text-muted-foreground hover:text-white hover:bg-white/5"}`}
              >
                <FileUp className="h-4 w-4" />
                Upload PDF
              </button>
              <button
                type="button"
                onClick={() => setImportTab("text")}
                className={`flex-1 cursor-pointer inline-flex items-center justify-center gap-2 rounded-md py-2 text-sm font-medium transition-colors ${importTab === "text" ? "bg-white text-black shadow-sm" : "text-muted-foreground hover:text-white hover:bg-white/5"}`}
              >
                <FileText className="h-4 w-4" />
                Paste Text
              </button>
            </div>

            <div className="space-y-5">
              <div className="space-y-2">
                <label className="text-sm font-medium text-white">Resume Title (optional)</label>
                <input
                  value={importTitle}
                  maxLength={120}
                  onChange={(e) => setImportTitle(e.target.value)}
                  placeholder="e.g. Software Engineer 2025"
                  className="h-11 w-full rounded-md border border-white/10 bg-white/5 px-4 text-sm text-white placeholder:text-muted-foreground outline-none focus:border-primary/50 transition-colors"
                />
              </div>

              {importTab === "pdf" ? (
                <div className="space-y-5">
                  <div className="rounded-md border border-dashed border-white/20 bg-white/[0.02] p-6 text-center">
                    {pdfFile ? (
                      <div className="flex items-center justify-center gap-3">
                        <svg className="h-8 w-8 shrink-0 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                        </svg>
                        <div className="text-left min-w-0">
                          <p className="text-sm font-medium text-white">PDF ready</p>
                          <p className="text-xs text-muted-foreground truncate max-w-48">{pdfName}</p>
                        </div>
                        <button
                          type="button"
                          aria-label="Remove selected PDF"
                          onClick={() => { setPdfFile(null); setPdfName(""); }}
                          className="ml-auto cursor-pointer text-muted-foreground hover:text-red-400 transition-colors"
                        >
                          <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                          </svg>
                        </button>
                      </div>
                    ) : (
                      <div>
                        <svg className="mx-auto mb-2 h-10 w-10 text-muted-foreground/50" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
                        </svg>
                        <p className="mb-3 text-sm text-muted-foreground">Pick your existing resume PDF (max 4 MB)</p>
                        <label className="cursor-pointer inline-flex h-9 items-center gap-2 rounded-md border border-white/20 bg-white/5 px-4 text-sm font-medium text-white hover:bg-white/10 transition-colors">
                          <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12" />
                          </svg>
                          Choose PDF
                          <input
                            type="file"
                            accept=".pdf,application/pdf"
                            className="hidden"
                            onChange={async (e) => {
                              const f = e.target.files?.[0];
                              e.target.value = "";
                              if (!f) return;
                              if (f.size === 0) {
                                toast.error("Selected file is empty");
                                return;
                              }
                              if (f.size > 4 * 1024 * 1024) {
                                toast.error("File too large - max 4 MB");
                                return;
                              }
                              if (
                                f.type !== "application/pdf" ||
                                !f.name.toLowerCase().endsWith(".pdf")
                              ) {
                                toast.error("Please select a valid PDF file");
                                return;
                              }
                              try {
                                const header = new Uint8Array(await f.slice(0, 5).arrayBuffer());
                                const isPdf =
                                  header.length === 5 &&
                                  header[0] === 0x25 &&
                                  header[1] === 0x50 &&
                                  header[2] === 0x44 &&
                                  header[3] === 0x46 &&
                                  header[4] === 0x2d;
                                if (!isPdf) {
                                  toast.error("File contents do not match a valid PDF");
                                  return;
                                }
                              } catch {
                                toast.error("Failed to read selected file");
                                return;
                              }
                              setPdfFile(f);
                              setPdfName(f.name);
                            }}
                          />
                        </label>
                      </div>
                    )}
                  </div>
                  <div className="border-t border-white/10 pt-5">
                    <Button
                      type="button"
                      disabled={!pdfFile || importPdfMut.isPending}
                      onClick={() => importPdfMut.mutate()}
                      className="h-11 w-full cursor-pointer rounded-md bg-white font-semibold text-black hover:bg-white/90 disabled:opacity-40 disabled:cursor-not-allowed"
                    >
                      {importPdfMut.isPending ? "Parsing PDF with AI…" : "Import & Parse PDF"}
                    </Button>
                  </div>
                </div>
              ) : (
                <div className="space-y-5">
                  <div className="space-y-2">
                    <label className="text-sm font-medium text-white">Paste Resume Text</label>
                    <textarea
                      rows={8}
                      value={resumeText}
                      onChange={(e) => setResumeText(e.target.value)}
                      placeholder="Paste the full text content of your existing resume here..."
                      className="w-full rounded-md border border-white/10 bg-white/5 px-4 py-3 text-sm text-white placeholder:text-muted-foreground outline-none focus:border-primary/50 transition-colors resize-none"
                    />
                  </div>
                  <div className="border-t border-white/10 pt-5">
                    <Button
                      type="button"
                      disabled={!resumeText.trim() || importTextMut.isPending}
                      onClick={() => importTextMut.mutate()}
                      className="h-11 w-full cursor-pointer rounded-md bg-white font-semibold text-black hover:bg-white/90 disabled:opacity-40 disabled:cursor-not-allowed"
                    >
                      {importTextMut.isPending ? "Parsing with AI…" : "Import & Parse Text"}
                    </Button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}