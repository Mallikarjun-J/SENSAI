import dayjs from "dayjs";

function getScoreLabel(score) {
  if (score >= 80) return "Excellent";
  if (score >= 60) return "Good";
  if (score >= 40) return "Moderate";
  return "Weak";
}

/**
 * Clean light-mode A4 document rendered only when printing / saving as PDF.
 * Native browser print avoids html2canvas Tailwind v4 color parsing failures
 * and keeps all text crisp and selectable.
 */
export default function PrintableReport({
  interview,
  feedback,
  categories = [],
  strengths = [],
  improvements = [],
  questionReviews = [],
  transcript = [],
}) {
  const reviews = Array.isArray(questionReviews) ? questionReviews : [];
  const rawTurns = Array.isArray(transcript) ? transcript : [];
  const hasLinkedAnswers = reviews.some((item) => Boolean(item?.answer?.trim()));
  const preparedQuestions = Array.isArray(interview?.questions)
    ? interview.questions
    : [];
  const techStack = Array.isArray(interview?.techstack)
    ? interview.techstack.filter(Boolean)
    : [];

  return (
    <div className="hidden print:block [page:report] bg-white text-neutral-900 max-w-[800px] mx-auto text-[12px] leading-relaxed">
      {/* Repeating footer anchored at the bottom of every printed page */}
      <footer className="fixed bottom-0 left-0 right-0 flex items-center justify-between border-t border-neutral-200 bg-white pt-2.5 pb-1 [-webkit-print-color-adjust:exact] [print-color-adjust:exact]">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/logo-light.png"
          alt="SensAI"
          className="h-4 w-auto object-contain"
        />
        <span className="text-[10px] text-neutral-500 capitalize">
          {interview.role} Interview Feedback Report
        </span>
      </footer>

      {/* Table wrapper reserves bottom space on every page so content never overlaps the fixed footer */}
      <table className="w-full border-collapse">
        <tbody>
          <tr>
            <td className="p-0 align-top">
              <div className="space-y-6">
      {/* Header */}
      <header className="border-b border-neutral-300 pb-4 flex items-start justify-between gap-6">
        <div className="space-y-2">
          <div className="flex items-center gap-3">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/logo-light.png"
              alt="SensAI"
              className="h-6 w-auto object-contain"
            />
            <span className="h-4 w-px bg-neutral-300" aria-hidden="true" />
            <span className="text-[10px] font-semibold uppercase tracking-widest text-neutral-500">
              Interview Feedback Report
            </span>
          </div>
          <h1 className="text-2xl font-bold capitalize text-neutral-950">
            {interview.role} Interview
          </h1>
          <p className="text-xs text-neutral-600">
            {dayjs(feedback.createdAt).format("MMMM D, YYYY")}
            {interview.level ? ` · ${interview.level}` : ""}
            {interview.type ? ` · ${interview.type}` : ""}
          </p>
          {techStack.length > 0 && (
            <p className="text-[11px] text-neutral-500">
              Stack: {techStack.join(", ")}
            </p>
          )}
        </div>
        <div className="text-right shrink-0">
          <p className="text-[10px] uppercase tracking-wider text-neutral-500">
            Overall Score
          </p>
          <p className="text-3xl font-bold text-neutral-950 leading-tight">
            {feedback.totalScore}
            <span className="text-sm font-normal text-neutral-500">/100</span>
          </p>
          <p className="text-xs font-medium text-neutral-700">
            {getScoreLabel(feedback.totalScore)}
          </p>
        </div>
      </header>

      {/* Overall Assessment */}
      {feedback.finalAssessment && (
        <section className="space-y-1.5 break-inside-avoid">
          <h2 className="text-sm font-bold text-neutral-950 uppercase tracking-wide">
            Overall Performance
          </h2>
          <p className="text-neutral-800">{feedback.finalAssessment}</p>
        </section>
      )}

      {/* Category Scores Table */}
      {categories.length > 0 && (
        <section className="space-y-2 break-inside-avoid">
          <h2 className="text-sm font-bold text-neutral-950 uppercase tracking-wide">
            Category Scores
          </h2>
          <table className="w-full border-collapse border border-neutral-200 text-left">
            <thead>
              <tr className="bg-neutral-100 text-[11px] uppercase tracking-wide text-neutral-600">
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
              {categories.map((cat, idx) => (
                <tr key={idx} className="border-b border-neutral-200 last:border-b-0">
                  <td className="px-3 py-2 font-medium text-neutral-900">
                    {cat.name}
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
      )}

      {/* Strengths & Improvements */}
      {(strengths.length > 0 || improvements.length > 0) && (
        <section className="grid grid-cols-2 gap-6 break-inside-avoid">
          {strengths.length > 0 && (
            <div className="space-y-1.5">
              <h2 className="text-sm font-bold text-neutral-950 uppercase tracking-wide">
                Strengths
              </h2>
              <ul className="list-disc pl-4 space-y-1 text-neutral-800">
                {strengths.map((item, idx) => (
                  <li key={idx}>{item}</li>
                ))}
              </ul>
            </div>
          )}
          {improvements.length > 0 && (
            <div className="space-y-1.5">
              <h2 className="text-sm font-bold text-neutral-950 uppercase tracking-wide">
                Areas to Improve
              </h2>
              <ul className="list-disc pl-4 space-y-1 text-neutral-800">
                {improvements.map((item, idx) => (
                  <li key={idx}>{item}</li>
                ))}
              </ul>
            </div>
          )}
        </section>
      )}

      {/* Q&A Transcript & Attached Improvements */}
      <section className="space-y-3 border-t border-neutral-300 pt-4">
        <h2 className="text-sm font-bold text-neutral-950 uppercase tracking-wide">
          Interview Transcript &amp; Question Feedback
        </h2>

        {reviews.length > 0 ? (
          <div className="space-y-4">
            {reviews.map((item, idx) => (
              <div
                key={idx}
                className="border border-neutral-200 rounded-md p-3.5 space-y-2 break-inside-avoid"
              >
                <div>
                  <p className="text-[10px] font-semibold uppercase tracking-wide text-neutral-500">
                    {item.label || `Q${idx + 1}`} · Question
                  </p>
                  <p className="font-semibold text-neutral-950">{item.question}</p>
                </div>

                <div className="border-l-2 border-neutral-300 pl-3">
                  <p className="text-[10px] font-semibold uppercase tracking-wide text-neutral-500">
                    Your Answer
                  </p>
                  <p className="text-neutral-800 whitespace-pre-line">
                    {item.answer || "No answer recorded."}
                  </p>
                </div>

                {item.improvement && (
                  <div className="bg-neutral-100 rounded px-3 py-2 [-webkit-print-color-adjust:exact] [print-color-adjust:exact]">
                    <p className="text-[10px] font-semibold uppercase tracking-wide text-neutral-600">
                      Improvement
                    </p>
                    <p className="text-neutral-900">{item.improvement}</p>
                  </div>
                )}
              </div>
            ))}

            {/* Safety net: include verbatim turns if no answers were linked above */}
            {!hasLinkedAnswers && rawTurns.length > 0 && (
              <div className="pt-3 border-t border-neutral-200 space-y-2">
                <p className="text-[11px] font-semibold uppercase tracking-wide text-neutral-600">
                  Recorded Call Transcript
                </p>
                {rawTurns.map((turn, idx) => (
                  <div key={idx} className="border-b border-neutral-100 pb-2 break-inside-avoid">
                    <p className="text-[10px] font-semibold uppercase tracking-wide text-neutral-500">
                      {turn.role === "user" ? "Your Answer" : "Interviewer"}
                    </p>
                    <p className="text-neutral-800 whitespace-pre-line">{turn.content}</p>
                  </div>
                ))}
              </div>
            )}
          </div>
        ) : rawTurns.length > 0 ? (
          <div className="space-y-2">
            {rawTurns.map((turn, idx) => (
              <div key={idx} className="border-b border-neutral-200 pb-2 break-inside-avoid">
                <p className="text-[10px] font-semibold uppercase tracking-wide text-neutral-500">
                  {turn.role === "user" ? "Your Answer" : "Interviewer"}
                </p>
                <p className="text-neutral-800 whitespace-pre-line">{turn.content}</p>
              </div>
            ))}
          </div>
        ) : (
          <div className="space-y-2">
            <p className="text-neutral-600 italic">
              Answer transcript was not saved for this session.
            </p>
            {preparedQuestions.length > 0 && (
              <ol className="list-decimal pl-5 space-y-1 text-neutral-800">
                {preparedQuestions.map((q, idx) => (
                  <li key={idx}>{q}</li>
                ))}
              </ol>
            )}
          </div>
        )}
      </section>

      {/* Detailed Category Notes */}
      {categories.length > 0 && (
        <section className="space-y-3 border-t border-neutral-300 pt-4">
          <h2 className="text-sm font-bold text-neutral-950 uppercase tracking-wide">
            Category Notes
          </h2>
          <div className="space-y-3">
            {categories.map((cat, idx) => (
              <div key={idx} className="break-inside-avoid space-y-1">
                <p className="font-semibold text-neutral-950">
                  {cat.name} ({cat.score}/100)
                </p>
                {cat.comment && <p className="text-neutral-800">{cat.comment}</p>}
              </div>
            ))}
          </div>
        </section>
      )}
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
