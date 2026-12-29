
'use client';

import { useState, type FormEvent } from 'react';
import Header from '@/components/layout/Header';
import Footer from '@/components/layout/Footer';

export default function AdmissionPage() {
  const [loading, setLoading] = useState(false);
  const [status, setStatus] = useState('');
  const [isError, setIsError] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    setLoading(true);
    setStatus('');
    setIsError(false);

    const form = event.currentTarget;
    const formData = new FormData(form);

    const payload = {
      fullName: formData.get('fullName'),
      email: formData.get('email'),
      phone: formData.get('phone'),
      course: formData.get('course'),
      message: formData.get('message'),
      website: formData.get('website'),
    };

    try {
      const response = await fetch('/api/registration', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(
          result?.error?.message ||
            'Registration could not be submitted. Please try again.'
        );
      }

      setStatus(
        'Your registration has been submitted successfully. The academy will contact you.'
      );
      form.reset();
    } catch (error) {
      setIsError(true);
      setStatus(
        error instanceof Error
          ? error.message
          : 'Something went wrong. Please try again later.'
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
          <div className="mb-10 text-center">
            <p className="mb-3 text-sm font-bold uppercase tracking-[0.2em] text-[#8a6800]">
              Digha Physical Academy
            </p>

            <h1 className="text-3xl font-black text-[#263d2d] sm:text-5xl">
              Admission Registration
            </h1>

            <p className="mx-auto mt-4 max-w-2xl text-sm leading-7 text-gray-600 sm:text-base">
              Submit your details to express your interest in joining our academy.
              Our team will contact you regarding the next steps.
            </p>
          </div>

          <div className="grid overflow-hidden rounded-2xl border border-[#e3e8df] bg-white shadow-sm md:grid-cols-[0.85fr_1.15fr]">
            <section className="bg-[#263d2d] p-7 text-white sm:p-10">
              <p className="text-sm font-bold uppercase tracking-widest text-[#ffc300]">
                Join DPA
              </p>

              <h2 className="mt-4 text-2xl font-black leading-tight sm:text-3xl">
                Start Your Training Journey
              </h2>

              <p className="mt-5 text-sm leading-7 text-gray-200">
                Share your details and tell us which training programme you
                are interested in. The academy team will get in touch with you.
              </p>

              <div className="mt-10 space-y-5 border-t border-white/20 pt-7">
                <div>
                  <p className="text-xs font-bold uppercase tracking-wider text-[#ffc300]">
                    Academy
                  </p>
                  <p className="mt-1 text-sm">Digha Physical Academy</p>
                </div>

                <div>
                  <p className="text-xs font-bold uppercase tracking-wider text-[#ffc300]">
                    Location
                  </p>
                  <p className="mt-1 text-sm leading-6">
                    Makhdumpur Gate, Gate No. 88,
                    Digha, Patna, Bihar 800011, India
                  </p>
                </div>

                <div>
                  <p className="text-xs font-bold uppercase tracking-wider text-[#ffc300]">
                    Contact
                  </p>
                  <a
                    href="tel:7061370400"
                    className="mt-1 inline-block text-sm font-semibold hover:text-[#ffc300]"
                  >
                    7061370400
                  </a>
                </div>
              </div>
            </section>

            <section className="p-6 sm:p-10">
              <h2 className="text-xl font-bold text-[#263d2d]">
                Registration Form
              </h2>

              <p className="mt-2 text-sm text-gray-500">
                Fields marked with * are required.
              </p>

              <form onSubmit={handleSubmit} className="mt-7 space-y-5">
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
                    placeholder="Enter your 10-digit mobile number"
                    className="w-full rounded-lg border border-gray-300 px-4 py-3 text-sm outline-none transition focus:border-[#8a6800] focus:ring-2 focus:ring-[#8a6800]/20"
                  />
                </div>

                <div>
                  <label
                    htmlFor="course"
                    className="mb-2 block text-sm font-semibold text-gray-700"
                  >
                    Interested Training / Course *
                  </label>

                  <select
                    id="course"
                    name="course"
                    required
                    defaultValue=""
                    className="w-full rounded-lg border border-gray-300 bg-white px-4 py-3 text-sm outline-none transition focus:border-[#8a6800] focus:ring-2 focus:ring-[#8a6800]/20"
                  >
                    <option value="" disabled>
                      Select your interested training / course
                    </option>

                    <optgroup label="Bihar Police">
                      <option value="Bihar Police Constable">Bihar Police Constable</option>
                      <option value="Bihar Police SI / Daroga">Bihar Police SI / Daroga</option>
                      <option value="Bihar Home Guard">Bihar Home Guard</option>
                    </optgroup>

                    <optgroup label="Indian Army & Defence">
                      <option value="Indian Army - Agniveer GD">Indian Army â€“ Agniveer GD</option>
                      <option value="Indian Army - Technical / Clerk / Tradesman">
                        Indian Army â€“ Technical / Clerk / Tradesman
                      </option>
                      <option value="Defence Preparation">General Defence Preparation</option>
                      <option value="Indian Navy">Indian Navy</option>
                      <option value="Indian Air Force">Indian Air Force</option>
                      <option value="Indian Coast Guard">Indian Coast Guard</option>
                    </optgroup>

                    <optgroup label="Central Armed Police Forces">
                      <option value="SSC GD">SSC GD</option>
                      <option value="SSC CPO">SSC CPO</option>
                      <option value="BSF / CRPF / CISF">BSF / CRPF / CISF</option>
                      <option value="ITBP / SSB / Assam Rifles">ITBP / SSB / Assam Rifles</option>
                    </optgroup>

                    <optgroup label="Railway">
                      <option value="RPF - Railway Protection Force">
                        RPF â€“ Railway Protection Force
                      </option>
                      <option value="Railway Group D">Railway Group D</option>
                    </optgroup>

                    <optgroup label="Other Recruitment">
                      <option value="Other State Police">Other State Police</option>
                      <option value="Other Government Recruitment">
                        Other Government Recruitment
                      </option>
                    </optgroup>
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="message"
                    className="mb-2 block text-sm font-semibold text-gray-700"
                  >
                    Additional Message
                  </label>
                  <textarea
                    id="message"
                    name="message"
                    rows={4}
                    maxLength={1000}
                    placeholder="Any questions or additional information (optional)"
                    className="w-full resize-y rounded-lg border border-gray-300 px-4 py-3 text-sm outline-none transition focus:border-[#8a6800] focus:ring-2 focus:ring-[#8a6800]/20"
                  />
                </div>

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

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full rounded-lg bg-[#ffc300] px-6 py-3.5 text-sm font-black text-[#263d2d] transition hover:bg-[#ffda55] disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {loading ? 'Submitting...' : 'Submit Registration'}
                </button>

                <p className="text-center text-xs leading-5 text-gray-500">
                  By submitting this form, you are requesting the academy
                  to contact you about your registration.
                </p>
              </form>
            </section>
          </div>
        </div>
      </main>

      <Footer />
    </>
  );
}

