
"use client";

import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";

export default function AdminAccess() {
  const router = useRouter();

  const [open, setOpen] = useState(false);
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setLoading(true);

    try {
      const response = await fetch("/api/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "same-origin",
        body: JSON.stringify({ password }),
      });

      const result = await response.json();

      if (!response.ok || !result.success) {
        setError(result.message || "Incorrect password.");
        return;
      }

      setPassword("");
      setOpen(false);
      router.push("/admin/dashboard");
      router.refresh();
    } catch {
      setError("Unable to connect. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <>
      <section className="border-t border-gray-100 bg-[#fafbf9] px-4 py-12 sm:px-6">
        <div className="mx-auto max-w-7xl">
          <button
            type="button"
            onClick={() => {
              setError("");
              setOpen(true);
            }}
            className="group w-full rounded-2xl border border-gray-200 bg-white p-5 text-left transition hover:border-[#ffc300] hover:shadow-md sm:p-7"
            aria-label="Open academy admin access"
          >
            <div className="flex flex-wrap items-center justify-between gap-5">
              <div>
                <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#8a6800]">
                  Authorized Access
                </p>
                <h2 className="mt-2 text-xl font-black text-[#263d2d] sm:text-2xl">
                  Academy Overview
                </h2>
                <p className="mt-2 text-sm text-gray-500">
                  Click to access the private academy dashboard.
                </p>
              </div>

              <div className="flex items-center gap-4">
                <svg
                  viewBox="0 0 180 75"
                  className="h-16 w-36"
                  aria-hidden="true"
                >
                  {[25, 43, 34, 57, 45, 68, 53, 72].map((height, index) => (
                    <rect
                      key={index}
                      x={5 + index * 22}
                      y={73 - height}
                      width="13"
                      height={height}
                      rx="3"
                      fill="#D9A900"
                    />
                  ))}
                  <path
                    d="M0 74 H180"
                    stroke="#263d2d"
                    strokeOpacity=".2"
                  />
                </svg>

                <span className="flex h-11 w-11 items-center justify-center rounded-full bg-[#ffc300] text-xl font-bold text-[#263d2d] transition group-hover:translate-x-1">
                  →
                </span>
              </div>
            </div>
          </button>
        </div>
      </section>

      {open && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center bg-black/60 px-4 py-6 backdrop-blur-sm"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) {
              setOpen(false);
            }
          }}
        >
          <section
            role="dialog"
            aria-modal="true"
            aria-labelledby="admin-modal-title"
            className="w-full max-w-sm rounded-2xl bg-white p-7 shadow-2xl"
          >
            <div className="mb-6 flex items-center justify-between">
              <div>
                <p className="text-xs font-bold uppercase tracking-widest text-[#8a6800]">
                  DPA Authorized Access
                </p>
                <h2
                  id="admin-modal-title"
                  className="mt-2 text-2xl font-black text-[#263d2d]"
                >
                  Admin Access
                </h2>
              </div>

              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label="Close"
                className="rounded-full px-3 py-2 text-xl text-gray-500 hover:bg-gray-100"
              >
                ×
              </button>
            </div>

            <form onSubmit={handleSubmit}>
              <label
                htmlFor="dpa-admin-password"
                className="mb-2 block text-sm font-semibold text-gray-700"
              >
                Enter Password
              </label>

              <div className="relative">
                <input
                  id="dpa-admin-password"
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  autoComplete="current-password"
                  required
                  maxLength={256}
                  autoFocus
                  placeholder="Enter admin password"
                  className="w-full rounded-lg border border-gray-300 px-4 py-3 pr-16 text-gray-900 outline-none focus:border-[#263d2d] focus:ring-2 focus:ring-[#263d2d]/20"
                />

                <button
                  type="button"
                  onClick={() => setShowPassword((value) => !value)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-sm font-semibold text-[#263d2d]"
                >
                  {showPassword ? "Hide" : "Show"}
                </button>
              </div>

              {error && (
                <p
                  role="alert"
                  className="mt-4 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700"
                >
                  {error}
                </p>
              )}

              <button
                type="submit"
                disabled={loading}
                className="mt-5 w-full rounded-lg bg-[#263d2d] px-4 py-3 font-bold text-white transition hover:bg-[#344f3a] disabled:opacity-60"
              >
                {loading ? "Verifying..." : "Unlock Dashboard"}
              </button>
            </form>

            <p className="mt-5 text-center text-xs text-gray-400">
              Digha Physical Academy · Private Access
            </p>
          </section>
        </div>
      )}
    </>
  );
}
