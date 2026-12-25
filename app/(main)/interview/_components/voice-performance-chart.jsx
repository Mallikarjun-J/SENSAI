"use client";

import {
  LineChart, Line, XAxis, YAxis,
  CartesianGrid, Tooltip, ResponsiveContainer,
} from "recharts";
import {
  Card, CardContent, CardDescription, CardHeader, CardTitle,
} from "@/components/ui/card";
import { useMemo } from "react";
import { format } from "date-fns";

export default function VoicePerformanceChart({ feedbacks = [] }) {
  const chartData = useMemo(
    () =>
      [...feedbacks]
        .filter((f) => f?.createdAt && Number.isFinite(Number(f.totalScore)))
        .sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt))
        .map((f) => ({
          date: format(new Date(f.createdAt), "MMM dd"),
          score: Number(f.totalScore),
        })),
    [feedbacks]
  );

  return (
    <Card className="min-w-0 border border-white/50">
      <CardHeader>
        <CardTitle className="text-base font-bold">
          Performance Trend
        </CardTitle>
        <CardDescription>Your voice interview scores over time</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="h-[300px]">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="date" />
              <YAxis domain={[0, 100]} />
              <Tooltip
                content={({ active, payload }) => {
                  if (active && payload?.length) {
                    return (
                      <div className="bg-black border border-white/10 rounded-lg p-2 shadow-md">
                        <p className="text-sm font-medium">Score: {payload[0].value}/100</p>
                        <p className="text-xs text-muted-foreground">{payload[0].payload.date}</p>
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
                connectNulls
                dot={{ fill: "#a78bfa", r: 4 }}
                activeDot={{ r: 6 }}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </CardContent>
    </Card>
  );
}
