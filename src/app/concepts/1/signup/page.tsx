"use client";

import Link from "next/link";
import { Suspense, useState } from "react";
import { useSearchParams } from "next/navigation";

function SignupContent() {
  const params = useSearchParams();
  const dest = params.get("destination");
  const mode = params.get("mode");
  const [email, setEmail] = useState("");
  const [withRiva, setWithRiva] = useState(false);
  const [status, setStatus] = useState<"idle" | "saved">("idle");

  return (
    <div className="mx-auto max-w-xl py-8">
      <div className="border border-[var(--c1-rule-strong)] bg-[var(--c1-surface)] p-6 sm:p-8">
        <div className="c1-mono text-[11px] uppercase tracking-widest text-[var(--c1-accent)]">
          Somewhere Easy · Reader Folio
        </div>
        <h1 className="c1-serif mt-2 text-3xl font-normal sm:text-4xl">
          {mode === "login" ? "Return to your folio" : "Keep planning with a free account"}
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-[var(--c1-muted)]">
          {dest
            ? `Your ${dest.charAt(0).toUpperCase() + dest.slice(1)} conversation and notes stay right where you left them.`
            : "Your first chat is always free. A free folio lets you keep chatting across cities, save comparisons, and review trips."}
        </p>

        {status === "saved" ? (
          <div className="mt-6 space-y-4 border-l-2 border-[var(--c1-teal)] bg-[var(--c1-teal-soft)]/50 p-4">
            <div className="c1-serif text-xl font-medium text-[var(--c1-ink)]">Folio reserved (preview)</div>
            <p className="text-sm text-[var(--c1-muted)]">
              Account sign-in is wired up in the next milestone. We noted <strong>{email}</strong>
              {withRiva ? " with optional Riva advisor handoff enabled" : ""}.
            </p>
            <Link
              href={
                dest === "london"
                  ? "/concepts/1/guides/europe/united-kingdom/london"
                  : dest === "italy"
                    ? "/concepts/1/guides/europe/italy"
                    : dest
                      ? "/concepts/1/guides/europe/italy/rome"
                      : "/concepts/1"
              }
              className="inline-block bg-[var(--c1-ink)] px-4 py-2 text-xs font-medium text-white hover:bg-[var(--c1-accent)]"
            >
              Return to guide →
            </Link>
          </div>
        ) : (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (email.trim()) setStatus("saved");
            }}
            className="mt-6 space-y-4"
          >
            <label className="block space-y-1.5 text-sm">
              <span className="c1-mono block text-[11px] uppercase tracking-wider text-[var(--c1-muted)]">
                Email address
              </span>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="w-full border border-[var(--c1-rule-strong)] bg-[var(--c1-bg)] px-3.5 py-2.5 text-base sm:text-sm"
              />
            </label>

            <label className="flex items-start gap-2.5 text-xs text-[var(--c1-muted)]">
              <input
                type="checkbox"
                checked={withRiva}
                onChange={(e) => setWithRiva(e.target.checked)}
                className="mt-0.5 accent-[var(--c1-accent)]"
              />
              <span>
                Let a Riva travel advisor help book hotels or timed entries if I request it later (never automatic).
              </span>
            </label>

            <button
              type="submit"
              className="w-full bg-[var(--c1-accent)] px-4 py-3 text-sm font-medium text-white hover:bg-[var(--c1-accent-hover)]"
            >
              {mode === "login" ? "Send sign-in link" : "Create free folio"}
            </button>

            <p className="c1-mono text-center text-[11px] text-[var(--c1-muted)]">
              Free forever · No credit card · Sample preview build
            </p>
          </form>
        )}
      </div>
    </div>
  );
}

export default function Concept1SignupPage() {
  return (
    <Suspense fallback={<div className="py-12 text-center text-sm text-[var(--c1-muted)]">Loading…</div>}>
      <SignupContent />
    </Suspense>
  );
}
