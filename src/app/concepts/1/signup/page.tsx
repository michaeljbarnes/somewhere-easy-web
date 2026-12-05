import type { Metadata } from "next";
import Link from "next/link";
import { C1Layout } from "@/components/concepts/c1/C1Layout";

export const metadata: Metadata = {
  title: "Sign in — The Sunday Supplement",
  robots: { index: false },
};

export default function Concept1SignupPage() {
  return (
    <C1Layout activeNav="signup">
      <div className="mx-auto max-w-md px-5 py-16 sm:px-8">
        <h1 className="c1-serif text-3xl font-semibold text-[var(--c1-ink)] sm:text-4xl">
          Keep planning with a free account
        </h1>
        <p className="mt-3 text-base leading-relaxed text-[var(--c1-muted)]">
          Save your trip conversations and hand off bookings to a Riva travel advisor whenever you&apos;re ready.
        </p>

        <form action="#" className="mt-8 space-y-5 border border-[var(--c1-rule)] bg-[var(--c1-surface)] p-6">
          <label className="c1-ui block space-y-2 text-sm font-medium text-[var(--c1-ink)]">
            <span>Email address</span>
            <input
              type="email"
              required
              placeholder="you@example.com"
              className="min-h-[48px] w-full border border-[var(--c1-rule)] bg-white px-4 text-base text-[var(--c1-ink)] outline-none focus:border-[var(--c1-accent)]"
            />
          </label>
          <button
            type="submit"
            className="c1-ui min-h-[48px] w-full bg-[var(--c1-accent)] px-5 py-3 text-sm font-medium text-white transition hover:opacity-90"
          >
            Continue free
          </button>
          <p className="c1-ui text-center text-sm text-[var(--c1-muted)]">
            Free · No card needed · Sign-in preview
          </p>
        </form>

        <p className="c1-ui mt-6 text-center text-sm">
          <Link
            href="/concepts/1/guides/europe/italy/rome"
            className="inline-flex min-h-[44px] items-center text-[var(--c1-accent)] underline underline-offset-4"
          >
            ← Back to the Rome guide
          </Link>
        </p>
      </div>
    </C1Layout>
  );
}
