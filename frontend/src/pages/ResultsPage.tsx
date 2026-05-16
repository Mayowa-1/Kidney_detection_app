import {
  Download,
  FileText,
  Loader2,
  RotateCcw,
  ShieldAlert,
} from "lucide-react";
import { useEffect, useState } from "react";
import { Link, useLocation, useParams } from "react-router-dom";

import {
  downloadPredictionPdf,
  fetchPredictionDetail,
} from "../api/predictions";
import { RiskBadge } from "../components/dashboard/RiskBadge";
import { ContributingFactors } from "../components/results/ContributingFactors";
import { RecommendationPanel } from "../components/results/RecommendationPanel";
import { RiskGauge } from "../components/results/RiskGauge";
import type { PredictionDetail } from "../types/prediction";
import { formatPredictionDate } from "../utils/risk";

export function ResultsPage() {
  const { predictionId } = useParams();
  const location = useLocation();
  const initialPrediction = (location.state as { prediction?: PredictionDetail } | null)
    ?.prediction;
  const [prediction, setPrediction] = useState<PredictionDetail | null>(
    initialPrediction ?? null,
  );
  const [isLoading, setIsLoading] = useState(!initialPrediction);
  const [error, setError] = useState("");
  const [isDownloading, setIsDownloading] = useState(false);
  const [downloadError, setDownloadError] = useState("");

  useEffect(() => {
    let isMounted = true;

    async function loadPrediction() {
      if (!predictionId || prediction) {
        setIsLoading(false);
        return;
      }

      try {
        const response = await fetchPredictionDetail(predictionId);
        if (isMounted) {
          setPrediction(response.prediction);
        }
      } catch {
        if (isMounted) {
          setError("Unable to load this prediction result.");
        }
      } finally {
        if (isMounted) {
          setIsLoading(false);
        }
      }
    }

    loadPrediction();

    return () => {
      isMounted = false;
    };
  }, [prediction, predictionId]);

  async function handleDownloadPdf() {
    if (!predictionId) {
      return;
    }

    setDownloadError("");
    setIsDownloading(true);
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
    } catch {
      setDownloadError("Unable to download the PDF report.");
    } finally {
      setIsDownloading(false);
    }
  }

  if (isLoading) {
    return (
      <section className="mx-auto flex min-h-[calc(100vh-4rem)] max-w-6xl items-center justify-center px-5 py-8">
        <div className="flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-5 py-4 text-sm text-slate-600 shadow-sm">
          <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
          Loading result
        </div>
      </section>
    );
  }

  if (error || !prediction) {
    return (
      <section className="mx-auto max-w-6xl px-5 py-8">
        <div className="rounded-lg border border-slate-200 bg-white p-6 shadow-sm">
          <div className="flex items-start gap-3">
            <ShieldAlert className="h-5 w-5 shrink-0 text-coral-600" />
            <div>
              <h1 className="text-lg font-semibold text-ink">Result unavailable</h1>
              <p className="mt-2 text-sm text-slate-600">
                {error || "This prediction could not be found."}
              </p>
              <Link
                to="/history"
                className="mt-5 inline-flex h-10 items-center rounded-md border border-slate-200 px-3 text-sm font-medium text-slate-700 hover:bg-slate-50"
              >
                View history
              </Link>
            </div>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className="mx-auto max-w-6xl px-5 py-8">
      <div className="grid gap-6">
        <div className="rounded-lg border border-slate-200 bg-white p-6 shadow-sm">
          <div className="flex flex-col gap-5 lg:flex-row lg:items-start lg:justify-between">
            <div>
              <p className="text-sm font-medium text-clinic-700">
                Prediction #{prediction.id}
              </p>
              <h1 className="mt-2 text-3xl font-semibold text-ink">
                Kidney risk result
              </h1>
              <p className="mt-2 text-sm leading-6 text-slate-600">
                Generated {formatPredictionDate(prediction.created_at)} from submitted
                symptoms and laboratory values.
              </p>
            </div>
            <div className="flex flex-col gap-3 sm:flex-row">
              <button
                type="button"
                onClick={handleDownloadPdf}
                disabled={isDownloading}
                className="inline-flex h-11 items-center justify-center gap-2 rounded-md bg-clinic-600 px-4 text-sm font-semibold text-white transition hover:bg-clinic-700 disabled:cursor-not-allowed disabled:bg-slate-300"
              >
                {isDownloading ? (
                  <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                ) : (
                  <Download className="h-4 w-4" aria-hidden="true" />
                )}
                Download PDF
              </button>
              <Link
                to="/history"
                className="inline-flex h-11 items-center justify-center gap-2 rounded-md border border-slate-200 bg-white px-4 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
              >
                <FileText className="h-4 w-4" aria-hidden="true" />
                View History
              </Link>
              <Link
                to="/evaluate"
                className="inline-flex h-11 items-center justify-center gap-2 rounded-md border border-slate-200 bg-white px-4 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
              >
                <RotateCcw className="h-4 w-4" aria-hidden="true" />
                Retake
              </Link>
            </div>
          </div>
          {downloadError ? (
            <div className="mt-5 rounded-md border border-coral-500/30 bg-coral-500/10 px-4 py-3 text-sm text-coral-600">
              {downloadError}
            </div>
          ) : null}
        </div>

        <div className="grid gap-6 lg:grid-cols-[0.85fr_1.15fr]">
          <section className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm">
            <div className="flex items-center justify-between gap-4">
              <div>
                <h2 className="text-base font-semibold text-ink">Risk level</h2>
                <p className="mt-1 text-sm text-slate-500">
                  Probability mapped to a screening category
                </p>
              </div>
              <RiskBadge risk={prediction.risk_category} />
            </div>
            <RiskGauge
              probability={prediction.ckd_probability}
              risk={prediction.risk_category}
            />
            <div className="grid grid-cols-2 gap-3 border-t border-slate-200 pt-4">
              <div>
                <p className="text-xs font-medium uppercase text-slate-500">
                  Model output
                </p>
                <p className="mt-1 text-sm font-semibold text-ink">
                  {prediction.model_prediction}
                </p>
              </div>
              <div>
                <p className="text-xs font-medium uppercase text-slate-500">
                  Risk category
                </p>
                <p className="mt-1 text-sm font-semibold text-ink">
                  {prediction.risk_category}
                </p>
              </div>
            </div>
          </section>

          <div className="grid gap-6">
            <RecommendationPanel recommendation={prediction.recommendation} />
            <ContributingFactors factors={prediction.contributing_factors} />
          </div>
        </div>

        <div className="rounded-lg border border-slate-200 bg-white p-5 text-sm leading-6 text-slate-600 shadow-sm">
          <strong className="font-semibold text-ink">Medical disclaimer:</strong> This
          result is for educational and screening support only. It is not a medical
          diagnosis and should not replace consultation with a qualified healthcare
          professional.
        </div>
      </div>
    </section>
  );
}
