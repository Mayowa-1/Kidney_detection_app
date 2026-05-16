import { ChevronDown } from "lucide-react";

const faqs = [
  {
    question: "What is kidney disease?",
    answer:
      "Kidney disease occurs when the kidneys become damaged and lose their ability to properly filter waste products, toxins, and excess fluids from the blood. The condition may develop gradually over time or occur suddenly due to infection or injury. If left untreated, kidney disease can affect other parts of the body and may eventually lead to kidney failure. Early detection and proper treatment are important for maintaining kidney health.",
  },
  {
    question: "Who is more likely to develop kidney disease?",
    answer:
      "People living with diabetes, high blood pressure, obesity, or heart disease have a higher chance of developing kidney disease. Individuals with a family history of kidney problems may also be more vulnerable. Poor lifestyle habits such as smoking, unhealthy diets, and low water intake can increase the risk as well. Older adults are also more likely to experience reduced kidney function over time.",
  },
  {
    question: "What are the early signs and symptoms of kidney disease?",
    answer:
      "Early symptoms of kidney disease may include fatigue, weakness, swelling in the body, and frequent urination, especially at night. Some people may notice changes in urine color, blood in urine, or foamy urine. Loss of appetite, nausea, and difficulty concentrating can also occur. In many cases, symptoms appear slowly and may not be noticed immediately.",
  },
  {
    question: "Can diabetes mellitus increase the risk of kidney disease?",
    answer:
      "Yes. Diabetes mellitus is one of the leading causes of kidney disease worldwide. High blood sugar levels can damage the tiny blood vessels in the kidneys, reducing their ability to filter blood effectively. Over time, this damage may become permanent if blood sugar is not properly controlled. Regular monitoring and healthy lifestyle habits can help reduce this risk.",
  },
  {
    question: "How does high blood pressure affect the kidneys?",
    answer:
      "High blood pressure can damage the blood vessels inside the kidneys and reduce their ability to function properly. When the vessels become weak or narrow, waste products may build up in the body. Uncontrolled hypertension can gradually lead to chronic kidney disease and other health complications. Proper treatment and regular monitoring are important to protect kidney health.",
  },
  {
    question: "Why is body swelling associated with kidney disease?",
    answer:
      "Body swelling occurs because damaged kidneys may not remove excess fluid and salt effectively from the body. This fluid buildup can cause swelling in areas such as the feet, ankles, hands, and face. Swelling may become more noticeable as kidney function worsens. In some cases, it may also be accompanied by weight gain or difficulty breathing.",
  },
  {
    question: "Can changes in urine indicate kidney problems?",
    answer:
      "Yes. Changes in urine can sometimes be an early warning sign of kidney disease. A person may notice dark urine, blood in urine, foamy urine, reduced urine output, or increased frequency of urination. These changes may occur when the kidneys are unable to properly filter waste and fluids. Medical evaluation is recommended whenever unusual urine changes are observed.",
  },
  {
    question: "Why are laboratory tests important for kidney disease detection?",
    answer:
      "Laboratory tests help doctors evaluate how well the kidneys are functioning and identify possible abnormalities. Blood and urine tests can detect early signs of kidney damage before severe symptoms develop. These tests also help monitor important substances such as creatinine, urea, potassium, and albumin levels. Early testing improves the chances of effective treatment and disease management.",
  },
  {
    question: "What happens if kidney disease is detected early?",
    answer:
      "When kidney disease is detected early, treatment can begin before severe damage occurs. Lifestyle changes, medications, and proper medical care may help slow the progression of the disease. Early detection also reduces the risk of complications such as heart disease and kidney failure. Regular follow-up and monitoring are important for maintaining stable kidney function.",
  },
  {
    question: "Why is regular kidney screening important for high-risk individuals?",
    answer:
      "Regular kidney screening helps identify kidney problems before symptoms become serious. People with diabetes, hypertension, obesity, or a family history of kidney disease should monitor their kidney health regularly. Screening tests can help detect abnormal changes early and improve treatment outcomes. Consistent medical checkups also support better long-term health management.",
  },
  {
    question: "Can dehydration affect kidney function?",
    answer:
      "Yes. Dehydration reduces the amount of blood flowing to the kidneys and may affect their ability to remove waste effectively. Severe or prolonged dehydration can place stress on the kidneys and increase the risk of kidney damage. Drinking enough clean water daily helps maintain proper kidney function. People with existing kidney conditions should follow medical advice regarding fluid intake.",
  },
  {
    question: "How can I keep my kidneys healthy?",
    answer:
      "Healthy kidneys can be maintained through proper nutrition, regular exercise, and healthy lifestyle habits. Drinking enough water, reducing excessive salt intake, and avoiding smoking or alcohol abuse are important preventive measures. Controlling blood sugar and blood pressure also helps protect the kidneys from damage. Regular medical checkups are recommended, especially for high-risk individuals.",
  },
  {
    question: "Can kidney disease occur without noticeable symptoms?",
    answer:
      "Yes. Kidney disease is sometimes called a silent condition because symptoms may not appear during the early stages. A person may feel healthy while kidney damage gradually develops over time. This is why regular medical screening is important, especially for individuals with risk factors. Detecting the disease early can improve treatment success and reduce complications.",
  },
  {
    question: "Is this application a medical diagnosis tool?",
    answer:
      "No. This application is designed to support early kidney disease risk prediction using machine learning techniques. The results provided by the system are only for educational and health awareness purposes. It does not replace professional medical diagnosis, laboratory testing, or treatment from healthcare professionals. Users should always consult a qualified doctor for proper medical evaluation.",
  },
  {
    question: "What should I do if the app predicts a high kidney disease risk?",
    answer:
      "If the application predicts a high risk of kidney disease, you should consult a healthcare professional as soon as possible. Additional laboratory tests and medical examinations may be required to confirm the condition. Following medical advice, maintaining a healthy lifestyle, and monitoring blood pressure and blood sugar levels are very important. Early action can help reduce complications and improve health outcomes.",
  },
];

export function FAQAccordion() {
  return (
    <section className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm">
      <h2 className="text-base font-semibold text-ink">
        Kidney Disease Frequently Asked Questions
      </h2>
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
