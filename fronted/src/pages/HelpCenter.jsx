import { useState } from "react";

export default function HelpCenter() {
  const faqs = [
    {
      question: "How to apply for jobs?",
      answer: "Click on Apply button inside job details."
    },
    {
      question: "How to save jobs?",
      answer: "Click the bookmark icon to save a job."
    },
  ];

  const [open, setOpen] = useState(null);

  return (
    <div className="container py-12">
      <h1 className="text-2xl font-bold mb-6">Help Center</h1>

      {faqs.map((faq, index) => (
        <div key={index} className="border rounded mb-3">
          <button
            className="w-full text-left p-3 font-semibold"
            onClick={() => setOpen(open === index ? null : index)}
          >
            {faq.question}
          </button>

          {open === index && (
            <div className="p-3 text-muted-foreground">
              {faq.answer}
            </div>
          )}
        </div>
      ))}
    </div>
  );
}