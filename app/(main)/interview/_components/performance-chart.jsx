"use client";

import { useMemo, useState } from "react";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import {
  differenceInCalendarDays,
  format,
  startOfDay,
  startOfMonth,
  startOfWeek,
  subDays,
} from "date-fns";

const RANGES = [
  { id: "last15", label: "Last 15" },
  { id: "30d", label: "30D" },
  { id: "all", label: "All" },
];

function bucketAssessments(items, mode) {
  const buckets = new Map();

  for (const item of items) {
    const bucketDate =
      mode === "month"
        ? startOfMonth(item.ts)
        : mode === "week"
        ? startOfWeek(item.ts, { weekStartsOn: 1 })
        : startOfDay(item.ts);
    const key = bucketDate.getTime();
    const existing = buckets.get(key);
    if (existing) {
      existing.sum += item.score;
      existing.count += 1;
    } else {
      buckets.set(key, { ts: bucketDate, sum: item.score, count: 1 });
    }
  }

  return Array.from(buckets.values())
    .sort((a, b) => a.ts - b.ts)
    .map(({ ts, sum, count }) => ({
      date: format(ts, mode === "month" ? "MMM yy" : "MMM dd"),
      detail:
        mode === "month"
          ? format(ts, "MMMM yyyy")
          : mode === "week"
          ? `Week of ${format(ts, "MMM dd, yyyy")}`
          : format(ts, "MMM dd, yyyy"),
      score: Number((sum / count).toFixed(1)),
      count,
    }));
}

export default function PerformanceChart({
  assessments,
  scoreKey = "quizScore",
  unit = "%",
  emptyDescription = "Your quiz scores over time",
  singularLabel = "quiz",
  pluralLabel = "quizzes",
  connectNulls = false,
}) {
  const [range, setRange] = useState("last15");

  const { chartData, description } = useMemo(() => {
    const items = (assessments ?? [])
      .filter((a) => a?.createdAt && Number.isFinite(Number(a?.[scoreKey])))
      .map((a) => ({ ts: new Date(a.createdAt), score: Number(a[scoreKey]) }))
      .sort((a, b) => a.ts - b.ts);

    if (items.length === 0) {
      return { chartData: [], description: emptyDescription };
    }

    if (range === "last15") {
      const recent = items.slice(-15);
      return {
        chartData: recent.map(({ ts, score }) => ({
          date: format(ts, "MMM dd"),
          detail: format(ts, "MMM dd, h:mm a"),
          score: Number(score.toFixed(1)),
          count: 1,
        })),
        description: `Showing your last ${recent.length} ${
          recent.length === 1 ? singularLabel : pluralLabel
        }`,
      };
    }

    if (range === "30d") {
      const cutoff = subDays(items[items.length - 1].ts, 30);
      const windowed = items.filter((item) => item.ts >= cutoff);
      return {
        chartData: bucketAssessments(windowed, "day"),
        description: "Daily averages across your most recent 30-day span",
      };
    }

    const spanDays = differenceInCalendarDays(
      items[items.length - 1].ts,
      items[0].ts
    );
    const mode = spanDays > 365 ? "month" : spanDays > 45 ? "week" : "day";
    const modeLabel =
      mode === "month" ? "Monthly" : mode === "week" ? "Weekly" : "Daily";

    return {
      chartData: bucketAssessments(items, mode),
      description: `${modeLabel} averages across all ${items.length} ${
        items.length === 1 ? singularLabel : pluralLabel
      }`,
    };
  }, [assessments, range, scoreKey, emptyDescription, singularLabel, pluralLabel]);

  return (
    <Card className="min-w-0 border border-white/50">
      <CardHeader className="gap-3">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="space-y-1">
            <CardTitle className="text-base font-bold">
              Performance Trend
            </CardTitle>
            <CardDescription>{description}</CardDescription>
          </div>
          <div className="flex w-fit items-center gap-1 rounded-md border border-white/10 bg-white/[0.03] p-1">
            {RANGES.map(({ id, label }) => (
              <Button
                key={id}
                type="button"
                size="sm"
                variant={range === id ? "default" : "ghost"}
                onClick={() => setRange(id)}
                className="h-7 cursor-pointer px-2.5 text-xs"
              >
                {label}
              </Button>
            ))}
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <div className="h-[300px]">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={chartData} margin={{ top: 10, right: 12, bottom: 4, left: 0 }}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="rgba(255,255,255,0.08)" />
              <XAxis dataKey="date" minTickGap={28} />
              <YAxis domain={[0, 100]} />
              <Tooltip
                content={({ active, payload }) => {
                  if (active && payload?.length) {
                    const point = payload[0].payload;
                    return (
                      <div className="rounded-lg border border-white/15 bg-black/95 p-2.5 shadow-xl">
                        <p className="text-sm font-medium text-white">
                          {point.count > 1 ? "Avg Score" : "Score"}:{" "}
                          {point.score}
                          {unit}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          {point.detail}
                          {point.count > 1 ? ` · ${point.count} ${pluralLabel}` : ""}
                        </p>
                      </div>
                    );
                  }
                  return null;
                }}
              />
              <Line
                type="monotone"
                dataKey="score"
                stroke="#a78bfa"
                strokeWidth={2}
                connectNulls={connectNulls}
                dot={chartData.length <= 25 ? { fill: "#a78bfa", stroke: "#0a0a0a", strokeWidth: 1.5, r: 4 } : false}
                activeDot={{ fill: "#a78bfa", stroke: "#0a0a0a", strokeWidth: 2, r: 6 }}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </CardContent>
    </Card>
  );
}