import type { Metadata } from "next";
import Header from "../../components/layout/Header";
import Footer from "../../components/layout/Footer";

export const metadata: Metadata = {
  title: "Programs & Training",
  description:
    "Explore physical training programs and guided preparation at Digha Physical Academy, Patna.",
};

const programs = [
  {
    number: "01",
    title: "Physical Fitness Training",
    description:
      "Guided physical activities focused on general fitness, stamina and physical development.",
    features: ["Regular practice", "Fitness development", "Trainer guidance"],
  },
  {
    number: "02",
    title: "Running & Endurance",
    description:
      "Training activities designed to develop running ability, endurance and consistency.",
    features: ["Running practice", "Endurance development", "Progress guidance"],
  },
  {
    number: "03",
    title: "Physical Preparation",
    description:
      "Structured physical preparation with an emphasis on discipline and regular practice.",
    features: ["Physical activities", "Consistent training", "Guided preparation"],
  },
];

export default function ProgramsPage() {
  return (
    <>
      <Header />

      <main className="min-h-screen bg-white text-[#263d2d]">
        <section className="bg-[#263d2d] px-4 py-20 text-white sm:px-6 lg:px-8">
          <div className="mx-auto max-w-7xl">
            <p className="mb-4 text-sm font-bold uppercase tracking-[0.2em] text-[#ffc300]">
              Programs & Training
            </p>
            <h1 className="max-w-3xl text-4xl font-black leading-tight sm:text-5xl lg:text-6xl">
              Build Fitness Through Consistent Practice
            </h1>
            <p className="mt-6 max-w-2xl text-base leading-8 text-gray-200 sm:text-lg">
              Explore physical training activities and guided preparation at
              Digha Physical Academy, Digha, Patna.
            </p>
          </div>
        </section>

        <section className="px-4 py-16 sm:px-6 lg:px-8 lg:py-20">
          <div className="mx-auto max-w-7xl">
            <div className="max-w-2xl">
              <p className="text-sm font-bold uppercase tracking-widest text-[#8a6800]">
                Our Training
              </p>
              <h2 className="mt-3 text-3xl font-black sm:text-4xl">
                Training Programs
              </h2>
              <p className="mt-4 leading-7 text-gray-600">
                Our training approach emphasizes regular practice, physical
                fitness, discipline and trainer guidance.
              </p>
            </div>

            <div className="mt-10 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {programs.map((program) => (
                <article
                  key={program.number}
                  className="rounded-2xl border border-gray-200 bg-white p-7 shadow-sm transition hover:-translate-y-1 hover:shadow-lg"
                >
                  <span className="text-sm font-black text-[#b58b00]">
                    {program.number}
                  </span>
                  <h3 className="mt-5 text-xl font-black">
                    {program.title}
                  </h3>
                  <p className="mt-4 leading-7 text-gray-600">
                    {program.description}
                  </p>
                  <ul className="mt-6 space-y-3">
                    {program.features.map((feature) => (
                      <li
                        key={feature}
                        className="flex items-center gap-2 text-sm text-gray-700"
                      >
                        <span className="h-2 w-2 rounded-full bg-[#ffc300]" />
                        {feature}
                      </li>
                    ))}
                  </ul>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section className="bg-[#f8f8f4] px-4 py-16 text-center sm:px-6 lg:px-8">
          <div className="mx-auto max-w-3xl">
            <h2 className="text-3xl font-black sm:text-4xl">
              Interested in Training?
            </h2>
            <p className="mt-4 leading-7 text-gray-600">
              Contact Digha Physical Academy for information about available
              training programs and admission.
            </p>
            <a
              href="tel:7061370400"
              className="mt-8 inline-flex rounded-lg bg-[#ffc300] px-7 py-3 font-bold text-[#263d2d] transition hover:bg-[#ffda55]"
            >
              Call 7061370400
            </a>
          </div>
        </section>
      </main>

      <Footer />
    </>
  );
}
