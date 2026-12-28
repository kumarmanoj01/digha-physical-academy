
import Image from "next/image";
import type { Metadata } from "next";
import Header from "../../components/layout/Header";
import Footer from "../../components/layout/Footer";

export const metadata: Metadata = {
  title: "Results & Gallery",
  description:
    "View BDA student selection results and academy gallery photos shared with Digha Physical Academy.",
};

const resultImages = [
  "r1.webp",
  "r2.webp",
  "r3.webp",
  "r4.webp",
  "r5.webp",
  "r6.webp",
  "r7.webp",
  "r8.webp",
  "r9.webp",
  "r10.webp",
  "r11.webp",
  "r12.webp",
];

const galleryImages = [
  "g1.webp",
  "g2.webp",
  "g3.webp",
  "g4.webp",
  "g5.webp",
];

function PhotoGrid({
  images,
  folder,
  label,
}: {
  images: string[];
  folder: "results" | "gallery";
  label: string;
}) {
  return (
    <div className="mt-10 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
      {images.map((image, index) => (
        <article
          key={image}
          className="overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm transition hover:-translate-y-1 hover:shadow-lg"
        >
          <div className="relative aspect-[4/3] bg-[#f8f8f4]">
            <Image
              src={`/images/${folder}/${image}`}
              alt={`${label} ${index + 1}`}
              fill
              sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
              className="object-contain"
            />
          </div>
          <div className="border-t border-gray-100 px-5 py-4">
            <p className="text-sm font-bold text-[#263d2d]">
              {label} {index + 1}
            </p>
          </div>
        </article>
      ))}
    </div>
  );
}

export default function ResultsGalleryPage() {
  return (
    <>
      <Header />

      <main className="min-h-screen bg-white text-[#263d2d]">
        <section className="bg-[#263d2d] px-4 py-20 text-white sm:px-6 lg:px-8">
          <div className="mx-auto max-w-7xl">
            <p className="mb-4 text-sm font-bold uppercase tracking-[0.2em] text-[#ffc300]">
              Achievements & Activities
            </p>

            <h1 className="max-w-3xl text-4xl font-black leading-tight sm:text-5xl lg:text-6xl">
              Results & Gallery
            </h1>

            <p className="mt-6 max-w-2xl text-base leading-8 text-gray-200 sm:text-lg">
              Selection achievements and photographs shared for
              Digha Physical Academy.
            </p>

            <div className="mt-8 flex flex-wrap gap-4">
              <a
                href="#results"
                className="rounded-lg bg-[#ffc300] px-6 py-3 font-bold text-[#263d2d] transition hover:bg-[#ffda55]"
              >
                View Results
              </a>

              <a
                href="#gallery"
                className="rounded-lg border border-white/40 px-6 py-3 font-bold text-white transition hover:bg-white/10"
              >
                View Gallery
              </a>
            </div>
          </div>
        </section>

        <section
          id="results"
          className="scroll-mt-28 px-4 py-16 sm:px-6 lg:px-8 lg:py-20"
        >
          <div className="mx-auto max-w-7xl">
            <p className="text-sm font-bold uppercase tracking-widest text-[#526b3d]">
              Student Achievements
            </p>

            <h2 className="mt-3 text-3xl font-black sm:text-4xl">
              BDA Student Selection Results
            </h2>

            <p className="mt-4 max-w-3xl leading-7 text-gray-600">
              The following photographs have been shared as selection-related
              achievements of BDA students.
            </p>

            <PhotoGrid
              images={resultImages}
              folder="results"
              label="Selection Result"
            />
          </div>
        </section>

        <section
          id="gallery"
          className="scroll-mt-28 bg-[#f8f8f4] px-4 py-16 sm:px-6 lg:px-8 lg:py-20"
        >
          <div className="mx-auto max-w-7xl">
            <p className="text-sm font-bold uppercase tracking-widest text-[#526b3d]">
              Photo Collection
            </p>

            <h2 className="mt-3 text-3xl font-black sm:text-4xl">
              Academy Gallery
            </h2>

            <p className="mt-4 max-w-3xl leading-7 text-gray-600">
              Photographs shared for the academy gallery.
            </p>

            <PhotoGrid
              images={galleryImages}
              folder="gallery"
              label="Gallery Photo"
            />
          </div>
        </section>

        <section className="px-4 py-16 text-center sm:px-6 lg:px-8">
          <div className="mx-auto max-w-3xl">
            <h2 className="text-3xl font-black sm:text-4xl">
              Interested in Joining?
            </h2>

            <p className="mt-4 leading-7 text-gray-600">
              Contact Digha Physical Academy for information about
              available training programs and admission.
            </p>

            <a
              href="/admission"
              className="mt-8 inline-flex rounded-lg bg-[#ffc300] px-7 py-3 font-bold text-[#263d2d] transition hover:bg-[#ffda55]"
            >
              Admission Registration
            </a>
          </div>
        </section>
      </main>

      <Footer />
    </>
  );
}
