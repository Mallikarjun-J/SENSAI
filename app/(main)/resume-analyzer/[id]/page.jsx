import { redirect, notFound } from "next/navigation";
import { auth } from "@clerk/nextjs/server";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import {
  ExternalLink, AlertCircle,
  Plus, CheckCircle2, AlertTriangle,
} from "lucide-react";
import { getResumeAnalysis } from "@/actions/resume-analysis";
import ResumeBreakdown from "../_components/resume-breakdown";
import { ScoreBadge } from "../_components/score-badge";
import { BuilderResumePreview } from "../_components/builder-resume-preview";
import PdfThumbnail from "@/components/pdf-thumbnail";
import BackButton from "@/components/back-button";
import AIProcessingState from "@/components/ai-processing-state";
import ReportDownloadButton from "@/components/report-download-button";
import PrintableResumeReport from "./_components/printable-resume-report";
import { getSafePdfUrl } from "@/lib/pdf-url";

export async function generateMetadata({ params }) {
  const { userId } = await auth();
  if (!userId) return { title: "Resume Analysis - SensAI" };
  const { id } = await params;
  const analysis = await getResumeAnalysis(id);
  return {
    title: analysis
      ? `${analysis.jobTitle} at ${analysis.companyName} - SensAI`
      : "Resume Analysis - SensAI",
  };
}

/* ─── Score bar (sidebar) ────────────────────────────────────────────────── */
function ScoreBar({ label, score }) {
  const numericScore = Number(score);
  const clampedScore = Number.isFinite(numericScore)
    ? Math.min(100, Math.max(0, numericScore))
    : 0;
  const barColor  = clampedScore >= 85 ? "#22c55e" : clampedScore >= 70 ? "#a3e635" : clampedScore >= 50 ? "#f59e0b" : "#ef4444";
  const textColor = clampedScore >= 85 ? "#4ade80" : clampedScore >= 70 ? "#a3e635" : clampedScore >= 50 ? "#fbbf24" : "#f87171";
  return (
    <div>
      <div className="flex items-center justify-between mb-1.5 text-xs">
        <span className="text-muted-foreground font-medium">{label}</span>
        <span className="font-bold tabular-nums" style={{ color: textColor }}>
          {clampedScore}<span className="text-muted-foreground font-normal">/100</span>
        </span>
      </div>
      <div className="h-1.5 bg-white/5 rounded-full overflow-hidden">
        <div
          className="h-full rounded-full transition-all duration-1000 ease-out"
          style={{ width: `${clampedScore}%`, background: barColor }}
        />
      </div>
    </div>
  );
}

/* ─── Half-circle speedometer gauge ──────────────────────────────────────── */
function OverallGauge({ score }) {
  const cx = 165, cy = 145, r = 100;
  const T = Math.PI * r;

  const zones = [
    { color: "#ef4444", from: 0,     to: 0.495 },
    { color: "#f97316", from: 0.495, to: 0.695 },
    { color: "#a3e635", from: 0.695, to: 0.845 },
    { color: "#22c55e", from: 0.845, to: 1.0   },
  ];

  const arc = `M ${cx - r} ${cy} A ${r} ${r} 0 0 1 ${cx + r} ${cy}`;
  const clampedScore = Math.min(100, Math.max(0, score ?? 0));
  const θ = ((180 - clampedScore * 1.8) * Math.PI) / 180;
  const nLen = 72;
  const nx = (cx + nLen * Math.cos(θ)).toFixed(1);
  const ny = (cy - nLen * Math.sin(θ)).toFixed(1);

  const labels = [
    { text: "Poor",      x: 75,  y: 58,  anchor: "end"    },
    { text: "Average",   x: 201, y: 25,  anchor: "middle" },
    { text: "Good",      x: 256, y: 62,  anchor: "start"  },
    { text: "Excellent", x: 276, y: 114, anchor: "start"  },
  ];

  return (
    <svg viewBox="0 0 330 165" className="mx-auto w-full max-w-[340px]">
      <path d={arc} fill="none" stroke="rgba(255,255,255,0.08)" strokeWidth="16" strokeLinecap="butt" />
      {zones.map((z, i) => {
        const start = z.from * T;
        const end = z.to === 1.0 ? T : z.to * T;
        const len = end - start;
        return (
          <path key={i} d={arc} fill="none" stroke={z.color} strokeWidth="16"
            strokeLinecap="butt"
            strokeDasharray={`${len.toFixed(2)} ${(T + 10).toFixed(2)}`}
            strokeDashoffset={`${(-start).toFixed(2)}`}
          />
        );
      })}
      {labels.map((l) => (
        <text key={l.text} x={l.x} y={l.y} fontSize="9.5" fontWeight="500" fill="#9ca3af" textAnchor={l.anchor}>
          {l.text}
        </text>
      ))}
      <line x1={cx} y1={cy} x2={nx} y2={ny} stroke="white" strokeWidth="2.5" strokeLinecap="round" />
      <circle cx={cx} cy={cy} r="5.5" fill="white" />
    </svg>
  );
}

/* ─── Category score card ────────────────────────────────────────────────── */
function CategoryCard({ name, score, className = "" }) {
  return (
    <Card className={`min-w-0 border-white/10 bg-white/[0.03] py-0 ${className}`}>
      <CardContent className="p-4 space-y-2">
        <p className="text-xs font-medium text-muted-foreground leading-snug break-words">{name}</p>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="text-xl font-bold tabular-nums text-white">
            {score}
            <span className="text-sm font-normal text-muted-foreground"> /100</span>
          </span>
          <ScoreBadge score={score} />
        </div>
      </CardContent>
    </Card>
  );
}

/* ─── Page ───────────────────────────────────────────────────────────────── */
export default async function AnalysisPage({ params }) {
  const { id } = await params;
  const { userId } = await auth();
  if (!userId) redirect("/sign-in");

  const analysis = await getResumeAnalysis(id);
  if (!analysis) notFound();

  const feedback = analysis.feedback;
  const safeResumeUrl = getSafePdfUrl(analysis.resumeUrl);

  // Build category list for Tabs breakdown
  const breakdownCategories = feedback
    ? [
        { key: "toneAndStyle", title: "Tone & Style", score: feedback.toneAndStyle.score, tips: feedback.toneAndStyle.tips },
        { key: "content",      title: "Content",      score: feedback.content.score,      tips: feedback.content.tips },
        { key: "structure",    title: "Structure",    score: feedback.structure.score,    tips: feedback.structure.tips },
        { key: "skills",       title: "Skills",       score: feedback.skills.score,       tips: feedback.skills.tips },
        { key: "ats",          title: "ATS",          score: feedback.ATS.score,          tips: feedback.ATS.tips },
      ]
    : [];

  const atsTips    = feedback?.ATS?.tips ?? [];
  const atsGood    = atsTips.filter((t) => t.type === "good");
  const atsImprove = atsTips.filter((t) => t.type === "improve");

  return (
    <>
      <div className="w-full min-w-0 space-y-0 -mt-4 print:hidden">
        {/* Header */}
        <div className="mb-6 flex flex-col gap-4">
          <BackButton href="/resume-analyzer" label="Back to Resume Analyzer" />
          <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
            <div className="min-w-0">
              <h1 className="text-2xl sm:text-3xl md:text-4xl font-bold text-white break-words">
                {analysis.jobTitle} at {analysis.companyName}
              </h1>
              <p suppressHydrationWarning className="text-muted-foreground mt-1 text-sm">
                Analyzed {new Date(analysis.createdAt).toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" })}
              </p>
            </div>
            {feedback && (
              <div className="flex shrink-0 flex-wrap items-center gap-2">
                {safeResumeUrl && (
                  <Button asChild variant="outline" size="sm" className="shrink-0 gap-1.5 rounded-lg border-white/15 lg:hidden">
                    <a href={safeResumeUrl} target="_blank" rel="noopener noreferrer">
                      <ExternalLink className="h-3.5 w-3.5" /> Open Full PDF
                    </a>
                  </Button>
                )}
                {!safeResumeUrl && analysis.resumeKey && (
                  <Button asChild variant="outline" size="sm" className="shrink-0 gap-1.5 rounded-lg border-white/15 lg:hidden">
                    <Link href={`/resume/builder/${encodeURIComponent(analysis.resumeKey)}`}>
                      <ExternalLink className="h-3.5 w-3.5" /> Edit Resume
                    </Link>
                  </Button>
                )}
                <ReportDownloadButton />
              </div>
            )}
          </div>
        </div>

      {/* ── ERROR ──────────────────────────────────────────────────────────── */}
      {analysis.status === "ERROR" && (
        <div className="rounded-2xl border border-white/10 p-12 text-center space-y-5">
          <div className="size-16 rounded-2xl bg-red-500/10 border border-red-500/20 flex items-center justify-center mx-auto">
            <AlertCircle className="h-8 w-8 text-red-400" />
          </div>
          <div>
            <h2 className="text-xl font-bold text-white">Analysis Failed</h2>
            <p className="text-muted-foreground mt-1 text-sm">
              Something went wrong. Please delete this and try again.
            </p>
          </div>
          <Button asChild>
            <Link href="/resume-analyzer/new"><Plus className="h-4 w-4" /> Try Again</Link>
          </Button>
        </div>
      )}

      {/* ── PROCESSING ─────────────────────────────────────────────────────── */}
      {(analysis.status === "PROCESSING" || analysis.status === "PENDING") && !feedback && (
        <div className="flex min-h-[360px] items-center justify-center px-4">
          <AIProcessingState
            title="Analyzing your resume"
            steps={[
              "Reading resume structure",
              "Checking ATS compatibility",
              "Evaluating tone, content & impact",
              "Scoring and writing feedback",
            ]}
            estimate="Usually takes 15–30 seconds. Refresh to see results."
            stepIntervalMs={4500}
          />
        </div>
      )}

      {/* ── DONE ───────────────────────────────────────────────────────────── */}
      {feedback && (
        <div className="flex max-lg:flex-col gap-6">

          {/* ── LEFT SIDEBAR ─────────────────────────────────────────────── */}
          <aside className="min-w-0 lg:w-[290px] xl:w-[320px] flex-shrink-0 space-y-4 order-last lg:order-first">
            {/* PDF preview or Builder resume card */}
            {safeResumeUrl ? (
              <div className="mx-auto w-full max-w-[320px] space-y-3 lg:max-w-none">
                {/* PDF Canvas preview */}
                <div className="rounded-xl overflow-hidden border border-white/10 bg-white/[0.02] min-h-[240px] relative">
                  <PdfThumbnail
                    url={safeResumeUrl}
                    className="w-full"
                  />
                </div>

                <Button asChild variant="outline" className="w-full rounded-lg border-white/10 gap-2">
                  <a href={safeResumeUrl} target="_blank" rel="noopener noreferrer">
                    <ExternalLink className="h-4 w-4" /> Open Full PDF
                  </a>
                </Button>
              </div>
            ) : (
              <div className="mx-auto w-full max-w-[320px] space-y-3 lg:max-w-none">
                <BuilderResumePreview
                  title={analysis.resumeTitle}
                  template={analysis.resumeTemplate}
                  variant="detail"
                />

                {analysis.resumeKey && (
                  <Button asChild variant="outline" className="w-full rounded-lg border-white/10 gap-2">
                    <Link href={`/resume/builder/${encodeURIComponent(analysis.resumeKey)}`}>
                      <ExternalLink className="h-4 w-4" /> Edit in Resume Builder
                    </Link>
                  </Button>
                )}
              </div>
            )}

            {/* Score breakdown */}
            <Card className="min-w-0 border-white/10 bg-white/[0.02] py-0">
              <CardContent className="p-4 space-y-3.5">
                <p className="text-xs font-semibold uppercase tracking-widest text-muted-foreground">
                  Score Breakdown
                </p>
                <ScoreBar label="Overall"   score={feedback.overallScore} />
                <ScoreBar label="ATS"       score={feedback.ATS.score} />
                <ScoreBar label="Tone"      score={feedback.toneAndStyle.score} />
                <ScoreBar label="Content"   score={feedback.content.score} />
                <ScoreBar label="Structure" score={feedback.structure.score} />
                <ScoreBar label="Skills"    score={feedback.skills.score} />
              </CardContent>
            </Card>
          </aside>

          {/* ── RIGHT MAIN ───────────────────────────────────────────────── */}
          <div className="flex-1 space-y-6 min-w-0 order-first lg:order-none">

            {/* Gauge + category grid */}
            <div className="grid grid-cols-1 lg:grid-cols-5 gap-4 items-stretch">

              {/* Gauge card */}
              <Card className="min-w-0 lg:col-span-2 h-full border-white/10 bg-white/[0.03] py-0">
                <CardContent className="p-4 sm:p-5 h-full flex flex-col items-center justify-center gap-1">
                  <p className="text-sm font-medium text-muted-foreground self-start">Overall Score</p>
                  <OverallGauge score={feedback.overallScore} />
                  <div className="flex items-end gap-2 -mt-1">
                    <span className="text-4xl sm:text-5xl font-bold tabular-nums text-white leading-none">{feedback.overallScore}</span>
                    <span className="text-base text-muted-foreground mb-1">/100</span>
                  </div>
                  <div className="mt-1 space-y-1 text-center">
                    <ScoreBadge score={feedback.overallScore} suffix=" Resume" />
                    <p className="text-xs text-muted-foreground break-words">
                      {analysis.jobTitle} at {analysis.companyName}
                    </p>
                    <p suppressHydrationWarning className="text-xs text-muted-foreground">
                      Analyzed {new Date(analysis.createdAt).toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" })}
                    </p>
                  </div>
                </CardContent>
              </Card>

              {/* Category grid */}
              <div className="min-w-0 lg:col-span-3 grid grid-cols-1 sm:grid-cols-2 gap-3 content-stretch">
                <CategoryCard name="ATS Compatibility" score={feedback.ATS.score} />
                <CategoryCard name="Tone & Style"      score={feedback.toneAndStyle.score} />
                <CategoryCard name="Content"           score={feedback.content.score} />
                <CategoryCard name="Structure"         score={feedback.structure.score} />
                <CategoryCard name="Skills"            score={feedback.skills.score} className="sm:col-span-2" />
              </div>
            </div>

            {/* ATS Quick Tips */}
            {atsTips.length > 0 && (
              <div className="min-w-0 space-y-3">
                <h2 className="text-lg font-bold text-white">ATS Quick Tips</h2>
                <div className={`grid gap-4 ${atsGood.length > 0 && atsImprove.length > 0 ? "sm:grid-cols-2" : "grid-cols-1"}`}>
                  {/* Good tips */}
                  {atsGood.length > 0 && (
                    <div className="min-w-0 space-y-2">
                      <h4 className="text-xs font-semibold uppercase tracking-wider text-green-400 flex items-center gap-1.5">
                        <CheckCircle2 className="h-3.5 w-3.5 shrink-0" /> What&apos;s Working
                      </h4>
                      <ul className="space-y-2">
                        {atsGood.map((tip, i) => (
                          <li key={i} className="flex items-start gap-2.5 text-sm">
                            <CheckCircle2 className="h-3.5 w-3.5 text-green-400 mt-0.5 shrink-0" />
                            <span className="min-w-0 break-words text-white/70 leading-relaxed">{tip.tip}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {/* Improve tips */}
                  {atsImprove.length > 0 && (
                    <div className="min-w-0 space-y-2">
                      <h4 className="text-xs font-semibold uppercase tracking-wider text-amber-400 flex items-center gap-1.5">
                        <AlertTriangle className="h-3.5 w-3.5 shrink-0" /> To Improve
                      </h4>
                      <ul className="space-y-2">
                        {atsImprove.map((tip, i) => (
                          <li key={i} className="flex items-start gap-2.5 text-sm">
                            <AlertTriangle className="h-3.5 w-3.5 text-amber-400 mt-0.5 shrink-0" />
                            <span className="min-w-0 break-words text-white/70 leading-relaxed">{tip.tip}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* Detailed Breakdown - Tabs */}
            <ResumeBreakdown categories={breakdownCategories} />

            {/* CTA */}
            <div className="pt-4 border-t border-white/5">
              <Button asChild variant="outline" className="w-full border-white/10 gap-2 rounded-lg h-11">
                <Link href="/resume-analyzer/new">
                  <Plus className="h-4 w-4" /> Analyze Another Resume
                </Link>
              </Button>
            </div>
          </div>
        </div>
      )}
      </div>

      {feedback && (
        <PrintableResumeReport
          analysis={analysis}
          feedback={feedback}
          isUploadedPdf={Boolean(safeResumeUrl)}
        />
      )}
    </>
  );
}
