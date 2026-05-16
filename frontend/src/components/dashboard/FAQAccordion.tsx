import { ChevronDown } from "lucide-react";

const faqs = [
  {
    question: "Can this app diagnose kidney disease?",
    answer:
      "No. It provides screening support from symptoms and lab values. A qualified clinician must confirm diagnosis.",
  },
  {
    question: "What information is required?",
    answer:
      "The evaluation uses symptom history and lab values such as creatinine, blood urea, albumin, hemoglobin, potassium, blood glucose, RBC, and pus cells.",
  },
  {
    question: "How is risk calculated?",
    answer:
      "The backend model predicts CKD probability, then maps that probability to Low, Medium, or High risk.",
  },
  {
    question: "Is my prediction history private?",
    answer:
      "Prediction history is linked to your authenticated account. The backend only returns records that belong to the logged-in user.",
  },
];

export function FAQAccordion() {
  return (
    <section className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm">
      <h2 className="text-base font-semibold text-ink">FAQs</h2>
      <div className="mt-4 divide-y divide-slate-200">
        {faqs.map((faq) => (
          <details key={faq.question} className="group py-3">
            <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-sm font-semibold text-ink">
              {faq.question}
              <ChevronDown
                className="h-4 w-4 shrink-0 text-slate-500 transition group-open:rotate-180"
                aria-hidden="true"
              />
            </summary>
            <p className="mt-2 text-sm leading-6 text-slate-600">{faq.answer}</p>
          </details>
        ))}
      </div>
    </section>
  );
}
