const steps = ["Symptoms", "Lab values"];

export function EvaluationProgress({ currentStep }: { currentStep: number }) {
  const progress = currentStep === 1 ? 50 : 100;

  return (
    <div className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm">
      <div className="flex items-center justify-between gap-4">
        <div>
          <p className="text-sm font-medium text-clinic-700">Evaluation</p>
          <h1 className="mt-1 text-2xl font-semibold text-ink">
            {steps[currentStep - 1]}
          </h1>
        </div>
        <span className="rounded-md bg-slate-100 px-3 py-1 text-sm font-medium text-slate-700">
          Step {currentStep} of 2
        </span>
      </div>

      <div className="mt-5 h-2 rounded-full bg-slate-100">
        <div
          className="h-2 rounded-full bg-clinic-600 transition-all"
          style={{ width: `${progress}%` }}
        />
      </div>
    </div>
  );
}
