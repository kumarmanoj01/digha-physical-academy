import type { Metadata } from "next";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";

export const metadata: Metadata = {
  title: "Frequently Asked Questions | Digha Physical Academy",
  description: "Find answers to common questions about Digha Physical Academy, training, admission and registration.",
};

const faqs = [
  {
    question: "Where is Digha Physical Academy located?",
    answer: "Digha Physical Academy is located at C/O Vivek Kumar, Makhdumpur Gate, Gate No. 88, Digha, Patna, Bihar 800011, India.",
  },
  {
    question: "How can I contact the academy?",
    answer: "You can call the academy at 7061370400 or use the contact form on our website.",
  },
  {
    question: "How can I apply for admission?",
    answer: "Visit the Admission page, complete the registration form with accurate information and submit it. The academy team will receive your enquiry.",
  },
  {
    question: "Which training programmes are available?",
    answer: "Please visit the Programs page for the available training programmes and their details.",
  },
  {
    question: "Does submitting the registration form confirm admission?",
    answer: "No. Submitting the form sends an enquiry to the academy. It does not by itself confirm admission or selection.",
  },
  {
    question: "Where can I find academy documents?",
    answer: "You can explore the available academy documents and PDFs through the relevant sections of the website.",
  },
];

export default function FAQPage() {
  return (
    <>
      <Header />
      <main className="min-h-screen bg-[#f8f8f5] px-4 py-16 text-slate-900 sm:px-6">
        <div className="mx-auto max-w-4xl">
          <div className="mb-10 text-center">
            <p className="mb-3 text-sm font-bold uppercase tracking-[0.2em] text-[#8a6800]">
              Help Centre
            </p>
            <h1 className="text-3xl font-extrabold tracking-tight sm:text-5xl">
              Frequently Asked Questions
            </h1>
            <p className="mx-auto mt-4 max-w-2xl text-slate-600">
              Helpful information about Digha Physical Academy, training and admission.
            </p>
          </div>

          <div className="space-y-4">
            {faqs.map((faq, index) => (
              <details
                key={faq.question}
                className="group rounded-xl border border-slate-200 bg-white p-5 shadow-sm transition hover:border-[#ffc300]"
              >
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-bold">
                  <span>{index + 1}. {faq.question}</span>
                  <span className="text-xl text-[#8a6800] transition group-open:rotate-45">+</span>
                </summary>
                <p className="mt-4 leading-7 text-slate-600">{faq.answer}</p>
              </details>
            ))}
          </div>

          <div className="mt-10 rounded-2xl bg-slate-900 p-7 text-center text-white">
            <h2 className="text-xl font-bold">Still have questions?</h2>
            <p className="mt-2 text-slate-300">Contact the academy team for further assistance.</p>
            <a
              href="/contact"
              className="mt-5 inline-flex rounded-lg bg-[#ffc300] px-6 py-3 font-bold text-slate-950 transition hover:bg-yellow-400"
            >
              Contact Us
            </a>
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}
