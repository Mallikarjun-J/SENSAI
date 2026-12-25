"use client";

import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { CheckCircle2, AlertTriangle } from "lucide-react";
import { ScoreBadge } from "./score-badge";

export default function ResumeBreakdown({ categories }) {
  if (!categories?.length) return null;

  return (
    <div className="space-y-3">
      <h2 className="text-lg font-bold text-white">Detailed Breakdown</h2>
      <Tabs defaultValue={categories[0].key}>
        <TabsList className="flex h-auto w-full justify-start gap-1 overflow-x-auto whitespace-nowrap rounded-md border border-white/10 bg-white/[0.03] p-1 sm:grid sm:grid-cols-5">
          {categories.map((cat) => (
            <TabsTrigger
              key={cat.key}
              value={cat.key}
              className={[
                "h-auto shrink-0 rounded-md border border-transparent px-3 py-2 text-xs sm:px-3 sm:text-sm",
                "text-muted-foreground dark:text-muted-foreground font-semibold bg-transparent shadow-none",
                "data-[state=active]:bg-white dark:data-[state=active]:bg-white",
                "data-[state=active]:text-black dark:data-[state=active]:text-black",
                "data-[state=active]:border-transparent dark:data-[state=active]:border-transparent",
                "data-[state=active]:shadow-sm",
                "data-[state=inactive]:hover:text-white data-[state=inactive]:hover:bg-white/5 transition-all cursor-pointer",
              ].join(" ")}
            >
              {cat.title}
            </TabsTrigger>
          ))}
        </TabsList>

        {categories.map((cat) => {
          const goodTips    = cat.tips.filter((t) => t.type === "good");
          const improveTips = cat.tips.filter((t) => t.type === "improve");

          return (
            <TabsContent key={cat.key} value={cat.key} className="mt-4 space-y-5">
              {/* Score header */}
              <div className="flex items-center gap-3">
                <span className="text-2xl font-bold text-white">
                  {cat.score}
                  <span className="text-sm font-normal text-muted-foreground">/100</span>
                </span>
                <ScoreBadge score={cat.score} />
              </div>

              <div className={`grid gap-5 ${goodTips.length > 0 && improveTips.length > 0 ? "sm:grid-cols-2" : "grid-cols-1"}`}>
                {/* What's Working */}
                {goodTips.length > 0 && (
                  <div className="space-y-3">
                    <h4 className="text-sm font-bold text-green-400 flex items-center gap-2">
                      <CheckCircle2 className="h-4 w-4" />
                      What&apos;s Working
                    </h4>
                    <ul className="space-y-3">
                      {goodTips.map((tip, i) => (
                        <li key={i} className="flex items-start gap-2.5">
                          <CheckCircle2 className="h-3.5 w-3.5 text-green-400 mt-0.5 shrink-0" />
                          <div>
                            <p className="text-sm text-white/75 leading-relaxed">{tip.tip}</p>
                            {tip.explanation && (
                              <p className="text-xs text-muted-foreground mt-0.5 leading-relaxed">
                                {tip.explanation}
                              </p>
                            )}
                          </div>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                {/* To Improve */}
                {improveTips.length > 0 && (
                  <div className="space-y-3">
                    <h4 className="text-sm font-bold text-amber-400 flex items-center gap-2">
                      <AlertTriangle className="h-4 w-4" />
                      To Improve
                    </h4>
                    <ul className="space-y-3">
                      {improveTips.map((tip, i) => (
                        <li key={i} className="flex items-start gap-2.5">
                          <AlertTriangle className="h-3.5 w-3.5 text-amber-400 mt-0.5 shrink-0" />
                          <div>
                            <p className="text-sm text-white/75 leading-relaxed">{tip.tip}</p>
                            {tip.explanation && (
                              <p className="text-xs text-muted-foreground mt-0.5 leading-relaxed">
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
            </TabsContent>
          );
        })}
      </Tabs>
    </div>
  );
}
