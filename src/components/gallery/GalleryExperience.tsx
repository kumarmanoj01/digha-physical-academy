"use client";

import Image from "next/image";
import { useCallback, useEffect, useState } from "react";

type Photo = {
  src: string;
  title: string;
  category: "results" | "gallery";
};

const photos: Photo[] = [
  ...Array.from({ length: 12 }, (_, index) => ({
    src: `/images/results/r${index + 1}.webp`,
    title: `Student Selection Result ${index + 1}`,
    category: "results" as const,
  })),
  ...Array.from({ length: 5 }, (_, index) => ({
    src: `/images/gallery/g${index + 1}.webp`,
    title: `Academy Gallery ${index + 1}`,
    category: "gallery" as const,
  })),
];

const filters = [
  { label: "All Photos", value: "all" },
  { label: "Results", value: "results" },
  { label: "Academy Gallery", value: "gallery" },
] as const;

type Filter = (typeof filters)[number]["value"];

export default function GalleryExperience() {
  const [filter, setFilter] = useState<Filter>("all");
  const [activeIndex, setActiveIndex] = useState<number | null>(null);

  const filteredPhotos = photos.filter(
    (photo) => filter === "all" || photo.category === filter,
  );

  const activePhoto =
    activeIndex === null ? null : filteredPhotos[activeIndex];

  const closeLightbox = useCallback(() => {
    setActiveIndex(null);
  }, []);

  const showPrevious = useCallback(() => {
    setActiveIndex((current) => {
      if (current === null || filteredPhotos.length === 0) return null;
      return (current - 1 + filteredPhotos.length) % filteredPhotos.length;
    });
  }, [filteredPhotos.length]);

  const showNext = useCallback(() => {
    setActiveIndex((current) => {
      if (current === null || filteredPhotos.length === 0) return null;
      return (current + 1) % filteredPhotos.length;
    });
  }, [filteredPhotos.length]);

  useEffect(() => {
    if (activeIndex === null) return;

    const previousOverflow = document.body.style.overflow;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") closeLightbox();
      if (event.key === "ArrowLeft") showPrevious();
      if (event.key === "ArrowRight") showNext();
    };

    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", handleKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [activeIndex, closeLightbox, showNext, showPrevious]);

  return (
    <>
      {/* Gallery Hero */}
      <section className="relative overflow-hidden bg-[#263d2d] px-4 py-16 text-white sm:py-20">
        <div className="pointer-events-none absolute -right-24 -top-24 h-80 w-80 rounded-full bg-[#ffc300]/10 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-32 -left-20 h-72 w-72 rounded-full bg-white/5 blur-3xl" />

        <div className="relative mx-auto max-w-7xl">
          <p className="mb-4 text-sm font-bold uppercase tracking-[0.2em] text-[#ffc300]">
            Digha Physical Academy
          </p>

          <h1 className="max-w-3xl text-4xl font-black leading-tight sm:text-5xl lg:text-6xl">
            Results & Academy Gallery
          </h1>

          <p className="mt-5 max-w-2xl text-base leading-7 text-white/80 sm:text-lg">
            हमारी academy के students की उपलब्धियों और academy की गतिविधियों
            की कुछ photos देखें।
          </p>

          <div className="mt-8 flex flex-wrap gap-3 text-sm font-semibold text-white/80">
            <span className="rounded-full border border-white/20 bg-white/10 px-4 py-2">
              12 Student Results
            </span>
            <span className="rounded-full border border-white/20 bg-white/10 px-4 py-2">
              5 Academy Photos
            </span>
          </div>
        </div>
      </section>

      {/* Gallery Grid */}
      <section className="bg-[#f8f8f3] px-4 py-14 sm:py-16">
        <div className="mx-auto max-w-7xl">
          <div className="mb-7 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <p className="text-sm font-bold uppercase tracking-widest text-[#9b7700]">
                Our Moments
              </p>
              <h2 className="mt-2 text-3xl font-black text-[#263d2d] sm:text-4xl">
                Explore Our Gallery
              </h2>
              <p className="mt-2 text-sm text-gray-500">
                Achievements, activities and academy moments.
              </p>
            </div>

            <p className="text-sm font-semibold text-gray-500">
              Showing {filteredPhotos.length} Photos
            </p>
          </div>

          {/* Filters */}
          <div className="mb-8 flex flex-wrap gap-2">
            {filters.map((item) => {
              const selected = filter === item.value;

              return (
                <button
                  key={item.value}
                  type="button"
                  onClick={() => { setActiveIndex(null); setFilter(item.value); }}
                  aria-pressed={selected}
                  className={`rounded-full px-5 py-2.5 text-sm font-bold transition ${
                    selected
                      ? "bg-[#263d2d] text-white shadow-md"
                      : "border border-gray-200 bg-white text-gray-700 hover:border-[#263d2d] hover:text-[#263d2d]"
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </div>

          {/* Equal-sized photo cards */}
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {filteredPhotos.map((photo, index) => (
              <button
                key={photo.src}
                type="button"
                onClick={() => setActiveIndex(index)}
                aria-label={`View ${photo.title}`}
                className="group overflow-hidden rounded-2xl border border-gray-200 bg-white text-left shadow-sm transition duration-300 hover:-translate-y-1 hover:border-[#ffc300] hover:shadow-xl focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#263d2d]"
              >
                <div
                  className={`relative aspect-[4/5] w-full overflow-hidden ${
                    photo.category === "results"
                      ? "bg-white p-3"
                      : "bg-gray-100"
                  }`}
                >
                  <Image
                    src={photo.src}
                    alt={photo.title}
                    fill
                    sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                    className={`transition duration-500 group-hover:scale-[1.04] ${
                      photo.category === "results"
                        ? "object-contain"
                        : "object-cover"
                    }`}
                  />

                  <div className="absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-transparent opacity-0 transition duration-300 group-hover:opacity-100" />

                  <span className="absolute bottom-4 right-4 translate-y-2 rounded-full bg-[#ffc300] px-4 py-2 text-xs font-extrabold text-[#263d2d] opacity-0 shadow-lg transition duration-300 group-hover:translate-y-0 group-hover:opacity-100">
                    View Photo ↗
                  </span>
                </div>

                <div className="flex min-h-[64px] items-center justify-between gap-3 px-4 py-3">
                  <span className="text-sm font-bold text-[#263d2d]">
                    {photo.title}
                  </span>
                  <span className="shrink-0 text-xs font-semibold text-[#9b7700]">
                    View →
                  </span>
                </div>
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Admission CTA */}
      <section className="bg-[#f8f8f3] px-4 pb-14">
        <div className="mx-auto max-w-4xl overflow-hidden rounded-3xl bg-[#263d2d] px-6 py-10 text-center text-white sm:px-12 sm:py-14">
          <p className="text-sm font-bold uppercase tracking-widest text-[#ffc300]">
            Start Your Journey
          </p>

          <h2 className="mt-3 text-3xl font-black sm:text-4xl">
            आपका लक्ष्य, हमारी तैयारी
          </h2>

          <p className="mx-auto mt-4 max-w-xl text-sm leading-7 text-white/80 sm:text-base">
            Digha Physical Academy के साथ अपनी तैयारी की शुरुआत करें।
          </p>

          <a
            href="/admission"
            className="mt-7 inline-flex rounded-xl bg-[#ffc300] px-7 py-3.5 font-extrabold text-[#263d2d] transition hover:bg-yellow-400"
          >
            Admission Enquiry
          </a>
        </div>
      </section>

      {/* Cinematic Fullscreen Viewer */}
      {activePhoto && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center bg-[#050807]/95 p-3 backdrop-blur-md animate-in fade-in duration-200 sm:p-6"
          role="dialog"
          aria-modal="true"
          aria-label="Photo viewer"
          onClick={closeLightbox}
        >
          {/* Top controls */}
          <div className="absolute left-4 right-4 top-4 z-20 flex items-center justify-between sm:left-8 sm:right-8 sm:top-6">
            <div className="rounded-full border border-white/15 bg-white/10 px-4 py-2 text-xs font-semibold text-white/80 backdrop-blur">
              DIGHA PHYSICAL ACADEMY
            </div>

            <button
              type="button"
              onClick={closeLightbox}
              aria-label="Close photo viewer"
              className="flex h-11 w-11 items-center justify-center rounded-full border border-white/20 bg-white/10 text-2xl text-white transition hover:rotate-90 hover:bg-white/25"
            >
              ×
            </button>
          </div>

          {/* Previous */}
          {filteredPhotos.length > 1 && (
            <button
              type="button"
              onClick={(event) => {
                event.stopPropagation();
                showPrevious();
              }}
              aria-label="Previous photo"
              className="absolute left-2 top-1/2 z-20 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full border border-white/20 bg-white/10 text-3xl text-white transition hover:border-[#ffc300] hover:bg-[#ffc300] hover:text-[#263d2d] sm:left-6 sm:h-14 sm:w-14"
            >
              ‹
            </button>
          )}

          {/* Image */}
          <div
            className="relative flex max-h-[88vh] w-full max-w-6xl flex-col items-center justify-center pt-12"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="relative flex h-[72vh] w-full items-center justify-center overflow-hidden rounded-xl border border-white/10 bg-black/30 shadow-2xl sm:h-[78vh]">
              <Image
                key={activePhoto.src}
                src={activePhoto.src}
                alt={activePhoto.title}
                fill
                priority
                sizes="100vw"
                className="animate-in fade-in zoom-in-95 duration-300 object-contain p-1 sm:p-3"
              />
            </div>

            <div className="mt-4 flex w-full flex-wrap items-center justify-between gap-3 px-2">
              <div>
                <p className="text-sm font-bold text-white sm:text-base">
                  {activePhoto.title}
                </p>
                <p className="mt-1 text-xs text-white/50">
                  {activePhoto.category === "results"
                    ? "Student Selection Result"
                    : "Academy Gallery"}
                </p>
              </div>

              <span className="rounded-full border border-white/15 bg-white/10 px-4 py-2 text-xs font-bold tabular-nums text-white/80">
                {activeIndex! + 1} / {filteredPhotos.length}
              </span>
            </div>
          </div>

          {/* Next */}
          {filteredPhotos.length > 1 && (
            <button
              type="button"
              onClick={(event) => {
                event.stopPropagation();
                showNext();
              }}
              aria-label="Next photo"
              className="absolute right-2 top-1/2 z-20 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full border border-white/20 bg-white/10 text-3xl text-white transition hover:border-[#ffc300] hover:bg-[#ffc300] hover:text-[#263d2d] sm:right-6 sm:h-14 sm:w-14"
            >
              ›
            </button>
          )}

          <p className="absolute bottom-3 left-0 right-0 text-center text-[10px] font-semibold uppercase tracking-[0.2em] text-white/30">
            Use ← → to navigate · ESC to close
          </p>
        </div>
      )}
    </>
  );
}
