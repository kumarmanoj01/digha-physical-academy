'use client';

import { useState, type FormEvent } from 'react';
import Header from '@/components/layout/Header';
import Footer from '@/components/layout/Footer';

const academyLinks = [
  {
    label: 'YouTube',
    href: 'https://www.youtube.com/channel/UC6MwzArdlTcJcHkomqFTbxw',
  },
  {
    label: 'Facebook',
    href: 'https://www.facebook.com/ajit.kumar.310450/videos/digha-physical-academy-patna-biharpolice-physicaltraining/2192293075011192/',
  },
  {
    label: 'Justdial',
    href: 'https://www.justdial.com/Patna/Digha-Physical-Academy-Dighaghat/0612PX612-X612-250705133352-Y9Y9_BZDET',
  },
];

export default function ContactPage() {
  const [loading, setLoading] = useState(false);
  const [status, setStatus] = useState('');
  const [isError, setIsError] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (loading) return;

    const form = event.currentTarget;
    const formData = new FormData(form);

    const payload = {
      fullName: String(formData.get('fullName') || ''),
      email: String(formData.get('email') || ''),
      phone: String(formData.get('phone') || ''),
      subject: String(formData.get('subject') || ''),
      message: String(formData.get('message') || ''),
      website: String(formData.get('website') || ''),
    };

    setLoading(true);
    setStatus('');
    setIsError(false);

    try {
      const response = await fetch('/api/contact', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(payload),
      });

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(
          result?.error?.message ||
            'Your message could not be sent. Please try again.',
        );
      }

      setStatus(
        'Your message has been submitted successfully. The academy team will contact you.',
      );

      form.reset();
    } catch (error) {
      setIsError(true);

      setStatus(
        error instanceof Error
          ? error.message
          : 'Something went wrong. Please try again later.',
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <>
      <Header />

      <main className="min-h-screen bg-[#f7f8f5] px-4 py-12 sm:py-16">
        <div className="mx-auto max-w-6xl">

          {/* Page Heading */}
          <div className="mb-10 text-center">
            <p className="mb-3 text-sm font-bold uppercase tracking-[0.2em] text-[#8a6800]">
              Digha Physical Academy
            </p>

            <h1 className="text-3xl font-black text-[#263d2d] sm:text-5xl">
              Contact Us
            </h1>

            <p className="mx-auto mt-4 max-w-2xl text-sm leading-7 text-gray-600 sm:text-base">
              Have a question about our academy or training programmes?
              Send us a message and our team will get in touch with you.
            </p>
          </div>

          {/* Contact Information + Form */}
          <div className="grid overflow-hidden rounded-2xl border border-[#e3e8df] bg-white shadow-sm md:grid-cols-[0.85fr_1.15fr]">

            {/* Contact Information */}
            <section className="bg-[#263d2d] p-7 text-white sm:p-10">
              <p className="text-sm font-bold uppercase tracking-widest text-[#ffc300]">
                Get In Touch
              </p>

              <h2 className="mt-4 text-2xl font-black leading-tight sm:text-3xl">
                We Are Here To Help
              </h2>

              <p className="mt-5 text-sm leading-7 text-gray-200">
                Contact Digha Physical Academy for information about
                admission, training programmes, academy facilities and
                other enquiries.
              </p>

              <div className="mt-10 space-y-7 border-t border-white/20 pt-7">

                {/* Academy */}
                <div>
                  <p className="text-xs font-bold uppercase tracking-wider text-[#ffc300]">
                    Academy
                  </p>

                  <p className="mt-2 text-sm font-semibold">
                    Digha Physical Academy
                  </p>
                </div>

                {/* Address */}
                <div>
                  <p className="text-xs font-bold uppercase tracking-wider text-[#ffc300]">
                    Address
                  </p>

                  <p className="mt-2 text-sm leading-6 text-gray-200">
                    Bajitpur, Digha Ghat,
                    <br />
                    Patna, Bihar 800011, India
                  </p>
                </div>

                {/* Phone */}
                <div>
                  <p className="text-xs font-bold uppercase tracking-wider text-[#ffc300]">
                    Phone
                  </p>

                  <a
                    href="tel:7061370400"
                    className="mt-2 inline-block text-sm font-semibold transition hover:text-[#ffc300]"
                  >
                    7061370400
                  </a>
                </div>

                {/* Google Maps */}
                <div>
                  <p className="text-xs font-bold uppercase tracking-wider text-[#ffc300]">
                    Location
                  </p>

                  <a
                    href="https://share.google/ldf5VjFfxIXRsw2VW"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-2 inline-block text-sm font-semibold text-[#ffc300] underline underline-offset-4 hover:text-white"
                  >
                    Open Google Maps ↗
                  </a>
                </div>

                {/* Social and Business Profiles */}
                <div>
                  <p className="text-xs font-bold uppercase tracking-wider text-[#ffc300]">
                    Connect With DPA
                  </p>

                  <div className="mt-3 flex flex-col gap-3 text-sm">
                    {academyLinks.map((item) => (
                      <a
                        key={item.label}
                        href={item.href}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="font-semibold text-white transition hover:text-[#ffc300]"
                      >
                        {item.label} ↗
                      </a>
                    ))}
                  </div>
                </div>

              </div>
            </section>

            {/* Contact Form */}
            <section className="p-6 sm:p-10">
              <h2 className="text-xl font-bold text-[#263d2d]">
                Send Us A Message
              </h2>

              <p className="mt-2 text-sm text-gray-500">
                Fields marked with * are required.
              </p>

              <form
                onSubmit={handleSubmit}
                className="mt-7 space-y-5"
              >

                {/* Full Name */}
                <div>
                  <label
                    htmlFor="fullName"
                    className="mb-2 block text-sm font-semibold text-gray-700"
                  >
                    Full Name *
                  </label>

                  <input
                    id="fullName"
                    name="fullName"
                    type="text"
                    required
                    minLength={2}
                    maxLength={80}
                    autoComplete="name"
                    placeholder="Enter your full name"
                    className="w-full rounded-lg border border-gray-300 px-4 py-3 text-sm outline-none transition focus:border-[#8a6800] focus:ring-2 focus:ring-[#8a6800]/20"
                  />
                </div>

                {/* Email */}
                <div>
                  <label
                    htmlFor="email"
                    className="mb-2 block text-sm font-semibold text-gray-700"
                  >
                    Email Address *
                  </label>

                  <input
                    id="email"
                    name="email"
                    type="email"
                    required
                    maxLength={254}
                    autoComplete="email"
                    placeholder="you@example.com"
                    className="w-full rounded-lg border border-gray-300 px-4 py-3 text-sm outline-none transition focus:border-[#8a6800] focus:ring-2 focus:ring-[#8a6800]/20"
                  />
                </div>

                {/* Phone */}
                <div>
                  <label
                    htmlFor="phone"
                    className="mb-2 block text-sm font-semibold text-gray-700"
                  >
                    Mobile Number
                  </label>

                  <input
                    id="phone"
                    name="phone"
                    type="tel"
                    maxLength={16}
                    autoComplete="tel"
                    placeholder="Enter your mobile number"
                    className="w-full rounded-lg border border-gray-300 px-4 py-3 text-sm outline-none transition focus:border-[#8a6800] focus:ring-2 focus:ring-[#8a6800]/20"
                  />
                </div>

                {/* Subject */}
                <div>
                  <label
                    htmlFor="subject"
                    className="mb-2 block text-sm font-semibold text-gray-700"
                  >
                    Subject *
                  </label>

                  <input
                    id="subject"
                    name="subject"
                    type="text"
                    required
                    minLength={3}
                    maxLength={120}
                    placeholder="What is your enquiry about?"
                    className="w-full rounded-lg border border-gray-300 px-4 py-3 text-sm outline-none transition focus:border-[#8a6800] focus:ring-2 focus:ring-[#8a6800]/20"
                  />
                </div>

                {/* Message */}
                <div>
                  <label
                    htmlFor="message"
                    className="mb-2 block text-sm font-semibold text-gray-700"
                  >
                    Your Message *
                  </label>

                  <textarea
                    id="message"
                    name="message"
                    required
                    minLength={5}
                    maxLength={2000}
                    rows={5}
                    placeholder="Write your message here..."
                    className="w-full resize-y rounded-lg border border-gray-300 px-4 py-3 text-sm outline-none transition focus:border-[#8a6800] focus:ring-2 focus:ring-[#8a6800]/20"
                  />
                </div>

                {/* Honeypot */}
                <div
                  aria-hidden="true"
                  className="absolute -left-[10000px] h-px w-px overflow-hidden"
                >
                  <label htmlFor="website">Website</label>

                  <input
                    id="website"
                    name="website"
                    type="text"
                    tabIndex={-1}
                    autoComplete="off"
                  />
                </div>

                {/* Status */}
                {status && (
                  <div
                    role="status"
                    aria-live="polite"
                    className={`rounded-lg p-4 text-sm ${
                      isError
                        ? 'bg-red-50 text-red-700'
                        : 'bg-green-50 text-green-800'
                    }`}
                  >
                    {status}
                  </div>
                )}

                {/* Submit */}
                <button
                  type="submit"
                  disabled={loading}
                  className="w-full rounded-lg bg-[#ffc300] px-6 py-3.5 text-sm font-black text-[#263d2d] transition hover:bg-[#ffda55] disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {loading ? 'Sending...' : 'Send Message'}
                </button>

                <p className="text-center text-xs leading-5 text-gray-500">
                  By submitting this form, you are requesting the
                  academy to contact you regarding your enquiry.
                </p>

              </form>
            </section>
          </div>

          {/* Google Map */}
          <section className="mt-10 overflow-hidden rounded-2xl border border-[#e3e8df] bg-white shadow-sm">
            <div className="p-6">
              <h2 className="text-xl font-black text-[#263d2d]">
                Find Our Academy
              </h2>

              <p className="mt-2 text-sm text-gray-600">
                Bajitpur, Digha Ghat, Patna, Bihar 800011
              </p>
            </div>

            <iframe
              title="Digha Physical Academy Location"
              src="https://maps.google.com/maps?q=Bajitpur%2C%20Digha%20Ghat%2C%20Patna%2C%20Bihar%20800011&t=&z=15&ie=UTF8&iwloc=&output=embed"
              width="100%"
              height="380"
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
              className="block border-0"
            />
          </section>

        </div>
      </main>

      <Footer />
    </>
  );
}
