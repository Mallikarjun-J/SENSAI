import { Badge } from "@/components/ui/badge";

const SCORE_TIERS = [
  {
    min: 85,
    label: "Excellent",
    badgeClass: "bg-green-500/20 text-green-400 border-green-500/30",
  },
  {
    min: 70,
    label: "Good",
    badgeClass: "bg-lime-500/20 text-lime-400 border-lime-500/30",
  },
  {
    min: 50,
    label: "Average",
    badgeClass: "bg-amber-500/20 text-amber-400 border-amber-500/30",
  },
  {
    min: -Infinity,
    label: "Poor",
    badgeClass: "bg-red-500/20 text-red-400 border-red-500/30",
  },
];

/** Renders a consistently styled crisp score tier badge (`rounded-md`). */
export function ScoreBadge({ score, suffix = "" }) {
  const tier =
    SCORE_TIERS.find((t) => score >= t.min) ??
    SCORE_TIERS[SCORE_TIERS.length - 1];

  return (
    <Badge variant="outline" className={`rounded-md ${tier.badgeClass}`}>
      {tier.label}
      {suffix}
    </Badge>
  );
}
