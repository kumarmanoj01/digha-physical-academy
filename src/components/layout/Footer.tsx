"use client";

import Image from "next/image";
import Link from "next/link";

export default function Footer() {
  return (
    <footer className="border-t border-gray-200 bg-white px-4 py-8 sm:px-6 lg:px-8">
      <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-5 sm:flex-row">
        <Link href="/#home" className="flex items-center gap-3">
          <Image
            src="/logos/dpa_logo.png"
            alt="Digha Physical Academy Logo"
            width={48}
            height={48}
            className="h-11 w-11 object-contain"
          />

          <span>
            <span className="block text-sm font-black text-[#263d2d]">
              DIGHA PHYSICAL ACADEMY
            </span>
            <span className="mt-1 block text-xs text-gray-500">
              Digha, Patna, Bihar
            </span>
          </span>
        </Link>

        <p className="text-center text-xs text-gray-500">
          © {new Date().getFullYear()} Digha Physical Academy. All rights reserved.
        </p>

        <Link
          href="/#home"
          className="text-sm font-bold text-[#263d2d] transition hover:text-[#526b3d]"
        >
          Back to Top ↑
        </Link>
      </div>
    </footer>
  );
}