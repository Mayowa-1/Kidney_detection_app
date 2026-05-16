import type { FieldErrors, UseFormRegister } from "react-hook-form";

import type { EvaluationFormValues } from "../../schemas/evaluationSchema";

type NumericField = {
  name: keyof Omit<
    EvaluationFormValues["lab_values"],
    "red_blood_cells" | "pus_cells"
  >;
  label: string;
  unit: string;
  placeholder: string;
};

const numericFields: NumericField[] = [
  {
    name: "serum_creatinine",
    label: "Serum creatinine",
    unit: "mg/dL",
    placeholder: "1.2",
  },
  {
    name: "blood_urea",
    label: "Blood urea",
    unit: "mg/dL",
    placeholder: "36",
  },
  {
    name: "albumin",
    label: "Albumin",
    unit: "0-5",
    placeholder: "1",
  },
  {
    name: "hemoglobin",
    label: "Hemoglobin",
    unit: "g/dL",
    placeholder: "15.4",
  },
  {
    name: "potassium",
    label: "Potassium",
    unit: "mEq/L",
    placeholder: "4.4",
  },
  {
    name: "blood_glucose",
    label: "Blood glucose",
    unit: "mg/dL",
    placeholder: "121",
  },
];

type LabValuesStepProps = {
  register: UseFormRegister<EvaluationFormValues>;
  errors: FieldErrors<EvaluationFormValues>;
};

export function LabValuesStep({ register, errors }: LabValuesStepProps) {
  return (
    <section className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm">
      <div>
        <h2 className="text-base font-semibold text-ink">Laboratory values</h2>
        <p className="mt-1 text-sm text-slate-600">
          Enter the latest available values from the lab report.
        </p>
      </div>

      <div className="mt-5 grid gap-4 md:grid-cols-2">
        {numericFields.map((field) => {
          const error = errors.lab_values?.[field.name]?.message;
          return (
            <div key={field.name} className="space-y-2">
              <label
                htmlFor={field.name}
                className="flex items-center justify-between gap-3 text-sm font-medium text-slate-700"
              >
                <span>{field.label}</span>
                <span className="text-xs font-normal text-slate-500">{field.unit}</span>
              </label>
              <input
                id={field.name}
                type="number"
                step="any"
                placeholder={field.placeholder}
                className={`h-11 w-full rounded-md border bg-white px-3 text-sm text-ink shadow-sm transition placeholder:text-slate-400 ${
                  error
                    ? "border-coral-500 focus:border-coral-500"
                    : "border-slate-300 focus:border-clinic-600"
                }`}
                {...register(`lab_values.${field.name}`, { valueAsNumber: true })}
              />
              {error ? <p className="text-sm text-coral-600">{error}</p> : null}
            </div>
          );
        })}

        <div className="space-y-2">
          <label
            htmlFor="red_blood_cells"
            className="block text-sm font-medium text-slate-700"
          >
            Red blood cells
          </label>
          <select
            id="red_blood_cells"
            className={`h-11 w-full rounded-md border bg-white px-3 text-sm text-ink shadow-sm transition ${
              errors.lab_values?.red_blood_cells
                ? "border-coral-500 focus:border-coral-500"
                : "border-slate-300 focus:border-clinic-600"
            }`}
            {...register("lab_values.red_blood_cells")}
          >
            <option value="normal">Normal</option>
            <option value="abnormal">Abnormal</option>
          </select>
          {errors.lab_values?.red_blood_cells?.message ? (
            <p className="text-sm text-coral-600">
              {errors.lab_values.red_blood_cells.message}
            </p>
          ) : null}
        </div>

        <div className="space-y-2">
          <label htmlFor="pus_cells" className="block text-sm font-medium text-slate-700">
            Pus cells
          </label>
          <select
            id="pus_cells"
            className={`h-11 w-full rounded-md border bg-white px-3 text-sm text-ink shadow-sm transition ${
              errors.lab_values?.pus_cells
                ? "border-coral-500 focus:border-coral-500"
                : "border-slate-300 focus:border-clinic-600"
            }`}
            {...register("lab_values.pus_cells")}
          >
            <option value="normal">Normal</option>
            <option value="abnormal">Abnormal</option>
          </select>
          {errors.lab_values?.pus_cells?.message ? (
            <p className="text-sm text-coral-600">
              {errors.lab_values.pus_cells.message}
            </p>
          ) : null}
        </div>
      </div>
    </section>
  );
}
