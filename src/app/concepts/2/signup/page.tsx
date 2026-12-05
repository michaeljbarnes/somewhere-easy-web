import type { Metadata } from "next";
import Link from "next/link";
import { C2Layout } from "@/components/concepts/c2/C2Layout";
import { C2Stamp } from "@/components/concepts/c2/C2Illustration";

export const metadata: Metadata = {
  title: "Sign in free — The Field Guide",
  robots: { index: false },
};

export default function Concept2SignupPage() {
  return (
    <C2Layout activeNav="signup">
      <div className="mx-auto max-w-md px-4 py-14 sm:px-6">
        <div className="text-center">
          <C2Stamp label="Free Account" sub="Save your guides & chats" />
          <h1 className="c2-display mt-4 text-4xl font-extrabold text-[var(--c2-ink)]">
            Keep planning with a free account
          </h1>
          <p className="mt-2.5 text-sm leading-relaxed text-[var(--c2-muted)]">
            Save your conversations, bookmark favorite places, and hand off bookings to a Riva advisor whenever you like.
          </p>
        </div>

        <form
          action="#"
          className="mt-8 space-y-4 rounded-3xl border border-[var(--c2-border)] bg-[var(--c2-surface)] p-6 shadow-xs sm:p-8"
        >
          <label className="block space-y-1.5 text-xs font-semibold text-[var(--c2-ink)]">
            <span className="c2-mono uppercase tracking-wider text-[var(--c2-forest)]">Your email</span>
            <input
              type="email"
              required
              placeholder="you@example.com"
              className="w-full rounded-full border border-[var(--c2-border)] bg-[var(--c2-bg)] px-4 py-3 text-sm text-[var(--c2-ink)] outline-none focus:border-[var(--c2-forest)]"
            />
          </label>
          <button
            type="submit"
            className="w-full rounded-full bg-[var(--c2-forest)] px-5 py-3 text-sm font-semibold text-white transition hover:opacity-90"
          >
            Continue free →
          </button>
          <p className="text-center text-xs text-[var(--c2-muted)]">
            Free. No card needed. Sign-in preview (not wired yet).
          </p>
        </form>

        <p className="mt-6 text-center text-xs font-semibold text-[var(--c2-forest)]">
          <Link href="/concepts/2/guides/europe/italy/rome" className="underline underline-offset-4">
            ← Back to the Rome field guide
          </Link>
        </p>
      </div>
    </C2Layout>
  );
}
