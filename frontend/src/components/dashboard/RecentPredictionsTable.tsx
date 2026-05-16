import { Eye, FileClock, Loader2 } from "lucide-react";
import { Link } from "react-router-dom";

import type { PredictionSummary } from "../../types/prediction";
import { formatPredictionDate, formatProbability } from "../../utils/risk";
import { RiskBadge } from "./RiskBadge";

type RecentPredictionsTableProps = {
  predictions: PredictionSummary[];
  isLoading: boolean;
  error: string;
};

export function RecentPredictionsTable({
  predictions,
  isLoading,
  error,
}: RecentPredictionsTableProps) {
  return (
    <section className="rounded-lg border border-slate-200 bg-white shadow-sm">
      <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4">
        <div>
          <h2 className="text-base font-semibold text-ink">Recent predictions</h2>
          <p className="mt-1 text-sm text-slate-500">Latest saved risk evaluations</p>
        </div>
        <Link
          to="/history"
          className="rounded-md border border-slate-200 px-3 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-50"
        >
          View all
        </Link>
      </div>

      {isLoading ? (
        <div className="flex min-h-48 items-center justify-center gap-2 text-sm text-slate-500">
          <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
          Loading predictions
        </div>
      ) : error ? (
        <div className="px-5 py-8 text-sm text-coral-600">{error}</div>
      ) : predictions.length === 0 ? (
        <div className="flex min-h-48 flex-col items-center justify-center px-5 text-center">
          <FileClock className="h-8 w-8 text-slate-400" aria-hidden="true" />
          <p className="mt-3 text-sm font-medium text-slate-700">No predictions yet</p>
          <p className="mt-1 max-w-sm text-sm text-slate-500">
            Start an evaluation to create your first saved kidney risk report.
          </p>
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-slate-200 text-sm">
            <thead className="bg-slate-50 text-left text-xs font-semibold uppercase text-slate-500">
              <tr>
                <th className="px-5 py-3">Date</th>
                <th className="px-5 py-3">Risk</th>
                <th className="px-5 py-3">Probability</th>
                <th className="px-5 py-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {predictions.map((prediction) => (
                <tr key={prediction.id}>
                  <td className="whitespace-nowrap px-5 py-4 text-slate-700">
                    {formatPredictionDate(prediction.created_at)}
                  </td>
                  <td className="whitespace-nowrap px-5 py-4">
                    <RiskBadge risk={prediction.risk_category} />
                  </td>
                  <td className="whitespace-nowrap px-5 py-4 text-slate-700">
                    {formatProbability(prediction.ckd_probability)}
                  </td>
                  <td className="whitespace-nowrap px-5 py-4 text-right">
                    <Link
                      to={`/history/${prediction.id}`}
                      className="inline-flex h-9 w-9 items-center justify-center rounded-md border border-slate-200 text-slate-700 transition hover:bg-slate-50"
                      aria-label={`View prediction ${prediction.id}`}
                    >
                      <Eye className="h-4 w-4" aria-hidden="true" />
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
