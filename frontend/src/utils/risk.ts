import type { RiskCategory } from "../types/prediction";

export function getRiskBadgeClass(risk: RiskCategory): string {
  const styles = {
    Low: "bg-clinic-50 text-clinic-700 ring-clinic-600/20",
    Medium: "bg-amber-50 text-amber-700 ring-amber-600/20",
    High: "bg-coral-500/10 text-coral-600 ring-coral-500/20",
  };

  return styles[risk];
}

export function formatProbability(probability: number): string {
  return `${Math.round(probability * 100)}%`;
}

export function formatPredictionDate(value: string | null): string {
  if (!value) {
    return "Unavailable";
  }

  return new Intl.DateTimeFormat(undefined, {
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
  }).format(new Date(value));
}
