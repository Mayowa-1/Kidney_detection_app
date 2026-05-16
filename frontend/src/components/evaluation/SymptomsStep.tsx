import { Check } from "lucide-react";
import type { UseFormRegister } from "react-hook-form";

import type { EvaluationFormValues } from "../../schemas/evaluationSchema";

type SymptomItem = {
  name: keyof EvaluationFormValues["symptoms"];
  label: string;
  description: string;
};

const symptoms: SymptomItem[] = [
  {
    name: "diabetes_mellitus",
    label: "Diabetes",
    description: "History of diabetes mellitus",
  },
  {
    name: "hypertension",
    label: "Hypertension",
    description: "Known high blood pressure",
  },
  {
    name: "loss_of_appetite",
    label: "Loss of appetite",
    description: "Reduced desire to eat",
  },
  {
    name: "nausea_vomiting",
    label: "Nausea",
    description: "Nausea or vomiting episodes",
  },
  {
    name: "body_swelling",
    label: "Body swelling",
    description: "Swelling around feet, face, or body",
  },
  {
    name: "sudden_weight_changes",
    label: "Weight changes",
    description: "Unexpected weight gain or loss",
  },
  {
    name: "urine_changes",
    label: "Urine changes",
    description: "Foamy, bloody, dark, or reduced urine",
  },
  {
    name: "fatigue_weakness",
    label: "Fatigue",
    description: "Persistent tiredness or weakness",
  },
  {
    name: "frequent_urination",
    label: "Frequent urination",
    description: "Urinating more often than usual",
  },
];

export function SymptomsStep({
  register,
}: {
  register: UseFormRegister<EvaluationFormValues>;
}) {
  return (
    <section className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm">
      <div>
        <h2 className="text-base font-semibold text-ink">Symptoms and history</h2>
        <p className="mt-1 text-sm text-slate-600">
          Toggle every symptom or condition that applies.
        </p>
      </div>

      <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {symptoms.map((symptom) => (
          <label
            key={symptom.name}
            className="group relative flex min-h-28 cursor-pointer rounded-lg border border-slate-200 bg-white p-4 transition hover:border-clinic-500"
          >
            <input
              type="checkbox"
              className="peer sr-only"
              {...register(`symptoms.${symptom.name}`)}
            />
            <span className="absolute right-4 top-4 flex h-6 w-6 items-center justify-center rounded-md border border-slate-300 text-transparent transition peer-checked:border-clinic-600 peer-checked:bg-clinic-600 peer-checked:text-white">
              <Check className="h-4 w-4" aria-hidden="true" />
            </span>
            <span className="pr-8">
              <span className="block text-sm font-semibold text-ink">
                {symptom.label}
              </span>
              <span className="mt-2 block text-sm leading-6 text-slate-600">
                {symptom.description}
              </span>
              <span className="mt-3 inline-flex rounded-md bg-slate-100 px-2 py-1 text-xs font-medium text-slate-600 peer-checked:bg-clinic-50 peer-checked:text-clinic-700">
                Yes / No
              </span>
            </span>
          </label>
        ))}
      </div>
    </section>
  );
}
