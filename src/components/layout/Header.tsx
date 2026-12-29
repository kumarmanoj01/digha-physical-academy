"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";

const navigation = [
  { label: "Home", href: "/#home" },
  { label: "About", href: "/about" },
  { label: "Programs", href: "/programs" },
  { label: "Training", href: "/#training" },
  { label: "Admission", href: "/admission" },
  { label: "Results & Gallery", href: "/results-gallery" },
  { label: "FAQs", href: "/faq" },
  { label: "Contact", href: "/contact" },
];

export default function Header() {
  const [menuOpen, setMenuOpen] = useState(false);

  const linkClass =
    "block rounded-lg px-4 py-3 text-sm font-semibold text-[#263d2d] transition hover:bg-[#ffc300]/15 hover:text-[#8a6800]";

  return (
    <header className="sticky top-0 z-50 border-b border-gray-200 bg-white/95 shadow-sm backdrop-blur-md">
      {/* Main Header */}
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-3 sm:px-6 lg:px-8">
        {/* Logo */}
        <Link
          href="/#home"
          aria-label="Digha Physical Academy Home"
          onClick={() => setMenuOpen(false)}
          className="flex min-w-0 shrink-0 items-center gap-2.5"
        >
          <Image
            src="/logos/dpa_logo.png"
            alt="Digha Physical Academy Logo"
            width={60}
            height={60}
            priority
            className="h-11 w-11 shrink-0 object-contain sm:h-14 sm:w-14"
          />

          <span className="min-w-0">
            <span className="block whitespace-nowrap text-[11px] font-black tracking-normal text-[#263d2d] sm:text-base">
              DIGHA PHYSICAL ACADEMY
            </span>

            <span className="mt-1 block text-[10px] text-gray-500 sm:text-xs">
              Digha, Patna, Bihar
            </span>
          </span>
        </Link>

        {/* Desktop Navigation */}
        <nav
          aria-label="Main navigation"
          className="hidden items-center gap-5 text-sm font-semibold lg:flex"
        >
          {navigation.map((item) => (
            <Link
              key={item.label}
              href={item.href}
              className="shrink-0 transition hover:text-[#8a6800]"
            >
              {item.label}
            </Link>
          ))}
        </nav>

        {/* Header Actions */}
        <div className="flex shrink-0 items-center gap-2">
          <a
            href="tel:7061370400"
            className="hidden rounded-lg bg-[#ffc300] px-4 py-2.5 text-sm font-bold text-[#263d2d] transition hover:bg-[#ffda55] sm:inline-flex"
          >
            Call Academy
          </a>

          {/* Mobile Menu Button */}
          <button
            type="button"
            aria-label={
              menuOpen ? "Close navigation menu" : "Open navigation menu"
            }
            aria-expanded={menuOpen}
            aria-controls="mobile-navigation"
            onClick={() => setMenuOpen(!menuOpen)}
            className="flex h-10 w-10 items-center justify-center rounded-lg border border-gray-200 text-[#263d2d] transition hover:bg-[#ffc300]/15 lg:hidden"
          >
            {menuOpen ? (
              <svg
                viewBox="0 0 24 24"
                fill="none"
                className="h-6 w-6"
                stroke="currentColor"
                strokeWidth="2"
              >
                <path
                  d="m6 6 12 12M18 6 6 18"
                  strokeLinecap="round"
                />
              </svg>
            ) : (
              <svg
                viewBox="0 0 24 24"
                fill="none"
                className="h-6 w-6"
                stroke="currentColor"
                strokeWidth="2"
              >
                <path
                  d="M4 7h16M4 12h16M4 17h16"
                  strokeLinecap="round"
                />
              </svg>
            )}
          </button>
        </div>
      </div>

      {/* Mobile Overlay */}
      {menuOpen && (
        <button
          type="button"
          aria-label="Close navigation menu"
          onClick={() => setMenuOpen(false)}
          className="fixed inset-0 z-40 bg-black/50 lg:hidden"
        />
      )}

      {/* Mobile Navigation Drawer */}
      <aside
        id="mobile-navigation"
        aria-label="Mobile navigation"
        aria-hidden={!menuOpen}
        className={`fixed right-0 top-0 z-50 flex h-dvh w-[min(82vw,340px)] flex-col border-l border-gray-200 bg-white shadow-2xl transition-transform duration-300 ease-in-out lg:hidden ${
          menuOpen ? "translate-x-0" : "translate-x-full"
        }`}
      >
        {/* Drawer Header */}
        <div className="flex items-center justify-between border-b border-gray-100 px-5 py-4">
          <Link
            href="/#home"
            onClick={() => setMenuOpen(false)}
            tabIndex={menuOpen ? 0 : -1}
            className="flex items-center gap-2"
          >
            <Image
              src="/logos/dpa_logo.png"
              alt="DPA Logo"
              width={42}
              height={42}
              className="h-10 w-10 object-contain"
            />

            <span className="text-xs font-black tracking-normal text-[#263d2d]">
              DIGHA PHYSICAL ACADEMY
            </span>
          </Link>

          <button
            type="button"
            aria-label="Close menu"
            onClick={() => setMenuOpen(false)}
            tabIndex={menuOpen ? 0 : -1}
            className="flex h-9 w-9 items-center justify-center rounded-lg text-gray-600 transition hover:bg-gray-100"
          >
            <svg
              viewBox="0 0 24 24"
              fill="none"
              className="h-5 w-5"
              stroke="currentColor"
              strokeWidth="2"
            >
              <path
                d="m6 6 12 12M18 6 6 18"
                strokeLinecap="round"
              />
            </svg>
          </button>
        </div>

        {/* Drawer Navigation */}
        <nav className="flex-1 overflow-y-auto px-4 py-5">
          <p className="mb-3 px-4 text-[10px] font-bold uppercase tracking-[0.18em] text-gray-400">
            Main Menu
          </p>

          {navigation.map((item) => (
            <Link
              key={item.label}
              href={item.href}
              onClick={() => setMenuOpen(false)}
              tabIndex={menuOpen ? 0 : -1}
              className={linkClass}
            >
              {item.label}
            </Link>
          ))}
        </nav>

        {/* Drawer Footer */}
        <div className="border-t border-gray-100 p-5">
          <a
            href="tel:7061370400"
            tabIndex={menuOpen ? 0 : -1}
            className="flex w-full items-center justify-center rounded-xl bg-[#ffc300] px-5 py-3 font-bold text-[#263d2d] transition hover:bg-[#ffda55]"
          >
            Call Academy - 7061370400
          </a>

          <p className="mt-3 text-center text-xs text-gray-500">
            Digha, Patna, Bihar
          </p>
        </div>
      </aside>
    </header>
  );
}