import { zodResolver } from "@hookform/resolvers/zod";
import { ArrowLeft, ArrowRight, ClipboardPlus, Loader2 } from "lucide-react";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { useNavigate } from "react-router-dom";

import { getApiErrorMessage } from "../api/client";
import { createPrediction } from "../api/predictions";
import { EvaluationProgress } from "../components/evaluation/EvaluationProgress";
import { LabValuesStep } from "../components/evaluation/LabValuesStep";
import { SymptomsStep } from "../components/evaluation/SymptomsStep";
import {
  evaluationSchema,
  type EvaluationFormValues,
} from "../schemas/evaluationSchema";

const symptomFields = [
  "symptoms.diabetes_mellitus",
  "symptoms.hypertension",
  "symptoms.loss_of_appetite",
  "symptoms.nausea_vomiting",
  "symptoms.body_swelling",
  "symptoms.sudden_weight_changes",
  "symptoms.urine_changes",
  "symptoms.fatigue_weakness",
  "symptoms.frequent_urination",
] as const;

const labValueFields = [
  "lab_values.serum_creatinine",
  "lab_values.blood_urea",
  "lab_values.albumin",
  "lab_values.hemoglobin",
  "lab_values.potassium",
  "lab_values.blood_glucose",
  "lab_values.red_blood_cells",
  "lab_values.pus_cells",
] as const;

export function EvaluationPage() {
  const navigate = useNavigate();
  const [step, setStep] = useState<1 | 2>(1);
  const [submitError, setSubmitError] = useState("");

  const {
    register,
    handleSubmit,
    trigger,
    formState: { errors, isSubmitting },
  } = useForm<EvaluationFormValues>({
    resolver: zodResolver(evaluationSchema),
    mode: "onTouched",
    defaultValues: {
      symptoms: {
        diabetes_mellitus: false,
        hypertension: false,
        loss_of_appetite: false,
        nausea_vomiting: false,
        body_swelling: false,
        sudden_weight_changes: false,
        urine_changes: false,
        fatigue_weakness: false,
        frequent_urination: false,
      },
      lab_values: {
        serum_creatinine: undefined,
        blood_urea: undefined,
        albumin: undefined,
        hemoglobin: undefined,
        potassium: undefined,
        blood_glucose: undefined,
        red_blood_cells: "normal",
        pus_cells: "normal",
      },
    },
  });

  async function goToNextStep() {
    const isValid = await trigger(symptomFields);
    if (isValid) {
      setStep(2);
    }
  }

  async function onSubmit(values: EvaluationFormValues) {
    setSubmitError("");
    const isValid = await trigger(labValueFields);
    if (!isValid) {
      return;
    }

    try {
      const response = await createPrediction(values);
      navigate(`/results/${response.prediction_id}`, {
        replace: true,
        state: { prediction: response.prediction },
      });
    } catch (error) {
      setSubmitError(getApiErrorMessage(error));
    }
  }

  return (
    <section className="mx-auto max-w-6xl px-5 py-8">
      <form className="grid gap-6" onSubmit={handleSubmit(onSubmit)}>
        <EvaluationProgress currentStep={step} />

        <div className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-start gap-3">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-md bg-clinic-50 text-clinic-700">
              <ClipboardPlus className="h-5 w-5" aria-hidden="true" />
            </span>
            <div>
              <h2 className="text-base font-semibold text-ink">
                {step === 1 ? "Symptom screening" : "Lab report entry"}
              </h2>
              <p className="mt-1 text-sm leading-6 text-slate-600">
                {step === 1
                  ? "Select the symptoms and medical history items that apply to the patient."
                  : "Use values from the most recent laboratory result. Numeric ranges are checked before submission."}
              </p>
            </div>
          </div>
        </div>

        {step === 1 ? (
          <SymptomsStep register={register} />
        ) : (
          <LabValuesStep register={register} errors={errors} />
        )}

        {submitError ? (
          <div className="rounded-md border border-coral-500/30 bg-coral-500/10 px-4 py-3 text-sm text-coral-600">
            {submitError}
          </div>
        ) : null}

        <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-between">
          {step === 2 ? (
            <button
              type="button"
              onClick={() => setStep(1)}
              className="inline-flex h-11 items-center justify-center gap-2 rounded-md border border-slate-200 bg-white px-4 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
            >
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              Previous
            </button>
          ) : (
            <span />
          )}

          {step === 1 ? (
            <button
              type="button"
              onClick={goToNextStep}
              className="inline-flex h-11 items-center justify-center gap-2 rounded-md bg-clinic-600 px-5 text-sm font-semibold text-white transition hover:bg-clinic-700"
            >
              Next
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>
          ) : (
            <button
              type="submit"
              disabled={isSubmitting}
              className="inline-flex h-11 items-center justify-center gap-2 rounded-md bg-clinic-600 px-5 text-sm font-semibold text-white transition hover:bg-clinic-700 disabled:cursor-not-allowed disabled:bg-slate-300"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                  Predicting
                </>
              ) : (
                <>
                  Submit evaluation
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </>
              )}
            </button>
          )}
        </div>
      </form>
    </section>
  );
}
