import { Download, Eye, FileText, Loader2, RotateCcw } from "lucide-react";
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";

import { downloadPredictionPdf, fetchPredictions } from "../api/predictions";
import { RiskBadge } from "../components/dashboard/RiskBadge";
import type { PredictionSummary, RiskCategory } from "../types/prediction";
import { formatPredictionDate, formatProbability } from "../utils/risk";

const riskFilters: Array<"All" | RiskCategory> = ["All", "Low", "Medium", "High"];

export function HistoryPage() {
  const [predictions, setPredictions] = useState<PredictionSummary[]>([]);
  const [riskFilter, setRiskFilter] = useState<"All" | RiskCategory>("All");
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  const [downloadingId, setDownloadingId] = useState<number | null>(null);

  useEffect(() => {
    let isMounted = true;

    async function loadHistory() {
      setIsLoading(true);
      setError("");
      try {
        const response = await fetchPredictions({
          page: 1,
          limit: 50,
          risk: riskFilter === "All" ? undefined : riskFilter,
        });
        if (isMounted) {
          setPredictions(response.predictions);
        }
      } catch {
        if (isMounted) {
          setError("Unable to load prediction history.");
        }
      } finally {
        if (isMounted) {
          setIsLoading(false);
        }
      }
    }

    loadHistory();

    return () => {
      isMounted = false;
    };
  }, [riskFilter]);

  async function handleDownloadPdf(predictionId: number) {
    setDownloadingId(predictionId);
    try {
      const pdfBlob = await downloadPredictionPdf(predictionId);
      const url = URL.createObjectURL(pdfBlob);
      const link = document.createElement("a");
      link.href = url;
      link.download = `kidney_prediction_report_${predictionId}.pdf`;
      document.body.appendChild(link);
      link.click();
      link.remove();
      URL.revokeObjectURL(url);
    } finally {
      setDownloadingId(null);
    }
  }

  return (
    <section className="mx-auto max-w-6xl px-5 py-8">
      <div className="grid gap-6">
        <div className="rounded-lg border border-slate-200 bg-white p-6 shadow-sm">
          <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
            <div className="flex items-start gap-3">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-md bg-clinic-50 text-clinic-700">
                <FileText className="h-5 w-5" aria-hidden="true" />
              </span>
              <div>
                <h1 className="text-2xl font-semibold text-ink">
                  Prediction history
                </h1>
                <p className="mt-1 text-sm leading-6 text-slate-600">
                  Review saved kidney risk evaluations and download reports.
                </p>
              </div>
            </div>

            <Link
              to="/evaluate"
              className="inline-flex h-11 items-center justify-center gap-2 rounded-md bg-clinic-600 px-4 text-sm font-semibold text-white transition hover:bg-clinic-700"
            >
              <RotateCcw className="h-4 w-4" aria-hidden="true" />
              New Evaluation
            </Link>
          </div>
        </div>

        <div className="rounded-lg border border-slate-200 bg-white shadow-sm">
          <div className="flex flex-col gap-4 border-b border-slate-200 px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
            <h2 className="text-base font-semibold text-ink">Saved predictions</h2>
            <div className="flex flex-wrap gap-2">
              {riskFilters.map((risk) => (
                <button
                  key={risk}
                  type="button"
                  onClick={() => setRiskFilter(risk)}
                  className={`h-9 rounded-md px-3 text-sm font-medium transition ${
                    riskFilter === risk
                      ? "bg-clinic-600 text-white"
                      : "border border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
                  }`}
                >
                  {risk}
                </button>
              ))}
            </div>
          </div>

          {isLoading ? (
            <div className="flex min-h-56 items-center justify-center gap-2 text-sm text-slate-500">
              <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
              Loading history
            </div>
          ) : error ? (
            <div className="px-5 py-8 text-sm text-coral-600">{error}</div>
          ) : predictions.length === 0 ? (
            <div className="flex min-h-56 flex-col items-center justify-center px-5 text-center">
              <FileText className="h-8 w-8 text-slate-400" aria-hidden="true" />
              <p className="mt-3 text-sm font-medium text-slate-700">
                No predictions found
              </p>
              <p className="mt-1 max-w-sm text-sm text-slate-500">
                Complete an evaluation and your saved result will appear here.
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
                    <th className="px-5 py-3">Model</th>
                    <th className="px-5 py-3 text-right">Actions</th>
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
                      <td className="whitespace-nowrap px-5 py-4 text-slate-700">
                        {prediction.model_prediction}
                      </td>
                      <td className="whitespace-nowrap px-5 py-4">
                        <div className="flex justify-end gap-2">
                          <Link
                            to={`/results/${prediction.id}`}
                            className="inline-flex h-9 w-9 items-center justify-center rounded-md border border-slate-200 text-slate-700 transition hover:bg-slate-50"
                            aria-label={`View prediction ${prediction.id}`}
                          >
                            <Eye className="h-4 w-4" aria-hidden="true" />
                          </Link>
                          <button
                            type="button"
                            onClick={() => handleDownloadPdf(prediction.id)}
                            disabled={downloadingId === prediction.id}
                            className="inline-flex h-9 w-9 items-center justify-center rounded-md border border-slate-200 text-slate-700 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:text-slate-300"
                            aria-label={`Download prediction ${prediction.id}`}
                          >
                            {downloadingId === prediction.id ? (
                              <Loader2 className="h-4 w-4 animate-spin" />
                            ) : (
                              <Download className="h-4 w-4" aria-hidden="true" />
                            )}
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
