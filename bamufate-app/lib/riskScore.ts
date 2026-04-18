/**
 * Risk score calculation for Bamufate scammer profiles.
 * score = min(10, verified_reports * 1.5 + unique_testimonies * 0.5)
 * Thresholds: low 0-2.9 | medium 3-5.9 | high 6-7.9 | critical 8-10
 */

export type RiskLevel = "low" | "medium" | "high" | "critical";

export function calculateRiskScore(verifiedReports: number, testimonies: number): number {
  const raw = verifiedReports * 1.5 + testimonies * 0.5;
  return Math.min(10, Math.round(raw * 100) / 100);
}

export function getRiskLevel(score: number): RiskLevel {
  if (score >= 8) return "critical";
  if (score >= 6) return "high";
  if (score >= 3) return "medium";
  return "low";
}

export function getRiskColor(level: RiskLevel): string {
  return {
    low:      "bg-green-100 text-green-800 border-green-200",
    medium:   "bg-yellow-100 text-yellow-800 border-yellow-200",
    high:     "bg-orange-100 text-orange-800 border-orange-200",
    critical: "bg-red-100 text-red-800 border-red-200",
  }[level];
}

export function getRiskLabel(level: RiskLevel, lang: "rw" | "en" = "rw"): string {
  const labels = {
    rw: { low: "Ntoya", medium: "Hagati", high: "Ikomeye", critical: "Ikomeye cyane" },
    en: { low: "Low",   medium: "Medium", high: "High",    critical: "Critical" },
  };
  return labels[lang][level];
}
