import { AlertCircle, CheckCircle2 } from "lucide-react";

export function ContributingFactors({ factors }: { factors: string[] }) {
  return (
    <section className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm">
      <h2 className="text-base font-semibold text-ink">Contributing factors</h2>
      {factors.length > 0 ? (
        <ul className="mt-4 grid gap-3 sm:grid-cols-2">
          {factors.map((factor) => (
            <li
              key={factor}
              className="flex items-start gap-3 rounded-md border border-slate-200 p-3 text-sm text-slate-700"
            >
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-coral-600" />
              <span>{factor}</span>
            </li>
          ))}
        </ul>
      ) : (
        <div className="mt-4 flex items-start gap-3 rounded-md border border-slate-200 p-3 text-sm text-slate-700">
          <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-clinic-600" />
          <span>No major contributing factors were identified from this submission.</span>
        </div>
      )}
    </section>
  );
}
