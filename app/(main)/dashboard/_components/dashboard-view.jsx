"use client";

import React, { useState } from "react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import {
  BriefcaseIcon,
  LineChart,
  TrendingUp,
  TrendingDown,
  Brain,
} from "lucide-react";
import { format, formatDistanceToNow } from "date-fns";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import  {Badge}  from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { EditProfileModal } from "./edit-profile-modal";
import { industries } from "@/data/industries";

// Parse stored slug e.g. "tech-software-development" → { industry: "Technology", sub: "Software Development" }
function parseIndustry(slug) {
  if (!slug) return { industry: "", sub: "" };
  for (const ind of industries) {
    for (const sub of ind.subIndustries) {
      const subSlug = sub.toLowerCase().replace(/ /g, "-");
      if (slug === `${ind.id}-${subSlug}`) {
        return { industry: ind.name, sub };
      }
    }
  }
  // Fallback: capitalise each word after splitting on "-"
  const parts = slug.split("-");
  return {
    industry: parts[0] ? parts[0].charAt(0).toUpperCase() + parts[0].slice(1) : slug,
    sub: parts.slice(1).map((p) => p.charAt(0).toUpperCase() + p.slice(1)).join(" "),
  };
}

function WrappedXAxisTick({ x, y, payload }) {
  const words = String(payload?.value ?? "").trim().split(/\s+/).filter(Boolean);
  const lines = [];
  let current = "";

  for (const word of words) {
    if (current && current.length + 1 + word.length > 15) {
      lines.push(current);
      current = word;
    } else {
      current = current ? `${current} ${word}` : word;
    }
  }
  if (current) lines.push(current);

  return (
    <g transform={`translate(${x},${y})`}>
      <text
        x={0}
        y={14}
        textAnchor="middle"
        fill="#E4E4E7"
        className="text-[10px] sm:text-xs font-semibold"
      >
        {lines.map((line, i) => (
          <tspan key={i} x={0} dy={i === 0 ? 0 : 15}>
            {line}
          </tspan>
        ))}
      </text>
    </g>
  );
}

const DashboardView = ({ insights, userProfile }) => {
  const [editOpen, setEditOpen] = useState(false);
  const { industry: industryName, sub: specialization } = parseIndustry(userProfile?.industry);
  // Transform salary data for the chart
  const salaryData = insights.salaryRanges.map((range) => ({
    name: range.role,
    min: range.min / 1000,
    max: range.max / 1000,
    median: range.median / 1000,
  }));

  const getDemandLevelColor = (level) => {
    switch (level.toLowerCase()) {
      case "high":
        return "bg-green-500";
      case "medium":
        return "bg-yellow-500";
      case "low":
        return "bg-red-500";
      default:
        return "bg-gray-500";
    }
  };

  const getMarketOutlookInfo = (outlook) => {
    switch (outlook.toLowerCase()) {
      case "positive":
        return { icon: TrendingUp, color: "text-green-500" };
      case "neutral":
        return { icon: LineChart, color: "text-yellow-500" };
      case "negative":
        return { icon: TrendingDown, color: "text-red-500" };
      default:
        return { icon: LineChart, color: "text-gray-500" };
    }
  };

  const OutlookIcon = getMarketOutlookInfo(insights.marketOutlook).icon;
  const outlookColor = getMarketOutlookInfo(insights.marketOutlook).color;

  // Format dates using date-fns
  const lastUpdatedDate = format(new Date(insights.lastUpdated), "dd/MM/yyyy");
  const nextUpdateDistance = formatDistanceToNow(
    new Date(insights.nextUpdate),
    { addSuffix: true }
  );

  return (
    <>
      <div className="space-y-5 sm:space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-2.5">
          <Badge className="rounded-md border border-white/20 px-2.5 py-1 text-xs">
            Last updated: {lastUpdatedDate}
          </Badge>
          <Button
            onClick={() => setEditOpen(true)}
            className="h-9 shrink-0 cursor-pointer bg-white text-black hover:bg-white/90"
          >
            <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" />
            </svg>
            Edit Profile
          </Button>
        </div>

        {/* ── Profile Info Strip ─────────────────────────────────────────────── */}
      {industryName && (
        <div className="flex min-w-0 flex-wrap items-baseline gap-x-2 gap-y-1">
          <span className="break-words text-xl font-bold tracking-tighter bg-gradient-to-b from-gray-400 via-gray-200 to-gray-600 bg-clip-text text-transparent sm:text-3xl lg:text-4xl">
            {industryName}
          </span>
          {specialization && (
            <>
              <span className="text-sm text-white/20 sm:text-base">/</span>
              <span className="break-words text-xl font-bold tracking-tighter bg-gradient-to-b from-gray-400 via-gray-200 to-gray-600 bg-clip-text text-transparent sm:text-3xl lg:text-4xl">
                {specialization}
              </span>
            </>
          )}
        </div>
      )}

      {/* Market Overview Cards */}
      <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 sm:gap-4 lg:grid-cols-4">
        <Card className="min-w-0 border border-white/50">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-bold sm:text-base">
              Market Outlook
            </CardTitle>
            <OutlookIcon className={`h-4 w-4 shrink-0 ${outlookColor}`} />
          </CardHeader>
          <CardContent>
            <div className="text-xl font-bold sm:text-2xl">{insights.marketOutlook}</div>
            <p className="text-xs text-muted-foreground">
              Next update {nextUpdateDistance}
            </p>
          </CardContent>
        </Card>

        <Card className="min-w-0 border border-white/50">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-bold sm:text-base">
              Industry Growth
            </CardTitle>
            <TrendingUp className="h-4 w-4 shrink-0 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-xl font-bold sm:text-2xl">
              {insights.growthRate.toFixed(1)}%
            </div>
            <Progress value={insights.growthRate} className="mt-2" />
          </CardContent>
        </Card>

        <Card className="min-w-0 border border-white/50">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-bold sm:text-base">Demand Level</CardTitle>
            <BriefcaseIcon className="h-4 w-4 shrink-0 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-xl font-bold sm:text-2xl">{insights.demandLevel}</div>
            <div
              className={`mt-2 h-2 w-full rounded-full ${getDemandLevelColor(
                insights.demandLevel
              )}`}
            />
          </CardContent>
        </Card>

        <Card className="min-w-0 border border-white/50">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-bold sm:text-base">Top Skills</CardTitle>
            <Brain className="h-4 w-4 shrink-0 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="flex flex-wrap gap-1.5">
              {insights.topSkills.map((skill) => (
                <Badge
                  key={skill}
                  variant="secondary"
                  className="max-w-full rounded-md whitespace-normal break-words px-2 py-1 text-left text-xs leading-snug"
                >
                  {skill}
                </Badge>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Salary Ranges Chart */}
      <Card className="min-w-0 border border-white/50">
        <CardHeader>
          <CardTitle className="text-base font-bold">Salary Ranges by Role</CardTitle>
          <CardDescription className="text-xs sm:text-sm">
            Displaying minimum, median, and maximum salaries (in thousands)
          </CardDescription>
        </CardHeader>
        <CardContent className="px-2 sm:px-6">
          <div className="w-full overflow-x-auto">
            <div className="h-[260px] min-w-[500px] sm:h-[340px] sm:min-w-0 lg:h-[400px]">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={salaryData} margin={{ top: 8, right: 12, left: 0, bottom: 20 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.08)" />
                  <XAxis
                    dataKey="name"
                    height={68}
                    stroke="#71717A"
                    tick={<WrappedXAxisTick />}
                    interval={0}
                  />
                  <YAxis
                    width={48}
                    stroke="#71717A"
                    tick={{ fill: "#A1A1AA", fontSize: 11 }}
                    tickFormatter={(v) => `$${v}K`}
                  />
                  <Tooltip
                    content={({ active, payload, label }) => {
                      if (active && payload && payload.length) {
                        return (
                          <div className="rounded-lg border border-white/15 bg-black/95 p-2.5 shadow-xl">
                            <p className="mb-1 text-xs font-semibold text-white">{label}</p>
                            {payload.map((item) => (
                              <p key={item.name} className="text-xs text-zinc-300 sm:text-sm">
                                {item.name}: ${item.value}K
                              </p>
                            ))}
                          </div>
                        );
                      }
                      return null;
                    }}
                  />
                  <Bar dataKey="min" fill="#94a3b8" name="Min Salary (K)" radius={[3, 3, 0, 0]} />
                  <Bar dataKey="median" fill="#64748b" name="Median Salary (K)" radius={[3, 3, 0, 0]} />
                  <Bar dataKey="max" fill="#475569" name="Max Salary (K)" radius={[3, 3, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Industry Trends */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <Card className="min-w-0 border border-white/50">
          <CardHeader>
            <CardTitle className="text-base font-bold">Key Industry Trends</CardTitle>
            <CardDescription>
              Current trends shaping the industry
            </CardDescription>
          </CardHeader>
          <CardContent>
            <ul className="space-y-3 sm:space-y-4">
              {insights.keyTrends.map((trend, index) => (
                <li key={index} className="flex items-start gap-2.5 text-sm sm:text-base">
                  <div className="mt-2 h-2 w-2 shrink-0 rounded-full bg-primary" />
                  <span className="min-w-0 break-words leading-relaxed">{trend}</span>
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>

        <Card className="min-w-0 border border-white/50">
          <CardHeader>
            <CardTitle className="text-base font-bold">Recommended Skills</CardTitle>
            <CardDescription>Skills to consider developing</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex flex-wrap gap-2">
              {insights.recommendedSkills.map((skill) => (
                <Badge
                  key={skill}
                  variant="secondary"
                  className="h-auto max-w-full rounded-md whitespace-normal break-words px-3 py-1.5 text-left text-xs leading-snug sm:text-sm"
                >
                  {skill}
                </Badge>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
      </div>

      <EditProfileModal
        open={editOpen}
        onClose={() => setEditOpen(false)}
        initialData={userProfile}
      />
    </>
  );
};

export default DashboardView;