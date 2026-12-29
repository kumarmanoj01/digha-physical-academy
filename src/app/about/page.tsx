import type { Metadata } from "next";
import Header from "../../components/layout/Header";
import Footer from "../../components/layout/Footer";

export const metadata: Metadata = {
  title: "About Us",
  description:
    "Learn about Digha Physical Academy, its trainers, training approach and commitment to physical fitness and discipline in Patna.",
};

const highlights = [
  {
    number: "01",
    title: "Physical Training",
    description:
      "Guided physical training focused on fitness, stamina and overall physical development.",
  },
  {
    number: "02",
    title: "Discipline",
    description:
      "Encouraging consistency, dedication, responsibility and a disciplined approach.",
  },
  {
    number: "03",
    title: "Guidance",
    description:
      "Training support and guidance to help students work towards their preparation goals.",
  },
];

export default function AboutPage() {
  return (
    <>
      <Header />

      <main className="min-h-screen bg-white text-[#263d2d]">
        {/* Page Hero */}
        <section className="bg-[#263d2d] px-4 py-20 text-white sm:px-6 lg:px-8">
          <div className="mx-auto max-w-7xl">
            <p className="mb-4 text-sm font-bold uppercase tracking-[0.2em] text-[#ffc300]">
              About Our Academy
            </p>

            <h1 className="max-w-3xl text-4xl font-black leading-tight sm:text-5xl lg:text-6xl">
              Welcome to Digha Physical Academy
            </h1>

            <p className="mt-6 max-w-2xl text-base leading-8 text-gray-200 sm:text-lg">
              Building fitness, discipline and confidence through guided
              physical training in Digha, Patna, Bihar.
            </p>
          </div>
        </section>

        {/* Introduction */}
        <section className="px-4 py-16 sm:px-6 lg:px-8 lg:py-20">
          <div className="mx-auto grid max-w-7xl gap-12 lg:grid-cols-2 lg:items-center">
            <div>
              <p className="text-sm font-bold uppercase tracking-widest text-[#8a6800]">
                Who We Are
              </p>

              <h2 className="mt-3 text-3xl font-black sm:text-4xl">
                About Our Academy
              </h2>

              <div className="mt-6 space-y-4 leading-8 text-gray-600">
                <p>
                  Digha Physical Academy is based in Digha, Patna, Bihar. The
                  academy focuses on physical training, fitness, discipline
                  and guided preparation.
                </p>

                <p>
                  We believe that regular practice, dedication and proper
                  guidance are important parts of physical development.
                </p>

                <p>
                  Our aim is to provide students with a disciplined training
                  environment where they can work consistently towards their
                  goals.
                </p>
              </div>
            </div>

            <div className="rounded-2xl border border-gray-200 bg-[#f8f8f4] p-8 sm:p-10">
              <p className="text-sm font-bold uppercase tracking-widest text-[#8a6800]">
                Our Approach
              </p>

              <h3 className="mt-4 text-2xl font-black">
                Fitness with Discipline
              </h3>

              <p className="mt-4 leading-8 text-gray-600">
                We emphasize consistent effort, physical fitness, discipline
                and guidance. Every training journey starts with commitment
                and grows through regular practice.
              </p>

              <div className="mt-8 h-1.5 w-20 rounded-full bg-[#ffc300]" />
            </div>
          </div>
        </section>

        {/* Core Values */}
        <section className="bg-[#f8f8f4] px-4 py-16 sm:px-6 lg:px-8 lg:py-20">
          <div className="mx-auto max-w-7xl">
            <div className="max-w-2xl">
              <p className="text-sm font-bold uppercase tracking-widest text-[#8a6800]">
                What Matters to Us
              </p>

              <h2 className="mt-3 text-3xl font-black sm:text-4xl">
                Our Training Principles
              </h2>
            </div>

            <div className="mt-10 grid gap-6 md:grid-cols-3">
              {highlights.map((item) => (
                <article
                  key={item.number}
                  className="rounded-2xl border border-gray-200 bg-white p-7"
                >
                  <span className="text-sm font-black text-[#b58b00]">
                    {item.number}
                  </span>

                  <h3 className="mt-5 text-xl font-black">{item.title}</h3>

                  <p className="mt-3 leading-7 text-gray-600">
                    {item.description}
                  </p>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* Team */}
        <section className="px-4 py-16 sm:px-6 lg:px-8 lg:py-20">
          <div className="mx-auto max-w-7xl">
            <div className="text-center">
              <p className="text-sm font-bold uppercase tracking-widest text-[#8a6800]">
                Our Team
              </p>

              <h2 className="mt-3 text-3xl font-black sm:text-4xl">
                Leadership and Training
              </h2>

              <p className="mx-auto mt-4 max-w-2xl leading-7 text-gray-600">
                The people guiding the academy and its training activities.
              </p>
            </div>

            <div className="mx-auto mt-10 grid max-w-3xl gap-6 sm:grid-cols-2">
              <article className="rounded-2xl border border-gray-200 p-8 text-center">
                <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-[#263d2d] text-xl font-black text-[#ffc300]">
                  VK
                </div>

                <h3 className="mt-5 text-xl font-black">Vivek Kumar</h3>

                <p className="mt-2 text-sm font-semibold text-[#8a6800]">
                  Founder & Trainer
                </p>

                <p className="mt-4 text-sm leading-7 text-gray-600">
                  Leading the academy and guiding its training activities.
                </p>
              </article>

              <article className="rounded-2xl border border-gray-200 p-8 text-center">
                <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-[#263d2d] text-xl font-black text-[#ffc300]">
                  AK
                </div>

                <h3 className="mt-5 text-xl font-black">Amit Kumar</h3>

                <p className="mt-2 text-sm font-semibold text-[#8a6800]">
                  Trainer
                </p>

                <p className="mt-4 text-sm leading-7 text-gray-600">
                  Supporting physical training activities at the academy.
                </p>
              </article>
            </div>
          </div>
        </section>

        {/* Contact CTA */}
        <section className="bg-[#263d2d] px-4 py-14 text-center text-white sm:px-6 lg:px-8">
          <div className="mx-auto max-w-3xl">
            <h2 className="text-3xl font-black sm:text-4xl">
              Get in Touch with Our Academy
            </h2>

            <p className="mt-4 leading-7 text-gray-200">
              Contact Digha Physical Academy for information about training
              and admission.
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
