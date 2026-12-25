"use client";

import PerformanceChart from "./performance-chart";

export default function VoicePerformanceChart({ feedbacks = [] }) {
  return (
    <PerformanceChart
      assessments={feedbacks}
      scoreKey="totalScore"
      unit="/100"
      emptyDescription="Your voice interview scores over time"
      singularLabel="interview"
      pluralLabel="interviews"
      connectNulls
    />
  );
}
