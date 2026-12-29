
"use client";

import Header from "../components/layout/Header";
import Footer from "../components/layout/Footer";
import AdminAccess from "../components/admin/AdminAccess";

import Image from "next/image";
import { useEffect, useState } from "react";

const heroSlides = [
  {
    src: "/images/dpa_flex.png",
    alt: "Official Digha Physical Academy Banner",
  },
  {
    src: "/images/pda_office.png",
    alt: "Digha Physical Academy Office",
  },
];

const academyHighlights = [
  {
    number: "01",
    title: "Physical Fitness",
    description:
      "Develop physical fitness, stamina and performance through regular practice.",
  },
  {
    number: "02",
    title: "Discipline",
    description:
      "Build discipline, punctuality and consistency through a focused routine.",
  },
  {
    number: "03",
    title: "Expert Guidance",
    description:
      "Follow structured preparation with guidance from experienced trainers.",
  },
];

const trainingAreas = [
  "Physical fitness development",
  "Running and endurance practice",
  "Strength and stamina",
  "Regular physical practice",
  "Disciplined training routine",
  "Recruitment physical test preparation",
];

const documents = [
  {
    number: "01",
    title: "Academy Catalogue",
    description:
      "Explore detailed information about Digha Physical Academy.",
    file: "/documents/dpa_catalog.pdf",
    downloadName: "DPA-Academy-Catalogue.pdf",
    label: "Download Catalogue",
  },
  {
    number: "02",
    title: "Training Programme",
    description:
      "Explore the academy training programme and related information.",
    file: "/documents/dpa_program.pdf",
    downloadName: "DPA-Training-Programme.pdf",
    label: "Download Programme",
  },
  {
    number: "03",
    title: "Examination Information",
    description:
      "Read the available examination and preparation information.",
    file: "/documents/dpa_exam.pdf",
    downloadName: "DPA-Examination-Information.pdf",
    label: "Download Document",
  },
];

function AcademySlideshow() {
  const [activeSlide, setActiveSlide] = useState(0);

  useEffect(() => {
    const interval = window.setInterval(() => {
      setActiveSlide((current) => (current + 1) % heroSlides.length);
    }, 5000);

    return () => window.clearInterval(interval);
  }, []);

  return (
    <section className="bg-white px-3 pt-4 sm:px-6 sm:pt-6">
      <div className="relative mx-auto h-[220px] max-w-[1600px] overflow-hidden rounded-xl border border-gray-200 bg-gray-100 sm:h-[300px] lg:h-[380px]">
        {heroSlides.map((slide, index) => (
          <div
            key={slide.src}
            className={`absolute inset-0 transition-opacity duration-1000 ease-in-out ${
              activeSlide === index ? "opacity-100" : "opacity-0"
            }`}
            aria-hidden={activeSlide !== index}
          >
            <Image
              src={slide.src}
              alt={slide.alt}
              fill
              priority={index === 0}
              sizes="(max-width: 1280px) 100vw, 1280px"
              className="object-cover"
            />
          </div>
        ))}

        <div className="absolute bottom-4 left-0 right-0 z-10 flex justify-center gap-3">
          {heroSlides.map((slide, index) => (
            <button
              key={slide.src}
              type="button"
              onClick={() => setActiveSlide(index)}
              aria-label={`Show slide ${index + 1}`}
              aria-current={activeSlide === index}
              className={`h-3 rounded-full border border-white shadow-md transition-all duration-300 ${
                activeSlide === index
                  ? "w-8 bg-[#ffc300]"
                  : "w-3 bg-white/70 hover:bg-white"
              }`}
            />
          ))}
        </div>
      </div>
    </section>
  );
}

export default function Home() {
  return (
    <main id="home" className="min-h-screen bg-white text-[#263d2d]">
      <Header />

      {/* DPA Image Slideshow */}
      <AcademySlideshow />

      {/* Hero */}
      <section className="scroll-mt-28 bg-white px-4 py-14 sm:px-6 sm:py-20 lg:px-8">
        <div className="mx-auto grid max-w-7xl items-center gap-12 lg:grid-cols-2">
          <div>
            <p className="inline-flex items-center gap-2 rounded-full border border-gray-200 bg-white px-4 py-2 text-xs font-bold uppercase tracking-wider text-[#8a6800]">
              <span className="h-2 w-2 rounded-full bg-[#ffc300]" />
              Digha Physical Academy · Patna
            </p>

            <h1 className="mt-6 max-w-2xl text-4xl font-black leading-tight tracking-tight text-[#263d2d] sm:text-5xl lg:text-6xl">
              Strong Body.
              <span className="block text-[#8a6800]">
                Strong Discipline.
              </span>
              <span className="block">Better Preparation.</span>
            </h1>

            <p className="mt-6 max-w-xl text-base leading-8 text-gray-600 sm:text-lg">
              Professional physical training for Defence, Police,
              Paramilitary and other government recruitment examinations.
              Prepare with regular practice, discipline and proper guidance.
            </p>

            <div className="mt-8 flex flex-wrap gap-3">
              <a
                href="#academy"
                className="rounded-lg bg-[#ffc300] px-6 py-3.5 text-sm font-bold text-[#263d2d] transition hover:bg-[#ffda55]"
              >
                Explore Academy
              </a>

              <a
                href="/documents/dpa_catalog.pdf"
                download="DPA-Academy-Catalogue.pdf"
                className="rounded-lg border border-[#263d2d] bg-white px-6 py-3.5 text-sm font-bold text-[#263d2d] transition hover:bg-gray-50"
              >
                Download Catalogue ↓
              </a>
            </div>

            <p className="mt-7 text-sm font-bold tracking-wider text-[#8a6800]">
              ONE PURPOSE · ONE MISSION · ONE DREAM
            </p>
          </div>

          <div className="rounded-2xl border border-gray-200 bg-white p-6 sm:p-8">
            <p className="text-sm font-bold uppercase tracking-widest text-[#8a6800]">
              Our Purpose
            </p>

            <h2 className="mt-3 text-2xl font-black text-[#263d2d] sm:text-3xl">
              Train with Purpose
            </h2>

            <p className="mt-4 leading-7 text-gray-600">
              Focus on fitness, discipline and consistent physical
              preparation to move towards your recruitment goals.
            </p>

            <div className="mt-7 grid grid-cols-2 gap-3">
              {[
                "Physical Fitness",
                "Running Practice",
                "Discipline",
                "Expert Guidance",
              ].map((item) => (
                <div
                  key={item}
                  className="rounded-lg border border-gray-200 bg-white p-4"
                >
                  <span className="mb-3 block h-1 w-8 rounded-full bg-[#ffc300]" />
                  <p className="text-sm font-bold text-[#263d2d]">{item}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Academy */}
      <section
        id="academy"
        className="scroll-mt-28 border-t border-gray-100 bg-white px-4 py-16 sm:px-6 lg:px-8"
      >
        <div className="mx-auto max-w-7xl">
          <div className="max-w-3xl">
            <p className="text-sm font-bold uppercase tracking-widest text-[#8a6800]">
              About Our Academy
            </p>

            <h2 className="mt-3 text-3xl font-black text-[#263d2d] sm:text-4xl">
              Your Goal. Our Commitment.
            </h2>

            <p className="mt-5 leading-8 text-gray-600">
              Digha Physical Academy is a physical training academy
              located in Digha, Patna, Bihar. We focus on physical
              preparation for various government recruitment examinations
              through structured practice, discipline and guidance.
            </p>

            <p className="mt-4 leading-8 text-gray-600">
              Our objective is to help candidates improve their physical
              readiness through consistent practice and organized training.
            </p>
          </div>

          <div className="mt-10 grid gap-5 md:grid-cols-3">
            {academyHighlights.map((item) => (
              <article
                key={item.number}
                className="rounded-xl border border-gray-200 bg-white p-6 transition hover:border-[#ffc300]"
              >
                <p className="text-3xl font-black text-[#ffc300]">
                  {item.number}
                </p>

                <h3 className="mt-4 text-xl font-bold text-[#263d2d]">
                  {item.title}
                </h3>

                <p className="mt-3 text-sm leading-7 text-gray-600">
                  {item.description}
                </p>
              </article>
            ))}
          </div>

          <div className="mt-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {[
              "Regular Practice",
              "Disciplined Routine",
              "Expert Guidance",
              "Goal-Oriented Training",
            ].map((item) => (
              <div
                key={item}
                className="flex items-center gap-3 rounded-lg border border-gray-200 bg-white p-4"
              >
                <span className="font-black text-[#b58b00]">✓</span>
                <span className="text-sm font-semibold text-[#263d2d]">
                  {item}
                </span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Training */}
      <section
        id="training"
        className="scroll-mt-28 border-t border-gray-100 bg-white px-4 py-16 sm:px-6 lg:px-8"
      >
        <div className="mx-auto grid max-w-7xl gap-12 lg:grid-cols-2">
          <div>
            <p className="text-sm font-bold uppercase tracking-widest text-[#8a6800]">
              Our Training Approach
            </p>

            <h2 className="mt-3 text-3xl font-black text-[#263d2d] sm:text-4xl">
              Build Your Physical Readiness
            </h2>

            <p className="mt-5 leading-8 text-gray-600">
              Consistent practice, discipline and proper guidance are
              important for physical preparation and performance. Our
              approach focuses on helping candidates develop fitness
              through regular training.
            </p>

            <a
              href="tel:7061370400"
              className="mt-7 inline-flex rounded-lg bg-[#ffc300] px-6 py-3.5 text-sm font-bold text-[#263d2d] transition hover:bg-[#ffda55]"
            >
              Contact Academy
            </a>
          </div>

          <div className="rounded-xl border border-gray-200 bg-white p-6 sm:p-8">
            <h3 className="text-xl font-black text-[#263d2d]">
              Training Areas
            </h3>

            <div className="mt-6 grid gap-4 sm:grid-cols-2">
              {trainingAreas.map((item) => (
                <div key={item} className="flex items-start gap-3">
                  <span className="mt-1 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#ffc300] text-xs font-black text-[#263d2d]">
                    ✓
                  </span>

                  <p className="text-sm font-semibold leading-6 text-gray-700">
                    {item}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Documents */}
      <section
        id="documents"
        className="scroll-mt-28 border-t border-gray-100 bg-white px-4 py-16 sm:px-6 lg:px-8"
      >
        <div className="mx-auto max-w-7xl">
          <div className="max-w-3xl">
            <p className="text-sm font-bold uppercase tracking-widest text-[#8a6800]">
              Resources & Information
            </p>

            <h2 className="mt-3 text-3xl font-black text-[#263d2d] sm:text-4xl">
              Academy Documents
            </h2>

            <p className="mt-4 leading-7 text-gray-600">
              View and download the academy catalogue, training programme
              and examination information. These documents are publicly
              accessible to all website visitors.
            </p>
          </div>

          <div className="mt-9 grid gap-5 md:grid-cols-3">
            {documents.map((document) => (
              <article
                key={document.number}
                className="flex flex-col rounded-xl border border-gray-200 bg-white p-6 transition hover:border-[#ffc300]"
              >
                <div className="flex items-center justify-between">
                  <span className="flex h-12 w-12 items-center justify-center rounded-lg bg-[#fff5cc] text-sm font-black text-[#263d2d]">
                    PDF
                  </span>

                  <span className="text-xs font-bold tracking-widest text-gray-400">
                    DOCUMENT {document.number}
                  </span>
                </div>

                <h3 className="mt-5 text-lg font-black text-[#263d2d]">
                  {document.title}
                </h3>

                <p className="mt-3 flex-1 text-sm leading-7 text-gray-600">
                  {document.description}
                </p>

                <div className="mt-6 flex flex-wrap gap-3">
                  <a
                    href={document.file}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="rounded-lg border border-gray-300 px-4 py-3 text-sm font-bold text-[#263d2d] transition hover:bg-gray-50"
                  >
                    Preview PDF
                  </a>

                  <a
                    href={document.file}
                    download={document.downloadName}
                    className="rounded-lg bg-[#ffc300] px-4 py-3 text-sm font-bold text-[#263d2d] transition hover:bg-[#ffda55]"
                  >
                    {document.label} ↓
                  </a>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* Contact */}
      <section
        id="contact"
        className="scroll-mt-28 border-t border-gray-100 bg-white px-4 py-16 sm:px-6 lg:px-8"
      >
        <div className="mx-auto grid max-w-7xl gap-10 lg:grid-cols-2">
          <div>
            <p className="text-sm font-bold uppercase tracking-widest text-[#8a6800]">
              Get in Touch
            </p>

            <h2 className="mt-3 text-3xl font-black text-[#263d2d] sm:text-4xl">
              Start Preparing for Your Goal Today.
            </h2>

            <p className="mt-5 max-w-xl leading-8 text-gray-600">
              Contact the academy for information about training
              programmes, admissions and other academy-related enquiries.
            </p>

            <a
              href="tel:7061370400"
              className="mt-7 inline-flex rounded-lg bg-[#ffc300] px-6 py-3.5 text-sm font-bold text-[#263d2d] transition hover:bg-[#ffda55]"
            >
              Call +91 7061370400
            </a>
          </div>

          <div className="rounded-xl border border-gray-200 bg-white p-6 sm:p-8">
            <h3 className="text-xl font-black text-[#263d2d]">
              Academy Information
            </h3>

            <div className="mt-6 space-y-5">
              <div className="border-b border-gray-100 pb-4">
                <p className="text-xs font-bold uppercase tracking-widest text-gray-500">
                  Academy Name
                </p>
                <p className="mt-2 font-semibold text-[#263d2d]">
                  Digha Physical Academy
                </p>
              </div>

              <div className="border-b border-gray-100 pb-4">
                <p className="text-xs font-bold uppercase tracking-widest text-gray-500">
                  Address
                </p>
                <p className="mt-2 font-semibold leading-7 text-[#263d2d]">
                  C/O Vivek Kumar,
                  <br />
                  Makhdumpur Gate, Gate No. 88,
                  <br />
                  Digha, Patna, Bihar – 800011, India
                </p>
              </div>

              <div className="border-b border-gray-100 pb-4">
                <p className="text-xs font-bold uppercase tracking-widest text-gray-500">
                  Contact Number
                </p>
                <a
                  href="tel:7061370400"
                  className="mt-2 inline-block font-bold text-[#263d2d] hover:text-[#8a6800]"
                >
                  +91 7061370400
                </a>
              </div>

              <div className="border-b border-gray-100 pb-4">
                <p className="text-xs font-bold uppercase tracking-widest text-gray-500">
                  Founder & Trainer
                </p>
                <p className="mt-2 font-semibold text-[#263d2d]">
                  Vivek Kumar
                </p>
              </div>

              <div>
                <p className="text-xs font-bold uppercase tracking-widest text-gray-500">
                  Trainer
                </p>
                <p className="mt-2 font-semibold text-[#263d2d]">
                  Amit Kumar
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Admin Access */}
      <AdminAccess />

      <Footer />
    </main>
  );
}
