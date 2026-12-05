import type { Metadata } from "next";
import Link from "next/link";
import { C2Layout } from "@/components/concepts/c2/C2Layout";

export const metadata: Metadata = {
  title: "Sign in free — The Field Guide",
  robots: { index: false },
};

export default function Concept2SignupPage() {
  return (
    <C2Layout activeNav="signup">
      <div className="mx-auto max-w-md px-5 py-16 sm:px-8">
        <h1 className="c2-display text-3xl font-bold text-[var(--c2-ink)] sm:text-4xl">
          Keep planning with a free account
        </h1>
        <p className="mt-3 text-base leading-relaxed text-[var(--c2-body)]">
          Save your conversations and hand off bookings to a Riva advisor whenever you like.
        </p>

        <form action="#" className="mt-8 space-y-5 rounded-3xl bg-[var(--c2-surface)] p-6 sm:p-8">
          <label className="block space-y-2 text-sm font-semibold text-[var(--c2-ink)]">
            <span>Your email</span>
            <input
              type="email"
              required
              placeholder="you@example.com"
              className="min-h-[48px] w-full rounded-full border border-[var(--c2-border)] bg-[var(--c2-bg)] px-5 text-base text-[var(--c2-ink)] outline-none focus:border-[var(--c2-forest)]"
            />
          </label>
          <button
            type="submit"
            className="min-h-[48px] w-full rounded-full bg-[var(--c2-forest)] px-6 py-3 text-base font-semibold text-white transition hover:opacity-90"
          >
            Continue free
          </button>
          <p className="text-center text-sm text-[var(--c2-muted)]">
            Free · No card needed · Sign-in preview
          </p>
        </form>

        <p className="mt-6 text-center text-sm font-semibold">
          <Link
            href="/concepts/2/guides/europe/italy/rome"
            className="inline-flex min-h-[44px] items-center text-[var(--c2-forest)] underline underline-offset-4"
          >
            ← Back to the Rome guide
          </Link>
        </p>
      </div>
    </C2Layout>
  );
}
