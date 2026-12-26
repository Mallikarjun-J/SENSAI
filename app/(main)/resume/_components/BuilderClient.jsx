"use client";
import { useState, useRef, useCallback, useEffect, useSyncExternalStore } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import BackButton from "@/components/back-button";
import {
  ChevronLeft,
  ChevronRight,
  FileText,
  Download,
  Save,
  LayoutTemplate,
  Palette,
  Loader2,
  ALargeSmall,
  Eye,
  EyeOff,
} from "lucide-react";
import { updateResume } from "@/actions/resume";
import {
  personalInfoSchema,
  experienceArraySchema,
  educationArraySchema,
  projectArraySchema,
  customSectionsSchema,
  validateSection,
} from "@/lib/resume-schema";
import { downloadMarkdown } from "@/lib/generateMarkdown";
import { PersonalInfoForm } from "./PersonalInfoForm";
import { ProfessionalSummaryForm } from "./ProfessionalSummaryForm";
import { ExperienceForm } from "./ExperienceForm";
import { EducationForm } from "./EducationForm";
import { ProjectForm } from "./ProjectForm";
import { SkillsForm } from "./SkillsForm";
import { SectionOrderForm, DEFAULT_SECTION_ORDER } from "./SectionOrderForm";
import { CustomSectionForm } from "./CustomSectionForm";
import { ResumePreview } from "./ResumePreview";
import { TemplateSelector } from "./TemplateSelector";
import { ColorPicker } from "./ColorPicker";
import { FontSelector, getFontConfig } from "./FontSelector";
import { Button } from "@/components/ui/button";

const STEPS = [
  "Personal Info",
  "Professional Summary",
  "Experience",
  "Education",
  "Projects",
  "Skills",
  "Custom Sections",
  "Section Order",
];

const STEP_SECTION_KEYS = {
  1: "summary",
  2: "experience",
  3: "education",
  4: "projects",
  5: "skills",
};

const MIN_WIDTH = 320;
const DEFAULT_LEFT_PCT = 44;

function isSafeGoogleFontsUrl(rawUrl) {
  try {
    const parsed = new URL(rawUrl);
    return (
      parsed.protocol === "https:" &&
      parsed.hostname === "fonts.googleapis.com" &&
      parsed.port === ""
    );
  } catch {
    return false;
  }
}

function clampFontScale(value) {
  const n = Number(value);
  return Number.isFinite(n) && n > 2 ? Math.min(14, Math.max(7, n)) : 10.5;
}

function buildResumePayload(data, hiddenSectionsOverride) {
  const hidden =
    hiddenSectionsOverride !== undefined
      ? hiddenSectionsOverride
      : Array.isArray(data.hiddenSections)
        ? data.hiddenSections
        : [];
  return {
    template: data.template,
    ascentColor: data.ascentColor,
    font: data.font ?? "inter",
    fontScale: clampFontScale(data.fontScale),
    professionalSummary: data.professionalSummary,
    skills: data.skills ?? [],
    personalInfo: data.personalInfo ?? {},
    experience: data.experience ?? [],
    projects: data.projects ?? [],
    education: data.education ?? [],
    sectionOrder: data.sectionOrder ?? DEFAULT_SECTION_ORDER,
    hiddenSections: hidden,
    customSections: data.customSections ?? [],
  };
}

function printResume(data) {
  const root = document.getElementById("resume-print-root");
  if (!root) return;

  const contentEl = root.querySelector("[data-content]");
  if (!contentEl) return;

  // Google Fonts link for selected font (null for system fonts)
  const fontConfig = getFontConfig(data?.font);

  // Do NOT pass "noopener" in the 3rd arg or window.open returns null and breaks printing.
  const win = window.open("", "_blank", "width=900,height=1200");
  if (!win) return;
  win.opener = null;

  const doc = win.document;
  doc.documentElement.lang = "en";
  doc.title = "Resume";

  if (fontConfig.url && isSafeGoogleFontsUrl(fontConfig.url)) {
    const fontLink = doc.createElement("link");
    fontLink.rel = "stylesheet";
    fontLink.href = new URL(fontConfig.url).toString();
    doc.head.appendChild(fontLink);
  }

  // Clone app stylesheets via DOM APIs (no document.write string interpolation)
  document.querySelectorAll('style, link[rel="stylesheet"]').forEach((el) => {
    if (el.tagName === "LINK") {
      const href = el.getAttribute("href") || "";
      try {
        const parsed = new URL(href, window.location.href);
        const isSameOrigin = parsed.origin === window.location.origin;
        const isGoogleFonts =
          parsed.protocol === "https:" &&
          parsed.hostname === "fonts.googleapis.com" &&
          parsed.port === "";
        if (!isSameOrigin && !isGoogleFonts) {
          return;
        }
        const safeLink = doc.createElement("link");
        safeLink.rel = "stylesheet";
        safeLink.href = parsed.toString();
        doc.head.appendChild(safeLink);
      } catch {
        return;
      }
      return;
    }
    doc.head.appendChild(doc.importNode(el, true));
  });

  const printStyle = doc.createElement("style");
  printStyle.textContent = `
    @page { size: A4; margin: 0; }
    html, body {
      margin: 0; padding: 0;
      background: white;
      -webkit-print-color-adjust: exact;
      print-color-adjust: exact;
    }
    #resume-print-root {
      width: 210mm !important;
      height: 297mm !important;
      overflow: hidden;
      box-shadow: none !important;
      box-sizing: border-box;
      transform: none !important;
    }
    [data-content] { width: 100% !important; box-sizing: border-box !important; }
  `;
  doc.head.appendChild(printStyle);

  // Clone root and strip the preview's CSS scale transform
  const clone = doc.importNode(root, true);
  clone.style.transform       = "none";
  clone.style.transformOrigin = "unset";
  clone.style.boxShadow       = "none";
  clone.style.overflow        = "hidden";
  clone.style.width           = "210mm";
  clone.style.height          = "297mm";

  // Copy the EXACT inline pt font-size set by ResumePreview - no auto-shrink
  const safeAccent =
    typeof data?.ascentColor === "string" && /^#[0-9a-fA-F]{6}$/.test(data.ascentColor)
      ? data.ascentColor
      : "#a78bfa";
  const cloneContent = clone.querySelector("[data-content]");
  if (cloneContent) {
    cloneContent.style.fontSize   = `${clampFontScale(data?.fontScale)}pt`;
    cloneContent.style.fontFamily = fontConfig.family;
    cloneContent.style.width      = "100%";
    cloneContent.style.boxSizing  = "border-box";
    cloneContent.style.setProperty("--accent", safeAccent);
  }

  doc.body.replaceChildren(clone);

  setTimeout(() => {
    win.focus();
    win.print();
    win.close();
  }, 600);
}


export function BuilderClient({ resumeId, initial }) {
  const queryClient = useQueryClient();
  // Hydrate font and hiddenSections (with fallback to personalInfo)
  const [data, setData] = useState({
    ...initial,
    font: initial.personalInfo?._font ?? initial.font ?? "inter",
    hiddenSections: Array.isArray(initial.hiddenSections)
      ? initial.hiddenSections
      : Array.isArray(initial.personalInfo?._hiddenSections)
        ? initial.personalInfo._hiddenSections
        : [],
  });
  const [step, setStep] = useState(0);
  const [leftPct, setLeftPct] = useState(DEFAULT_LEFT_PCT);
  const [showTemplates, setShowTemplates] = useState(false);
  const [showColors, setShowColors] = useState(false);
  const [showFonts, setShowFonts] = useState(false);
  const [validateTrigger, setValidateTrigger] = useState(0);

  // ── Mobile tab state ──────────────────────────────────────────────────────
  const [mobileTab, setMobileTab] = useState("edit"); // 'edit' | 'preview'

  // ── Viewport size tracker (for conditional inline styles) ─────────────────
  // Start with true (desktop) to avoid hydration mismatch; corrects on mount
  const isLg = useSyncExternalStore(
    (callback) => {
      const mq = window.matchMedia("(min-width: 1024px)");
      mq.addEventListener("change", callback);
      return () => mq.removeEventListener("change", callback);
    },
    () => (typeof window !== "undefined" ? window.matchMedia("(min-width: 1024px)").matches : true),
    () => true
  );

  const STEP_SCHEMAS = {
    0: [personalInfoSchema,    () => data.personalInfo   ?? {}],
    2: [experienceArraySchema, () => data.experience     ?? []],
    3: [educationArraySchema,  () => data.education      ?? []],
    4: [projectArraySchema,    () => data.projects       ?? []],
    6: [customSectionsSchema,  () => data.customSections ?? []],
  };

  const handleNext = () => {
    const entry = STEP_SCHEMAS[step];
    if (entry) {
      const [schema, getData] = entry;
      const errs = validateSection(schema, getData());
      if (Object.keys(errs).length > 0) {
        setValidateTrigger((v) => v + 1); // tell current form to surface all errors
        toast.error("Please fix the highlighted errors before continuing.");
        return;
      }
    }
    setStep((s) => Math.min(STEPS.length - 1, s + 1));
  };

  const containerRef = useRef(null);
  const isDragging = useRef(false);
  const templateRef = useRef(null);
  const colorRef = useRef(null);
  const fontRef = useRef(null);

  // Local input state so typing doesn't fire preview updates on every keystroke
  const [fontSizeInput, setFontSizeInput] = useState(
    clampFontScale(initial.fontScale).toFixed(1)
  );

  const update = (key, value) => setData((d) => ({ ...d, [key]: value }));

  const currentSectionKey = STEP_SECTION_KEYS[step];
  const isCurrentHidden = currentSectionKey
    ? (data.hiddenSections ?? []).includes(currentSectionKey)
    : false;

  const toggleSectionHidden = (key) => {
    const current = data.hiddenSections ?? [];
    const next = current.includes(key)
      ? current.filter((k) => k !== key)
      : [...current, key];
    update("hiddenSections", next);
    // Background auto-save so toggling persists immediately across page refresh
    updateResume({
      resumeId,
      data: buildResumePayload(data, next),
    }).catch(() => toast.error("Failed to save section visibility"));
  };

  const onMouseDown = useCallback(() => {
    isDragging.current = true;
    document.body.style.cursor = "col-resize";
    document.body.style.userSelect = "none";
  }, []);

  const onMouseMove = useCallback((e) => {
    if (!isDragging.current || !containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    const totalW = rect.width;
    const newLeft = e.clientX - rect.left;
    const minPct = (MIN_WIDTH / totalW) * 100;
    const maxPct = 100 - minPct;
    const pct = Math.min(maxPct, Math.max(minPct, (newLeft / totalW) * 100));
    setLeftPct(pct);
  }, []);

  const onMouseUp = useCallback(() => {
    isDragging.current = false;
    document.body.style.cursor = "";
    document.body.style.userSelect = "";
  }, []);

  useEffect(() => {
    window.addEventListener("mousemove", onMouseMove);
    window.addEventListener("mouseup", onMouseUp);
    return () => {
      window.removeEventListener("mousemove", onMouseMove);
      window.removeEventListener("mouseup", onMouseUp);
    };
  }, [onMouseMove, onMouseUp]);

  useEffect(() => {
    const handler = (e) => {
      if (templateRef.current && !templateRef.current.contains(e.target))
        setShowTemplates(false);
      if (colorRef.current && !colorRef.current.contains(e.target))
        setShowColors(false);
      if (fontRef.current && !fontRef.current.contains(e.target))
        setShowFonts(false);
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  const saveMut = useMutation({
    mutationFn: async () => {
      const payload = buildResumePayload(data);
      await updateResume({
        resumeId,
        data: payload,
      });
      return {
        template:
          typeof payload.template === "string"
            ? payload.template.toLowerCase()
            : "classic",
        ascentColor:
          typeof payload.ascentColor === "string" &&
          /^#[0-9a-fA-F]{6}$/.test(payload.ascentColor)
            ? payload.ascentColor
            : "#a78bfa",
      };
    },
    onSuccess: (saved) => {
      queryClient.setQueryData(["resumes"], (old) => {
        if (!Array.isArray(old)) return old;
        return old.map((r) =>
          r.id === resumeId
            ? {
                ...r,
                template: saved.template,
                ascentColor: saved.ascentColor,
                updatedAt: new Date().toISOString(),
              }
            : r
        );
      });
      queryClient.invalidateQueries({ queryKey: ["resumes"] });
      toast.success("Saved!");
    },
    onError: () => toast.error("Save failed"),
  });

  const progress = ((step + 1) / STEPS.length) * 100;

  return (
    <div className="flex flex-col rounded-md border border-white/10 bg-zinc-950 -mt-4 -mb-16 lg:h-[calc(100vh-6rem)] lg:min-h-[560px]">
      {/* ── ROW 1: Top bar - Back (left) | .md PDF Save (right) ── */}
      <div className="no-print shrink-0 rounded-t-md border-b border-white/10">
        <div className="flex w-full flex-wrap items-center justify-between gap-2 px-3 py-2.5 sm:px-6">
          <BackButton href="/resume" label="Back to Resumes" />

          <div className="flex shrink-0 items-center gap-2">
            <button
              type="button"
              onClick={() => downloadMarkdown(data)}
              className="inline-flex items-center gap-1.5 rounded-md border border-white/15 bg-white/5 px-3 py-1.5 text-sm hover:bg-white/10 transition-all"
            >
              <FileText className="h-3.5 w-3.5" />
              .md
            </button>
            <button
              type="button"
              onClick={() => printResume(data)}
              className="inline-flex items-center gap-1.5 rounded-md border border-white/15 bg-white/5 px-3 py-1.5 text-sm hover:bg-white/10 transition-all"
            >
              <Download className="h-3.5 w-3.5" />
              PDF
            </button>
            <button
              type="button"
              onClick={() => saveMut.mutate()}
              disabled={saveMut.isPending}
              className="inline-flex items-center gap-1.5 rounded-md bg-primary px-4 py-1.5 text-sm font-medium text-primary-foreground hover:bg-primary/90 disabled:opacity-60 transition-all"
            >
              {saveMut.isPending ? (
                <>
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  Saving…
                </>
              ) : (
                <>
                  <Save className="h-3.5 w-3.5" />
                  Save
                </>
              )}
            </button>
          </div>
        </div>
      </div>

      {/* ── Mobile-only tab switcher (Edit Form / Preview) - hidden on lg+ ── */}
      <div className="no-print shrink-0 flex lg:hidden border-b border-white/10 bg-zinc-950">
        <button
          type="button"
          onClick={() => setMobileTab("edit")}
          className={`flex flex-1 items-center justify-center gap-2 py-2.5 text-sm font-medium border-b-2 transition-colors ${
            mobileTab === "edit"
              ? "border-primary text-white"
              : "border-transparent text-muted-foreground hover:text-white"
          }`}
        >
          <FileText className="h-4 w-4" />
          Edit Form
        </button>
        <button
          type="button"
          onClick={() => setMobileTab("preview")}
          className={`flex flex-1 items-center justify-center gap-2 py-2.5 text-sm font-medium border-b-2 transition-colors ${
            mobileTab === "preview"
              ? "border-primary text-white"
              : "border-transparent text-muted-foreground hover:text-white"
          }`}
        >
          <Eye className="h-4 w-4" />
          Preview
        </button>
      </div>

      {/* ── Resizable body ── */}
      <div ref={containerRef} className="flex flex-1 min-w-0 lg:min-h-0">

        {/* LEFT PANEL - hidden on mobile when preview tab active */}
        <div
          className={`no-print min-w-0 flex-col lg:min-h-0 rounded-bl-md border-r border-white/10 bg-zinc-950 ${
            mobileTab === "preview" ? "hidden lg:flex" : "flex"
          }`}
          style={isLg ? { width: `${leftPct}%`, minWidth: MIN_WIDTH } : undefined}
        >
          {/* ROW 2: Form sub-toolbar - Template/Accent/Font/Size (left) | Previous/Next (right) */}
          <div className="flex flex-wrap items-center justify-between gap-1.5 border-b border-white/10 py-2 shrink-0 px-4 sm:px-5">
            <div className="flex flex-wrap items-center gap-1.5">
              {/* Template picker */}
              <div className="relative" ref={templateRef}>
                <button
                  type="button"
                  onClick={() => {
                    setShowTemplates((v) => !v);
                    setShowColors(false);
                    setShowFonts(false);
                  }}
                  className="inline-flex h-9 items-center gap-1.5 rounded-md border border-white/20 bg-white/5 px-2.5 text-sm font-medium hover:bg-white/10 transition-all"
                >
                  <LayoutTemplate className="h-4 w-4" />
                  Template
                </button>
                {showTemplates && (
                  <div className="absolute left-0 top-full mt-1 z-50 w-64 rounded-xl border border-white/15 bg-zinc-900 p-3 shadow-xl shadow-black/40">
                    <TemplateSelector
                      value={data.template}
                      onChange={(v) => {
                        update("template", v);
                        setShowTemplates(false);
                      }}
                    />
                  </div>
                )}
              </div>

              {/* Accent/Color picker */}
              <div className="relative" ref={colorRef}>
                <button
                  type="button"
                  onClick={() => {
                    setShowColors((v) => !v);
                    setShowTemplates(false);
                    setShowFonts(false);
                  }}
                  className="inline-flex h-9 items-center gap-1.5 rounded-md border border-white/20 bg-white/5 px-2.5 text-sm font-medium hover:bg-white/10 transition-all"
                >
                  <Palette className="h-4 w-4" />
                  Accent
                </button>
                {showColors && (
                  <div className="absolute left-0 top-full mt-1 z-50 w-64 rounded-xl border border-white/15 bg-zinc-900 p-4 shadow-xl shadow-black/40">
                    <ColorPicker
                      value={data.ascentColor}
                      onChange={(v) => update("ascentColor", v)}
                    />
                  </div>
                )}
              </div>

              {/* Font picker */}
              <div className="relative" ref={fontRef}>
                <button
                  type="button"
                  onClick={() => {
                    setShowFonts((v) => !v);
                    setShowTemplates(false);
                    setShowColors(false);
                  }}
                  className="inline-flex h-9 items-center gap-1.5 rounded-md border border-white/20 bg-white/5 px-2.5 text-sm font-medium hover:bg-white/10 transition-all"
                >
                  <ALargeSmall className="h-4 w-4" />
                  Font
                </button>
                {showFonts && (
                  <div className="absolute left-0 top-full mt-1 z-50 w-52 max-h-80 overflow-y-auto rounded-xl border border-white/15 bg-zinc-900 backdrop-blur shadow-xl shadow-black/40">
                    <FontSelector
                      value={data.font}
                      onChange={(v) => {
                        update("font", v);
                        setShowFonts(false);
                      }}
                    />
                  </div>
                )}
              </div>

              {/* Font size controls */}
              <div className="flex h-9 items-center gap-0.5 rounded-md border border-white/20 bg-white/5 px-0.5">
                <button
                  type="button"
                  title="Decrease font size"
                  disabled={(data.fontScale ?? 10.5) <= 7}
                  onClick={() => {
                    const next = Math.max(7, parseFloat(((data.fontScale ?? 10.5) - 0.5).toFixed(1)));
                    update("fontScale", next);
                    setFontSizeInput(next.toFixed(1));
                  }}
                  className="flex h-7 w-7 items-center justify-center rounded-sm text-sm font-bold text-muted-foreground hover:bg-white/10 hover:text-foreground disabled:opacity-30 disabled:cursor-not-allowed transition-all"
                >
                  A<span className="text-[10px] leading-none">−</span>
                </button>
                <input
                  type="number"
                  aria-label="Font size (pt)"
                  min={7}
                  max={14}
                  step={0.5}
                  value={fontSizeInput}
                  onChange={(e) => setFontSizeInput(e.target.value)}
                  onBlur={(e) => {
                    const val = parseFloat(e.target.value);
                    const clamped = isNaN(val) ? 10.5 : parseFloat(Math.min(14, Math.max(7, val)).toFixed(1));
                    update("fontScale", clamped);
                    setFontSizeInput(clamped.toFixed(1));
                  }}
                  onKeyDown={(e) => e.key === "Enter" && e.target.blur()}
                  className="w-9 bg-transparent text-center text-xs text-muted-foreground outline-none [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none"
                />
                <button
                  type="button"
                  title="Increase font size"
                  disabled={(data.fontScale ?? 10.5) >= 14}
                  onClick={() => {
                    const next = Math.min(14, parseFloat(((data.fontScale ?? 10.5) + 0.5).toFixed(1)));
                    update("fontScale", next);
                    setFontSizeInput(next.toFixed(1));
                  }}
                  className="flex h-7 w-7 items-center justify-center rounded-sm text-sm font-bold text-muted-foreground hover:bg-white/10 hover:text-foreground disabled:opacity-30 disabled:cursor-not-allowed transition-all"
                >
                  A<span className="text-[10px] leading-none">+</span>
                </button>
              </div>
            </div>

            {/* Previous / Next */}
            <div className="flex items-center gap-1">
              <button
                type="button"
                disabled={step === 0}
                onClick={() => setStep((s) => Math.max(0, s - 1))}
                className="inline-flex h-9 items-center gap-1 rounded-md px-2 text-sm font-medium text-muted-foreground hover:text-foreground hover:bg-white/10 disabled:opacity-30 disabled:cursor-not-allowed transition-all"
              >
                <ChevronLeft className="h-4 w-4" />
                Previous
              </button>
              <button
                type="button"
                disabled={step === STEPS.length - 1}
                onClick={handleNext}
                className="inline-flex h-9 items-center gap-1 rounded-md px-2 text-sm font-medium text-muted-foreground hover:text-foreground hover:bg-white/10 disabled:opacity-30 disabled:cursor-not-allowed transition-all"
              >
                Next
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          </div>

          {/* Progress bar - aligned with the form content */}
          <div className="h-0.5 shrink-0 bg-white/10 mx-4 sm:mx-6">
            <div
              className="h-full bg-primary transition-all duration-300"
              style={{ width: `${progress}%` }}
            />
          </div>

          {/* Form area */}
          <div className="flex-1 lg:min-h-0 lg:overflow-y-auto py-5 px-4 sm:px-6">
            <div className="mb-4 flex items-center justify-between gap-3">
              <h2 className="text-lg font-semibold">{STEPS[step]}</h2>
              {currentSectionKey && (
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => toggleSectionHidden(currentSectionKey)}
                  className={
                    isCurrentHidden
                      ? "bg-white text-black border-white hover:bg-white/90 hover:text-black"
                      : "border-white/15 bg-white/5 text-muted-foreground hover:text-white hover:bg-white/10"
                  }
                  title={
                    isCurrentHidden
                      ? "Click to show this section on your resume"
                      : "Click to hide this section from your resume"
                  }
                >
                  {isCurrentHidden ? (
                    <>
                      <EyeOff className="h-4 w-4" />
                      <span>Hidden from resume</span>
                    </>
                  ) : (
                    <>
                      <Eye className="h-4 w-4" />
                      <span>Visible on resume</span>
                    </>
                  )}
                </Button>
              )}
            </div>

            {isCurrentHidden && (
              <div className="mb-4 flex items-center justify-between rounded-md border border-white/15 bg-white/[0.04] px-3.5 py-2.5 text-xs text-white">
                <span>
                  This section is currently hidden and will not appear on your resume. Your inputs are safely preserved.
                </span>
                <button
                  type="button"
                  onClick={() => toggleSectionHidden(currentSectionKey)}
                  className="ml-3 font-semibold text-white hover:text-white/80 cursor-pointer shrink-0"
                >
                  Show section
                </button>
              </div>
            )}

            {step === 0 && (
              <PersonalInfoForm
                value={data.personalInfo ?? {}}
                onChange={(v) => update("personalInfo", v)}
                validateTrigger={validateTrigger}
              />
            )}
            {step === 1 && (
              <ProfessionalSummaryForm
                value={data.professionalSummary ?? ""}
                onChange={(v) => update("professionalSummary", v)}
              />
            )}
            {step === 2 && (
              <ExperienceForm
                value={data.experience ?? []}
                onChange={(v) => update("experience", v)}
                validateTrigger={validateTrigger}
              />
            )}
            {step === 3 && (
              <EducationForm
                value={data.education ?? []}
                onChange={(v) => update("education", v)}
                validateTrigger={validateTrigger}
              />
            )}
            {step === 4 && (
              <ProjectForm
                value={data.projects ?? []}
                onChange={(v) => update("projects", v)}
                validateTrigger={validateTrigger}
              />
            )}
            {step === 5 && (
              <SkillsForm
                value={data.skills ?? []}
                onChange={(v) => update("skills", v)}
              />
            )}
            {step === 6 && (
              <CustomSectionForm
                value={data.customSections ?? []}
                onChange={(v) => update("customSections", v)}
                validateTrigger={validateTrigger}
              />
            )}
            {step === 7 && (
              <SectionOrderForm
                value={data.sectionOrder ?? DEFAULT_SECTION_ORDER}
                onChange={(v) => update("sectionOrder", v)}
                customSections={data.customSections ?? []}
                hiddenSections={data.hiddenSections ?? []}
                onHiddenChange={(h) => {
                  update("hiddenSections", h);
                  updateResume({
                    resumeId,
                    data: buildResumePayload(data, h),
                  }).catch(() => toast.error("Failed to save section visibility"));
                }}
              />
            )}

            <div className="mt-6 flex justify-end gap-3">
              {step < STEPS.length - 1 && (
                <Button
                  type="button"
                  variant="outline"
                  onClick={handleNext}
                  className="border-white/15 bg-white/5 hover:bg-white/10"
                >
                  Next
                  <ChevronRight className="h-4 w-4" />
                </Button>
              )}
              <Button
                type="button"
                onClick={() => saveMut.mutate()}
                disabled={saveMut.isPending}
                className="bg-white text-black hover:bg-white/90"
              >
                {saveMut.isPending ? "Saving…" : "Save Changes"}
              </Button>
            </div>
          </div>
        </div>

        {/* DRAG HANDLE - desktop only */}
        <div
          onMouseDown={onMouseDown}
          className="group relative hidden lg:flex w-1.5 shrink-0 cursor-col-resize items-center justify-center bg-white/10 hover:bg-primary/50 transition-colors"
          title="Drag to resize"
        >
          <div className="h-8 w-0.5 rounded-full bg-white/30 group-hover:bg-primary/80 transition-colors" />
        </div>

        {/* RIGHT PANEL - hidden on mobile when edit tab active */}
        <div
          className={`flex-1 min-w-0 lg:min-h-0 lg:overflow-y-auto rounded-br-md bg-muted/20 p-4 sm:p-6 ${
            mobileTab === "edit" ? "hidden lg:block" : "block"
          }`}
        >
          <ResumePreview data={data} />
        </div>
      </div>
    </div>
  );
}
