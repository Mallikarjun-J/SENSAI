import { FileText } from "lucide-react";

/**
 * Monochrome miniature preview card rendered for Resume Builder sources
 * (shared between /resume-analyzer cards and /resume-analyzer/[id] sidebar).
 */
export function BuilderResumePreview({
  title,
  template,
  variant = "card",
}) {
  const isDetail = variant === "detail";

  return (
    <div
      className={`overflow-hidden border border-zinc-200/80 aspect-[3/4] relative bg-white text-zinc-900 shadow-sm select-none flex flex-col justify-between ${
        isDetail ? "rounded-xl p-4" : "flex-1 rounded-lg mb-4 p-3.5"
      }`}
    >
      <div>
        <div className="flex items-center justify-between gap-1.5 pb-2 border-b border-zinc-200/90">
          <div className="flex items-center gap-1.5 min-w-0">
            <FileText className="w-3.5 h-3.5 text-zinc-700 shrink-0" />
            <span
              className={`${
                isDetail ? "text-xs" : "text-[11px]"
              } font-bold text-zinc-900 truncate tracking-tight`}
            >
              {title || "SensAI Resume"}
            </span>
          </div>
          <span className="shrink-0 text-[9px] font-semibold px-1.5 py-0.5 rounded bg-zinc-100 text-zinc-700 border border-zinc-300">
            Builder
          </span>
        </div>

        <div className={isDetail ? "mt-3 space-y-2.5" : "mt-2.5 space-y-2"}>
          <div className="text-center pb-1 border-b border-zinc-100">
            <div
              className={`h-2 bg-zinc-800 rounded-sm mx-auto mb-1 ${
                isDetail ? "w-28" : "w-24"
              }`}
            />
            <div className="h-1 bg-zinc-400 rounded-sm w-16 mx-auto" />
          </div>

          <div>
            <span className="text-[8px] font-bold tracking-widest text-zinc-700 block uppercase mb-0.5">
              Summary
            </span>
            <div className="space-y-0.5">
              <div className="h-1 bg-zinc-300 rounded-sm w-full" />
              <div className="h-1 bg-zinc-300 rounded-sm w-4/5" />
            </div>
          </div>

          <div>
            <span className="text-[8px] font-bold tracking-widest text-zinc-700 block uppercase mb-0.5">
              Experience
            </span>
            <div className="space-y-0.5">
              <div className="flex justify-between items-center">
                <div
                  className={`h-1 bg-zinc-600 rounded-sm ${
                    isDetail ? "w-20" : "w-16"
                  }`}
                />
                <div
                  className={`h-1 bg-zinc-300 rounded-sm ${
                    isDetail ? "w-8" : "w-6"
                  }`}
                />
              </div>
              <div className="h-1 bg-zinc-300 rounded-sm w-full" />
              <div className="h-1 bg-zinc-300 rounded-sm w-5/6" />
            </div>
          </div>

          <div>
            <span className="text-[8px] font-bold tracking-widest text-zinc-700 block uppercase mb-0.5">
              Skills
            </span>
            <div className="flex flex-wrap gap-1 mt-0.5">
              <div className={`h-1.5 bg-zinc-200 rounded-sm ${isDetail ? "w-8" : "w-7"}`} />
              <div className={`h-1.5 bg-zinc-200 rounded-sm ${isDetail ? "w-10" : "w-9"}`} />
              <div className={`h-1.5 bg-zinc-200 rounded-sm ${isDetail ? "w-7" : "w-6"}`} />
              <div className={`h-1.5 bg-zinc-200 rounded-sm ${isDetail ? "w-9" : "w-8"}`} />
            </div>
          </div>
        </div>
      </div>

      <div
        className={`pt-2 border-t border-zinc-200/80 flex items-center justify-between ${
          isDetail ? "text-[9px]" : "text-[8px]"
        } text-zinc-500 font-medium`}
      >
        <span className="truncate">SensAI Resume</span>
        <span className="capitalize shrink-0">{template || "Classic"}</span>
      </div>
    </div>
  );
}
