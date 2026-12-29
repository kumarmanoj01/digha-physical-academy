import Image from "next/image";
import Link from "next/link";

const externalLinks = [
  {
    label: "Google Maps",
    href: "https://share.google/ldf5VjFfxIXRsw2VW",
  },
  {
    label: "YouTube",
    href: "https://www.youtube.com/channel/UC6MwzArdlTcJcHkomqFTbxw",
  },
  {
    label: "Facebook",
    href: "https://www.facebook.com/ajit.kumar.310450/videos/digha-physical-academy-patna-biharpolice-physicaltraining/2192293075011192/",
  },
  {
    label: "Justdial",
    href: "https://www.justdial.com/Patna/Digha-Physical-Academy-Dighaghat/0612PX612-X612-250705133352-Y9Y9_BZDET",
  },
];

export default function Footer() {
  return (
    <footer className="mt-auto border-t border-[#263d2d]/10 bg-[#f8f9f5]">
      <div className="mx-auto grid max-w-7xl gap-9 px-5 py-10 sm:grid-cols-2 sm:px-6 lg:grid-cols-4 lg:px-8">
        {/* Academy */}
        <div>
          <Link href="/#home" className="inline-flex items-center gap-3">
            <Image
              src="/logos/dpa_logo.png"
              alt="Digha Physical Academy Logo"
              width={54}
              height={54}
              className="h-12 w-12 object-contain"
            />
            <span>
              <span className="block text-sm font-black tracking-normal text-[#263d2d]">
                DIGHA PHYSICAL ACADEMY
              </span>
              <span className="mt-1 block text-xs text-gray-500">
                Digha, Patna, Bihar
              </span>
            </span>
          </Link>

          <p className="mt-4 max-w-sm text-sm leading-6 text-gray-600">
            Building discipline, fitness and confidence through structured
            physical training and dedicated guidance.
          </p>
        </div>

        {/* Quick Links */}
        <div>
          <h2 className="mb-4 text-sm font-extrabold text-[#263d2d]">
            Quick Links
          </h2>

          <div className="grid grid-cols-2 gap-x-4 gap-y-3 text-sm text-gray-600">
            <Link href="/about" className="transition-colors hover:text-[#8a6800]">
              About
            </Link>
            <Link href="/programs" className="transition-colors hover:text-[#8a6800]">
              Programs
            </Link>
            <Link href="/admission" className="transition-colors hover:text-[#8a6800]">
              Admission
            </Link>
            <Link href="/results-gallery" className="transition-colors hover:text-[#8a6800]">
              Results &amp; Gallery
            </Link>
            <Link href="/faq" className="transition-colors hover:text-[#8a6800]">
              FAQs
            </Link>
            <Link href="/contact" className="transition-colors hover:text-[#8a6800]">
              Contact Us
            </Link>
          </div>
        </div>

        {/* Contact */}
        <div>
          <h2 className="mb-4 text-sm font-extrabold text-[#263d2d]">
            Contact Academy
          </h2>

          <p className="text-sm leading-7 text-gray-600">
            Digha Physical Academy
            <br />
            Bajitpur, Digha Ghat,
            <br />
            Patna, Bihar 800011
          </p>

          <a
            href="tel:7061370400"
            className="mt-3 inline-block text-sm font-semibold text-[#263d2d] transition-colors hover:text-[#8a6800]"
          >
            Call: 7061370400
          </a>

          <a
            href="https://share.google/ldf5VjFfxIXRsw2VW"
            target="_blank"
            rel="noopener noreferrer"
            className="mt-2 block text-sm font-semibold text-[#263d2d] transition-colors hover:text-[#8a6800]"
          >
            Get Directions
          </a>
        </div>

        {/* Connect */}
        <div>
          <h2 className="mb-4 text-sm font-extrabold text-[#263d2d]">
            Connect With DPA
          </h2>

          <div className="flex flex-col items-start gap-3 text-sm text-gray-600">
            {externalLinks.map((item) => (
              <a
                key={item.label}
                href={item.href}
                target="_blank"
                rel="noopener noreferrer"
                className="font-medium transition-colors hover:text-[#8a6800]"
              >
                {item.label}
              </a>
            ))}
          </div>
        </div>
      </div>

      {/* Copyright */}
      <div className="border-t border-[#263d2d]/10">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-3 px-5 py-5 text-center sm:flex-row sm:px-6 lg:px-8">
          <p className="text-xs text-gray-500">
            © {new Date().getFullYear()} Digha Physical Academy. All rights
            reserved.
          </p>

          <Link
            href="/#home"
            className="text-xs font-semibold text-gray-500 transition-colors hover:text-[#8a6800]"
          >
            Back to Top ↑
          </Link>
        </div>
      </div>
    </footer>
  );
}