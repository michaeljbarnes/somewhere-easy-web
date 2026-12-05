"use client";

import Link from "next/link";
import { Suspense, useState } from "react";
import { useSearchParams } from "next/navigation";
import { TRAVELER_TYPE_LABELS } from "@/lib/types";
import { MONTH_LONG } from "@/lib/content";
import { usePrefs } from "@/components/Prefs";
import { useC2Brief } from "@/components/concepts/c2/C2BriefContext";

function C2SignupInner() {
  const params = useSearchParams();
  const mode = params.get("mode");
  const { traveler, month, pins } = useC2Brief();
  const { airport } = usePrefs();
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState<"idle" | "saved">("idle");

  return (
    <div className="mx-auto grid max-w-3xl gap-6 py-6 md:grid-cols-5">
      {/* Live Brief Summary Card */}
      <div className="rounded-2xl border border-[var(--c2-accent)]/30 bg-[var(--c2-accent-soft)]/55 p-6 md:col-span-2">
        <span className="text-xs font-semibold uppercase tracking-wider text-[var(--c2-accent-ink)]">
          Saved with your account
        </span>
        <h2 className="c2-editorial mt-1 text-2xl text-[var(--c2-ink)]">Your calibrated brief</h2>
        <dl className="mt-4 space-y-2.5 text-xs">
          <div>
            <dt className="text-[var(--c2-muted)]">Traveler type</dt>
            <dd className="font-semibold text-[var(--c2-ink)]">{TRAVELER_TYPE_LABELS[traveler]}</dd>
          </div>
          <div>
            <dt className="text-[var(--c2-muted)]">Timing &amp; departure</dt>
            <dd className="font-semibold text-[var(--c2-ink)]">
              {month !== null ? MONTH_LONG[month] : "Any month"} · {airport}
            </dd>
          </div>
          <div>
            <dt className="text-[var(--c2-muted)]">Pinned ideas ({pins.length})</dt>
            <dd className="mt-1 flex flex-wrap gap-1">
              {pins.length > 0 ? (
                pins.map((p) => (
                  <span key={p.id} className="rounded-full bg-white px-2 py-0.5 font-medium text-[var(--c2-ink)]">
                    {p.label}
                  </span>
                ))
              ) : (
                <span className="text-[var(--c2-muted)]">Ready to pin cities, neighborhoods &amp; sights</span>
              )}
            </dd>
          </div>
        </dl>
      </div>

      {/* Form Card */}
      <div className="rounded-2xl border border-[var(--c2-border)] bg-[var(--c2-surface)] p-6 md:col-span-3">
        <h1 className="c2-editorial text-3xl text-[var(--c2-ink)]">
          {mode === "login" ? "Sign back in" : "Save your brief & keep chatting free"}
        </h1>
        <p className="mt-1.5 text-sm text-[var(--c2-muted)]">
          Unlimited planner conversations, synced preferences across devices, and optional handoff to a Riva advisor
          when you are ready to book.
        </p>

        {status === "saved" ? (
          <div className="mt-5 space-y-3 rounded-xl bg-[var(--c2-accent-soft)] p-4 text-sm">
            <div className="font-semibold text-[var(--c2-accent-ink)]">Brief saved (preview)</div>
            <p className="text-xs text-[var(--c2-ink)]">
              Sign-in lands in the next build. Your calibrated profile for <strong>{email}</strong> stays active in this
              browser right now.
            </p>
            <Link
              href="/concepts/2/guides/europe/italy/rome"
              className="inline-block rounded-xl bg-[var(--c2-ink)] px-4 py-2 text-xs font-semibold text-white"
            >
              Back to Rome guide →
            </Link>
          </div>
        ) : (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (email.trim()) setStatus("saved");
            }}
            className="mt-5 space-y-3.5"
          >
            <label className="block space-y-1 text-xs font-medium text-[var(--c2-muted)]">
              <span>Email</span>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="w-full rounded-xl border border-[var(--c2-border)] bg-[var(--c2-bg)] px-3.5 py-2.5 text-base text-[var(--c2-ink)] sm:text-sm"
              />
            </label>
            <button
              type="submit"
              className="w-full rounded-xl bg-[var(--c2-accent)] px-4 py-3 text-sm font-semibold text-white hover:bg-[var(--c2-accent-hover)]"
            >
              {mode === "login" ? "Continue" : "Save brief free"}
            </button>
            <p className="text-center text-xs text-[var(--c2-muted)]">Free forever · No credit card needed.</p>
          </form>
        )}
      </div>
    </div>
  );
}

export default function Concept2SignupPage() {
  return (
    <Suspense fallback={<div className="py-12 text-center text-sm text-[var(--c2-muted)]">Loading…</div>}>
      <C2SignupInner />
    </Suspense>
  );
}
