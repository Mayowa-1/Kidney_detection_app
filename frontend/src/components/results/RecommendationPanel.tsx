import { Stethoscope } from "lucide-react";

export function RecommendationPanel({ recommendation }: { recommendation: string }) {
  return (
    <section className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm">
      <div className="flex items-start gap-3">
        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-md bg-clinic-50 text-clinic-700">
          <Stethoscope className="h-5 w-5" aria-hidden="true" />
        </span>
        <div>
          <h2 className="text-base font-semibold text-ink">System recommendation</h2>
          <p className="mt-2 text-sm leading-6 text-slate-700">{recommendation}</p>
        </div>
      </div>
    </section>
  );
}
