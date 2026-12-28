
"use client";

import Image from "next/image";
import Link from "next/link";

export default function Header() {
  const linkClass =
    "shrink-0 transition hover:text-[#b58b00]";

  return (
    <header className="sticky top-0 z-50 border-b border-gray-200 bg-white">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3 sm:px-6 lg:px-8">
        <Link
          href="/#home"
          aria-label="Digha Physical Academy Home"
          className="-ml-2 flex shrink-0 items-center gap-3"
        >
          <Image
            src="/logos/dpa_logo.png"
            alt="Digha Physical Academy Logo"
            width={60}
            height={60}
            priority
            className="h-12 w-12 object-contain sm:h-14 sm:w-14"
          />

          <span>
            <span className="block text-xs font-black tracking-wide sm:text-base">
              DIGHA PHYSICAL ACADEMY
            </span>
            <span className="mt-1 block text-[10px] text-gray-500 sm:text-xs">
              Digha, Patna, Bihar
            </span>
          </span>
        </Link>

        <nav
          aria-label="Main navigation"
          className="hidden items-center gap-5 text-sm font-semibold lg:flex"
        >
          <Link href="/#home" className={linkClass}>Home</Link>
          <Link href="/#academy" className={linkClass}>Academy</Link>
          <Link href="/about" className={linkClass}>About</Link>
          <Link href="/programs" className={linkClass}>Programs</Link>
          <Link href="/#training" className={linkClass}>Training</Link>
          <Link href="/admission" className={linkClass}>Admission</Link>
          <Link href="/results-gallery" className={linkClass}>
            Results & Gallery
          </Link>
          <Link href="/#documents" className={linkClass}>Documents</Link>
          <Link href="/#contact" className={linkClass}>Contact</Link>
        </nav>

        <a
          href="tel:7061370400"
          className="shrink-0 rounded-lg bg-[#ffc300] px-3 py-2.5 text-xs font-bold text-[#263d2d] transition hover:bg-[#ffda55] sm:px-4 sm:text-sm"
        >
          Call Academy
        </a>
      </div>

      <nav
        aria-label="Mobile navigation"
        className="flex gap-6 overflow-x-auto border-t border-gray-100 px-4 py-3 text-xs font-semibold lg:hidden"
      >
        <Link href="/#home" className={linkClass}>Home</Link>
        <Link href="/#academy" className={linkClass}>Academy</Link>
        <Link href="/about" className={linkClass}>About</Link>
        <Link href="/programs" className={linkClass}>Programs</Link>
        <Link href="/#training" className={linkClass}>Training</Link>
        <Link href="/admission" className={linkClass}>Admission</Link>
        <Link href="/results-gallery" className={linkClass}>
          Results & Gallery
        </Link>
        <Link href="/#documents" className={linkClass}>Documents</Link>
        <Link href="/#contact" className={linkClass}>Contact</Link>
      </nav>
    </header>
  );
}
