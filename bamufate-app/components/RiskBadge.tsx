import { getRiskColor, getRiskLevel, type RiskLevel } from "@/lib/riskScore";

interface Props {
  level: RiskLevel | string;
  score?: number;
}

export default function RiskBadge({ level, score }: Props) {
  const lvl = level as RiskLevel;
  const color = getRiskColor(lvl);
  const labels: Record<RiskLevel, string> = {
    low:      "Inzigo: Ntoya / Low",
    medium:   "Inzigo: Hagati / Medium",
    high:     "Inzigo: Ikomeye / High",
    critical: "Inzigo: Ikomeye cyane / Critical",
  };
  return (
    <span className={`inline-flex items-center gap-1 text-xs font-bold px-2.5 py-1 rounded-full border ${color}`}>
      {labels[lvl] || lvl.toUpperCase()}
      {score !== undefined && <span className="opacity-60">({score.toFixed(1)})</span>}
    </span>
  );
}
