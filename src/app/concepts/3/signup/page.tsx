"use client";

import Link from "next/link";
import { Suspense, useState } from "react";
import { useSearchParams } from "next/navigation";

function C3SignupInner() {
  const params = useSearchParams();
  const mode = params.get("mode");
  const dest = params.get("destination");
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState<"idle" | "saved">("idle");

  return (
    <div className="mx-auto max-w-lg py-8">
      <div className="rounded-2xl border border-[var(--c3-border-strong)] bg-[var(--c3-surface)] p-6 sm:p-8">
        <div className="c3-mono text-[11px] uppercase tracking-widest text-[var(--c3-accent)]">
          Atlas Folio · Free account
        </div>
        <h1 className="c3-serif mt-2 text-3xl font-normal sm:text-4xl">
          {mode === "login" ? "Open your saved folio" : "Keep your planning trail"}
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-[var(--c3-muted)]">
          Your first conversation is free. Sign up to save your {dest ?? "trip"} decisions across devices, continue
          chatting anytime, and optionally share a finished folio with a Riva advisor.
        </p>

        {status === "saved" ? (
          <div className="mt-6 space-y-3 rounded-xl bg-[var(--c3-sage-soft)] p-4 text-sm">
            <div className="font-medium text-[var(--c3-sage)]">Folio saved (preview)</div>
            <p className="text-xs text-[var(--c3-ink)]">
              Account login launches in the next build. Noted <strong>{email}</strong>.
            </p>
            <Link
              href="/concepts/3/guides/europe/italy/rome"
              className="inline-block rounded-full bg-[var(--c3-accent)] px-4 py-2 text-xs font-medium text-white"
            >
              Return to Rome folio →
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
            <label className="block space-y-1.5 text-xs">
              <span className="c3-mono uppercase tracking-wider text-[var(--c3-muted)]">Email</span>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="w-full rounded-xl border border-[var(--c3-border-strong)] bg-[var(--c3-bg)] px-4 py-2.5 text-base sm:text-sm"
              />
            </label>
            <button
              type="submit"
              className="w-full rounded-full bg-[var(--c3-accent)] px-5 py-3 text-sm font-medium text-white hover:bg-[var(--c3-accent-hover)]"
            >
              {mode === "login" ? "Sign in" : "Save my folio free"}
            </button>
            <p className="c3-mono text-center text-[11px] text-[var(--c3-muted)]">
              Free forever · No credit card · Sample preview
            </p>
          </form>
        )}
      </div>
    </div>
  );
}

export default function Concept3SignupPage() {
  return (
    <Suspense fallback={<div className="py-12 text-center text-sm text-[var(--c3-muted)]">Loading…</div>}>
      <C3SignupInner />
    </Suspense>
  );
}
