import { Droplets, HeartPulse, Salad, Stethoscope } from "lucide-react";

const tips = [
  {
    title: "Track blood pressure",
    body: "Keep regular readings if you have hypertension or a family history of kidney disease.",
    icon: HeartPulse,
  },
  {
    title: "Watch blood sugar",
    body: "Good glucose control lowers kidney strain for people living with diabetes.",
    icon: Stethoscope,
  },
  {
    title: "Balance hydration",
    body: "Drink adequate water unless a clinician has advised fluid restriction.",
    icon: Droplets,
  },
  {
    title: "Limit excess salt",
    body: "Lower sodium intake can support blood pressure and fluid balance.",
    icon: Salad,
  },
];

export function HealthTips() {
  return (
    <section className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm">
      <h2 className="text-base font-semibold text-ink">Health tips</h2>
      <div className="mt-4 grid gap-3 sm:grid-cols-2">
        {tips.map((tip) => {
          const Icon = tip.icon;
          return (
            <article key={tip.title} className="rounded-md border border-slate-200 p-4">
              <div className="flex items-start gap-3">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-md bg-clinic-50 text-clinic-700">
                  <Icon className="h-4 w-4" aria-hidden="true" />
                </span>
                <div>
                  <h3 className="text-sm font-semibold text-ink">{tip.title}</h3>
                  <p className="mt-1 text-sm leading-6 text-slate-600">{tip.body}</p>
                </div>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}
