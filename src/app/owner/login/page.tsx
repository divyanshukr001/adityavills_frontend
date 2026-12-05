"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, Lock, ShieldCheck } from "lucide-react";

export default function OwnerLoginPage() {
  const router = useRouter();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setSubmitting(true);

    try {
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/auth/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, password }),
      });

      const data = await res.json();
      if (!res.ok) {
        setError(data?.error || "Invalid credentials");
        setSubmitting(false);
        return;
      }

      router.replace("/owner");
      router.refresh();
    } catch {
      setError("Network error while signing in. Please try again.");
      setSubmitting(false);
    }
  };

  return (
    <div className="flex min-h-screen flex-col justify-center bg-ivory px-4 py-12">
      <div className="mx-auto w-full max-w-md">
        <Link
          href="/"
          className="mb-6 inline-flex items-center gap-2 text-sm font-medium text-slate-olive hover:text-forest"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Back to ADITYA VILLAS</span>
        </Link>

        <div className="rounded-3xl border border-sand bg-white p-6 sm:p-8 shadow-sm">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-forest text-gold-light">
              <ShieldCheck className="h-5 w-5" />
            </div>
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-gold-deep">
                ADITYA VILLAS
              </p>
              <h1 className="font-serif text-2xl font-semibold text-forest">
                Owner Dashboard Sign In
              </h1>
            </div>
          </div>

          <p className="mt-4 text-sm text-slate-olive">
            Sign in with your authorized owner credentials to manage rooms, tariffs,
            photos, offers, and live website content.
          </p>

          {error && (
            <div
              role="alert"
              className="mt-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800"
            >
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            <div>
              <label
                htmlFor="owner-username"
                className="block text-xs font-semibold uppercase tracking-wider text-forest"
              >
                Username
              </label>
              <input
                id="owner-username"
                type="text"
                autoComplete="username"
                required
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="Enter owner username"
                className="mt-1.5 w-full min-h-[46px] rounded-xl border border-sand bg-ivory/60 px-4 text-sm text-forest outline-none transition focus:border-gold focus:bg-white"
              />
            </div>

            <div>
              <label
                htmlFor="owner-password"
                className="block text-xs font-semibold uppercase tracking-wider text-forest"
              >
                Password
              </label>
              <input
                id="owner-password"
                type="password"
                autoComplete="current-password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter owner password"
                className="mt-1.5 w-full min-h-[46px] rounded-xl border border-sand bg-ivory/60 px-4 text-sm text-forest outline-none transition focus:border-gold focus:bg-white"
              />
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-full bg-forest px-6 text-sm font-semibold text-ivory transition hover:bg-forest-soft disabled:opacity-60"
            >
              <Lock className="h-4 w-4 text-gold-light" />
              <span>{submitting ? "Signing In..." : "Access Owner Dashboard"}</span>
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
