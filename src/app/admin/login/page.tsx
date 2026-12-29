
"use client";

import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";

export default function AdminLoginPage() {
  const router = useRouter();

  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (loading) return;

    setError("");

    if (!password.trim()) {
      setError("Please enter your admin password.");
      return;
    }

    setLoading(true);

    try {
      const response = await fetch("/api/admin/login", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        credentials: "same-origin",
        cache: "no-store",
        body: JSON.stringify({ password }),
      });

      const result = await response.json();

      if (!response.ok || !result.success) {
        setError(
          result.message || "Login failed. Please check your password."
        );
        return;
      }

      setPassword("");

      router.replace("/admin/dashboard");
      router.refresh();
    } catch {
      setError(
        "Unable to connect to the server. Please try again."
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="relative flex min-h-screen items-center justify-center overflow-hidden bg-[#263D2D] px-4 py-12">

      {/* Background Decoration */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -left-32 -top-32 h-80 w-80 rounded-full bg-[#FFC300]/10 blur-3xl"
      />

      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-32 -right-32 h-96 w-96 rounded-full bg-white/5 blur-3xl"
      />

      {/* Login Card */}
      <section className="relative w-full max-w-md rounded-3xl border border-white/10 bg-white p-7 shadow-2xl sm:p-10">

        {/* Academy Branding */}
        <div className="mb-9 text-center">

          <div className="mx-auto mb-5 flex h-20 w-20 items-center justify-center rounded-2xl bg-[#FFC300] text-2xl font-black tracking-tight text-[#263D2D] shadow-lg shadow-[#FFC300]/20">
            DPA
          </div>

          <p className="mb-2 text-xs font-bold uppercase tracking-[0.22em] text-[#8A6800]">
            Authorized Access
          </p>

          <h1 className="text-3xl font-black tracking-tight text-[#263D2D]">
            Admin Login
          </h1>

          <p className="mt-3 text-sm leading-6 text-gray-500">
            Digha Physical Academy Management Portal
          </p>

        </div>

        {/* Login Form */}
        <form
          onSubmit={handleSubmit}
          className="space-y-6"
          noValidate
        >

          {/* Password */}
          <div>

            <label
              htmlFor="admin-password"
              className="mb-2 block text-sm font-bold text-gray-700"
            >
              Admin Password
            </label>

            <div className="relative">

              <input
                id="admin-password"
                name="password"
                type={showPassword ? "text" : "password"}
                autoComplete="current-password"
                required
                maxLength={256}
                value={password}
                onChange={(event) => {
                  setPassword(event.target.value);
                  if (error) setError("");
                }}
                disabled={loading}
                placeholder="Enter your admin password"
                aria-invalid={Boolean(error)}
                aria-describedby={error ? "admin-login-error" : undefined}
                className="w-full rounded-xl border border-gray-300 bg-white px-4 py-4 pr-20 text-gray-900 outline-none transition placeholder:text-gray-400 focus:border-[#263D2D] focus:ring-4 focus:ring-[#263D2D]/10 disabled:cursor-not-allowed disabled:bg-gray-100"
              />

              <button
                type="button"
                onClick={() => setShowPassword((value) => !value)}
                disabled={loading}
                aria-label={
                  showPassword ? "Hide password" : "Show password"
                }
                className="absolute right-3 top-1/2 -translate-y-1/2 rounded-lg px-3 py-2 text-sm font-bold text-[#263D2D] transition hover:bg-[#263D2D]/5 disabled:opacity-50"
              >
                {showPassword ? "Hide" : "Show"}
              </button>

            </div>

          </div>

          {/* Error Message */}
          {error && (
            <div
              id="admin-login-error"
              role="alert"
              aria-live="polite"
              className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm leading-6 text-red-700"
            >
              {error}
            </div>
          )}

          {/* Submit Button */}
          <button
            type="submit"
            disabled={loading || !password}
            className="flex w-full items-center justify-center gap-3 rounded-xl bg-[#263D2D] px-5 py-4 font-bold text-white shadow-lg shadow-[#263D2D]/15 transition hover:bg-[#344F3A] hover:shadow-xl focus:outline-none focus:ring-4 focus:ring-[#263D2D]/20 disabled:cursor-not-allowed disabled:opacity-60"
          >

            {loading ? (
              <>
                <span
                  aria-hidden="true"
                  className="h-5 w-5 animate-spin rounded-full border-2 border-white/30 border-t-white"
                />
                Verifying Access...
              </>
            ) : (
              <>
                Unlock Dashboard

                <span aria-hidden="true" className="text-xl">
                  →
                </span>
              </>
            )}

          </button>

        </form>

        {/* Footer */}
        <div className="mt-9 border-t border-gray-100 pt-6 text-center">

          <p className="text-xs font-semibold tracking-wide text-gray-400">
            Digha Physical Academy
          </p>

          <p className="mt-2 text-[11px] text-gray-400">
            Private Management Portal · Authorized Access Only
          </p>

        </div>

      </section>

    </main>
  );
}
