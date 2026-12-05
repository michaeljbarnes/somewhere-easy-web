import type { Metadata } from "next";
import Link from "next/link";
import { C3Layout } from "@/components/concepts/c3/C3Layout";

export const metadata: Metadata = {
  title: "Sign in free — The Postcard & Friend",
  robots: { index: false },
};

export default function Concept3SignupPage() {
  return (
    <C3Layout activeNav="signup">
      <div className="mx-auto max-w-md px-5 py-16 sm:px-8">
        <h1 className="text-3xl font-semibold tracking-tight text-[var(--c3-ink)] sm:text-4xl">
          Save your trip chat
        </h1>
        <p className="mt-3 text-base leading-relaxed text-[var(--c3-body)]">
          Sign in free to keep planning and hand off bookings to a Riva advisor whenever you&apos;d like.
        </p>

        <form
          action="#"
          className="mt-8 space-y-5 rounded-lg border border-[var(--c3-border)] bg-[var(--c3-surface)] p-6 sm:p-8"
        >
          <label className="block space-y-2 text-sm font-medium text-[var(--c3-ink)]">
            <span>Email address</span>
            <input
              type="email"
              required
              placeholder="you@example.com"
              className="min-h-[48px] w-full rounded-md border border-[var(--c3-border)] bg-[var(--c3-bg)] px-4 text-base text-[var(--c3-ink)] outline-none focus:border-[var(--c3-accent)]"
            />
          </label>
          <button
            type="submit"
            className="min-h-[48px] w-full rounded-md bg-[var(--c3-accent)] px-6 py-3 text-base font-medium text-white transition hover:opacity-90"
          >
            Continue free
          </button>
          <p className="text-center text-sm text-[var(--c3-muted)]">
            Free · No card needed · Sign-in preview
          </p>
        </form>

        <p className="mt-6 text-center text-sm font-medium">
          <Link
            href="/concepts/3/guides/europe/italy/rome"
            className="inline-flex min-h-[44px] items-center text-[var(--c3-accent)] underline underline-offset-4"
          >
            ← Back to the Rome guide
          </Link>
        </p>
      </div>
    </C3Layout>
  );
}
