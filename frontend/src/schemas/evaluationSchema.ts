import { z } from "zod";

function labNumber(label: string, min: number, max: number) {
  return z.preprocess(
    (value) => (typeof value === "number" && Number.isNaN(value) ? undefined : value),
    z
      .number({
        required_error: `Enter ${label}`,
        invalid_type_error: `Enter ${label}`,
      })
      .min(min, `Must be at least ${min}`)
      .max(max, `Must be ${max} or less`),
  );
}

export const symptomSchema = z.object({
  diabetes_mellitus: z.boolean(),
  hypertension: z.boolean(),
  loss_of_appetite: z.boolean(),
  nausea_vomiting: z.boolean(),
  body_swelling: z.boolean(),
  sudden_weight_changes: z.boolean(),
  urine_changes: z.boolean(),
  fatigue_weakness: z.boolean(),
  frequent_urination: z.boolean(),
});

export const labValuesSchema = z.object({
  serum_creatinine: labNumber("serum creatinine", 0.1, 20),
  blood_urea: labNumber("blood urea", 1, 300),
  albumin: labNumber("albumin", 0, 5),
  hemoglobin: labNumber("hemoglobin", 3, 20),
  potassium: labNumber("potassium", 1, 10),
  blood_glucose: labNumber("blood glucose", 40, 600),
  red_blood_cells: z.enum(["normal", "abnormal"], {
    required_error: "Select RBC result",
  }),
  pus_cells: z.enum(["normal", "abnormal"], {
    required_error: "Select pus cell result",
  }),
});

export const evaluationSchema = z.object({
  symptoms: symptomSchema,
  lab_values: labValuesSchema,
});

export type EvaluationFormValues = z.infer<typeof evaluationSchema>;
