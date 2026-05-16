import { ClipboardPlus, FileText, ShieldCheck } from "lucide-react";
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";

import { fetchRecentPredictions } from "../api/predictions";
import { FAQAccordion } from "../components/dashboard/FAQAccordion";
import { HealthTips } from "../components/dashboard/HealthTips";
import { RecentPredictionsTable } from "../components/dashboard/RecentPredictionsTable";
import { useAuth } from "../hooks/useAuth";
import type { PredictionSummary } from "../types/prediction";

export function DashboardPage() {
  const { user } = useAuth();
  const [predictions, setPredictions] = useState<PredictionSummary[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let isMounted = true;

    async function loadPredictions() {
      try {
        const response = await fetchRecentPredictions(5);
        if (isMounted) {
          setPredictions(response.predictions);
        }
      } catch {
        if (isMounted) {
          setError("Unable to load recent predictions.");
        }
      } finally {
        if (isMounted) {
          setIsLoading(false);
        }
      }
    }

    loadPredictions();

    return () => {
      isMounted = false;
    };
  }, []);

  return (
    <section className="mx-auto max-w-6xl px-5 py-8">
      <div className="grid gap-6">
        <div className="rounded-lg border border-slate-200 bg-white p-6 shadow-sm">
          <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
            <div>
              <div className="flex items-center gap-2 text-sm font-medium text-clinic-700">
                <ShieldCheck className="h-4 w-4" aria-hidden="true" />
                Dashboard
              </div>
              <h1 className="mt-3 text-3xl font-semibold text-ink">
                Welcome, {user?.full_name ?? "there"}
              </h1>
              <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-600">
                Start a kidney risk evaluation, review recent reports, and keep
                practical health guidance close at hand.
              </p>
            </div>

            <div className="flex flex-col gap-3 sm:flex-row">
              <Link
                to="/evaluate"
                className="inline-flex h-11 items-center justify-center gap-2 rounded-md bg-clinic-600 px-4 text-sm font-semibold text-white transition hover:bg-clinic-700"
              >
                <ClipboardPlus className="h-4 w-4" aria-hidden="true" />
                Start Evaluation
              </Link>
              <Link
                to="/history"
                className="inline-flex h-11 items-center justify-center gap-2 rounded-md border border-slate-200 bg-white px-4 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
              >
                <FileText className="h-4 w-4" aria-hidden="true" />
                View History
              </Link>
            </div>
          </div>
        </div>

        <RecentPredictionsTable
          predictions={predictions}
          isLoading={isLoading}
          error={error}
        />

        <div className="grid gap-6 lg:grid-cols-[1.12fr_0.88fr]">
          <HealthTips />
          <FAQAccordion />
        </div>

        <div className="rounded-lg border border-slate-200 bg-white p-5 text-sm leading-6 text-slate-600 shadow-sm">
          <strong className="font-semibold text-ink">Medical disclaimer:</strong> This
          system provides educational and screening support only. It does not replace
          consultation with a qualified healthcare professional.
        </div>
      </div>
    </section>
  );
}
