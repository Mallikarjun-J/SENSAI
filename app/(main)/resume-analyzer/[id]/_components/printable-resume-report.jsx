import dayjs from "dayjs";

function getScoreLabel(score) {
  const n = Number(score);
  if (n >= 85) return "Excellent";
  if (n >= 70) return "Good";
  if (n >= 50) return "Average";
  return "Poor";
}

function safeScore(value) {
  const n = Number(value);
  return Number.isFinite(n) ? Math.max(0, Math.min(100, Math.round(n))) : 0;
}

function safeTips(list) {
  return Array.isArray(list)
    ? list.filter((t) => t && typeof t.tip === "string" && t.tip.trim().length > 0)
    : [];
}

/**
 * Clean light-mode A4 document rendered only when printing / saving as PDF.
 * Native browser print avoids html2canvas Tailwind v4 color parsing failures
 * and keeps all text crisp and selectable.
 */
export default function PrintableResumeReport({
  analysis,
  feedback,
  isUploadedPdf = false,
}) {
  if (!analysis || !feedback) return null;

  const overallScore = safeScore(feedback.overallScore);
  const categories = [
    {
      key: "ats",
      title: "ATS Compatibility",
      score: safeScore(feedback?.ATS?.score),
      tips: safeTips(feedback?.ATS?.tips),
    },
    {
      key: "toneAndStyle",
      title: "Tone & Style",
      score: safeScore(feedback?.toneAndStyle?.score),
      tips: safeTips(feedback?.toneAndStyle?.tips),
    },
    {
      key: "content",
      title: "Content",
      score: safeScore(feedback?.content?.score),
      tips: safeTips(feedback?.content?.tips),
    },
    {
      key: "structure",
      title: "Structure",
      score: safeScore(feedback?.structure?.score),
      tips: safeTips(feedback?.structure?.tips),
    },
    {
      key: "skills",
      title: "Skills",
      score: safeScore(feedback?.skills?.score),
      tips: safeTips(feedback?.skills?.tips),
    },
  ];

  const atsTips = categories[0].tips;
  const atsGood = atsTips.filter((t) => t.type === "good");
  const atsImprove = atsTips.filter((t) => t.type === "improve");

  const resumeTitle =
    typeof analysis.resumeTitle === "string" ? analysis.resumeTitle.trim() : "";
  const resumeTemplate =
    typeof analysis.resumeTemplate === "string" ? analysis.resumeTemplate.trim() : "";

  const sourceLabel = isUploadedPdf
    ? "Uploaded PDF"
    : `Resume Builder${resumeTitle ? ` · ${resumeTitle}` : ""}${
        resumeTemplate ? ` (${resumeTemplate})` : ""
      }`;

  const reportTitle = `${analysis.jobTitle} at ${analysis.companyName}`;

  return (
    <div className="hidden print:block [page:report] bg-white text-neutral-900 max-w-[800px] mx-auto text-[12px] leading-relaxed">
      {/* Repeating footer anchored at the bottom of every printed page */}
      <footer className="fixed bottom-0 left-0 right-0 flex items-center justify-between gap-4 border-t border-neutral-200 bg-white pt-2.5 pb-1 [-webkit-print-color-adjust:exact] [print-color-adjust:exact]">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/logo-light.png"
          alt="SensAI"
          className="h-4 w-auto object-contain shrink-0"
        />
        <span className="text-[10px] text-neutral-500 truncate">
          {reportTitle} · Resume Analysis Report
        </span>
      </footer>

      {/* Table wrapper reserves bottom space on every page so content never overlaps the fixed footer */}
      <table className="w-full border-collapse">
        <tbody>
          <tr>
            <td className="p-0 align-top">
              <div className="space-y-6">
                {/* Header */}
                <header className="border-b border-neutral-300 pb-4 flex items-start justify-between gap-6 break-inside-avoid">
                  <div className="space-y-2 min-w-0">
                    <div className="flex items-center gap-3">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src="/logo-light.png"
                        alt="SensAI"
                        className="h-6 w-auto object-contain"
                      />
                      <span className="h-4 w-px bg-neutral-300" aria-hidden="true" />
                      <span className="text-[10px] font-semibold uppercase tracking-widest text-neutral-500">
                        Resume Analysis Report
                      </span>
                    </div>
                    <h1 className="text-2xl font-bold text-neutral-950 break-words">
                      {reportTitle}
                    </h1>
                    <p className="text-xs text-neutral-600">
                      Analyzed {dayjs(analysis.createdAt).format("MMMM D, YYYY")}
                    </p>
                    <p className="text-[11px] text-neutral-500">
                      Source: {sourceLabel}
                    </p>
                  </div>
                  <div className="text-right shrink-0">
                    <p className="text-[10px] uppercase tracking-wider text-neutral-500">
                      Overall Score
                    </p>
                    <p className="text-3xl font-bold text-neutral-950 leading-tight tabular-nums">
                      {overallScore}
                      <span className="text-sm font-normal text-neutral-500">/100</span>
                    </p>
                    <p className="text-xs font-medium text-neutral-700">
                      {getScoreLabel(overallScore)}
                    </p>
                  </div>
                </header>

                {/* Score Summary Table */}
                <section className="space-y-2 break-inside-avoid">
                  <h2 className="text-sm font-bold text-neutral-950 uppercase tracking-wide">
                    Category Scores
                  </h2>
                  <table className="w-full border-collapse border border-neutral-200 text-left">
                    <thead>
                      <tr className="bg-neutral-100 text-[11px] uppercase tracking-wide text-neutral-600 [-webkit-print-color-adjust:exact] [print-color-adjust:exact]">
                        <th className="border-b border-neutral-200 px-3 py-2 font-semibold">
                          Category
                        </th>
                        <th className="border-b border-neutral-200 px-3 py-2 font-semibold w-24">
                          Score
                        </th>
                        <th className="border-b border-neutral-200 px-3 py-2 font-semibold w-24">
                          Rating
                        </th>
                      </tr>
                    </thead>
                    <tbody>
                      {categories.map((cat) => (
                        <tr
                          key={cat.key}
                          className="border-b border-neutral-200 last:border-b-0"
                        >
                          <td className="px-3 py-2 font-medium text-neutral-900">
                            {cat.title}
                          </td>
                          <td className="px-3 py-2 tabular-nums text-neutral-800">
                            {cat.score}/100
                          </td>
                          <td className="px-3 py-2 text-neutral-700">
                            {getScoreLabel(cat.score)}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </section>

                {/* ATS Quick Tips */}
                {(atsGood.length > 0 || atsImprove.length > 0) && (
                  <section className="space-y-2.5 border-t border-neutral-300 pt-4">
                    <h2 className="text-sm font-bold text-neutral-950 uppercase tracking-wide">
                      ATS Quick Tips
                    </h2>
                    <div
                      className={`grid gap-6 ${
                        atsGood.length > 0 && atsImprove.length > 0
                          ? "grid-cols-2"
                          : "grid-cols-1"
                      }`}
                    >
                      {atsGood.length > 0 && (
                        <div className="space-y-1.5">
                          <h3 className="text-[11px] font-semibold uppercase tracking-wide text-neutral-700 flex items-center gap-1.5">
                            <span
                              className="inline-block h-2 w-2 rounded-full bg-[#16a34a] shrink-0 [-webkit-print-color-adjust:exact] [print-color-adjust:exact]"
                              aria-hidden="true"
                            />
                            What&apos;s Working
                          </h3>
                          <ul className="space-y-1.5 text-neutral-800">
                            {atsGood.map((tip, idx) => (
                              <li key={idx} className="flex items-start gap-2 break-inside-avoid">
                                <span
                                  className="mt-1.5 inline-block h-1.5 w-1.5 rounded-full bg-[#16a34a] shrink-0 [-webkit-print-color-adjust:exact] [print-color-adjust:exact]"
                                  aria-hidden="true"
                                />
                                <span>{tip.tip}</span>
                              </li>
                            ))}
                          </ul>
                        </div>
                      )}
                      {atsImprove.length > 0 && (
                        <div className="space-y-1.5">
                          <h3 className="text-[11px] font-semibold uppercase tracking-wide text-neutral-700 flex items-center gap-1.5">
                            <span
                              className="inline-block h-2 w-2 rounded-full bg-[#d97706] shrink-0 [-webkit-print-color-adjust:exact] [print-color-adjust:exact]"
                              aria-hidden="true"
                            />
                            To Improve
                          </h3>
                          <ul className="space-y-1.5 text-neutral-800">
                            {atsImprove.map((tip, idx) => (
                              <li key={idx} className="flex items-start gap-2 break-inside-avoid">
                                <span
                                  className="mt-1.5 inline-block h-1.5 w-1.5 rounded-full bg-[#d97706] shrink-0 [-webkit-print-color-adjust:exact] [print-color-adjust:exact]"
                                  aria-hidden="true"
                                />
                                <span>{tip.tip}</span>
                              </li>
                            ))}
                          </ul>
                        </div>
                      )}
                    </div>
                  </section>
                )}

                {/* Full Detailed Breakdown — all 5 categories expanded */}
                <section className="space-y-5 border-t border-neutral-300 pt-4">
                  <h2 className="text-sm font-bold text-neutral-950 uppercase tracking-wide">
                    Detailed Breakdown
                  </h2>

                  {categories.map((cat) => {
                    const goodTips = cat.tips.filter((t) => t.type === "good");
                    const improveTips = cat.tips.filter((t) => t.type === "improve");

                    return (
                      <div key={cat.key} className="space-y-2.5 border-b border-neutral-200 pb-4 last:border-b-0 last:pb-0">
                        <div className="flex items-baseline justify-between gap-4 break-after-avoid">
                          <h3 className="text-[13px] font-bold text-neutral-950">
                            {cat.title}
                          </h3>
                          <span className="text-xs font-semibold tabular-nums text-neutral-700 shrink-0">
                            {cat.score}/100 · {getScoreLabel(cat.score)}
                          </span>
                        </div>

                        {goodTips.length === 0 && improveTips.length === 0 ? (
                          <p className="text-neutral-500 italic">
                            No detailed tips recorded for this category.
                          </p>
                        ) : (
                          <div className="space-y-3">
                            {goodTips.length > 0 && (
                              <div className="space-y-1.5">
                                <p className="text-[10px] font-semibold uppercase tracking-wide text-neutral-600">
                                  What&apos;s Working
                                </p>
                                <ul className="space-y-2">
                                  {goodTips.map((tip, idx) => (
                                    <li
                                      key={idx}
                                      className="flex items-start gap-2 break-inside-avoid"
                                    >
                                      <span
                                        className="mt-1.5 inline-block h-1.5 w-1.5 rounded-full bg-[#16a34a] shrink-0 [-webkit-print-color-adjust:exact] [print-color-adjust:exact]"
                                        aria-hidden="true"
                                      />
                                      <div className="min-w-0">
                                        <p className="font-medium text-neutral-900">
                                          {tip.tip}
                                        </p>
                                        {tip.explanation && (
                                          <p className="text-[11px] text-neutral-600 mt-0.5">
                                            {tip.explanation}
                                          </p>
                                        )}
                                      </div>
                                    </li>
                                  ))}
                                </ul>
                              </div>
                            )}

                            {improveTips.length > 0 && (
                              <div className="space-y-1.5">
                                <p className="text-[10px] font-semibold uppercase tracking-wide text-neutral-600">
                                  To Improve
                                </p>
                                <ul className="space-y-2">
                                  {improveTips.map((tip, idx) => (
                                    <li
                                      key={idx}
                                      className="flex items-start gap-2 break-inside-avoid"
                                    >
                                      <span
                                        className="mt-1.5 inline-block h-1.5 w-1.5 rounded-full bg-[#d97706] shrink-0 [-webkit-print-color-adjust:exact] [print-color-adjust:exact]"
                                        aria-hidden="true"
                                      />
                                      <div className="min-w-0">
                                        <p className="font-medium text-neutral-900">
                                          {tip.tip}
                                        </p>
                                        {tip.explanation && (
                                          <p className="text-[11px] text-neutral-600 mt-0.5">
                                            {tip.explanation}
                                          </p>
                                        )}
                                      </div>
                                    </li>
                                  ))}
                                </ul>
                              </div>
                            )}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </section>
              </div>
            </td>
          </tr>
        </tbody>
        <tfoot>
          <tr>
            <td className="p-0">
              <div className="h-12" aria-hidden="true" />
            </td>
          </tr>
        </tfoot>
      </table>
    </div>
  );
}
