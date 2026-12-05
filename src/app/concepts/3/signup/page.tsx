import type { Metadata } from "next";
import Link from "next/link";
import { C3Layout } from "@/components/concepts/c3/C3Layout";

export const metadata: Metadata = {
  title: "Sign in — The Postcard & Friend",
  robots: { index: false },
};

export default function Concept3SignupPage() {
  return (
    <C3Layout activeNav="signup">
      <div className="mx-auto max-w-md px-4 py-16 sm:px-6">
        <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[var(--c3-accent)]">
          Somewhere Easy · Free Account
        </p>
        <h1 className="mt-2 text-4xl font-bold tracking-tight text-[var(--c3-ink)]">
          Keep planning with a free account
        </h1>
        <p className="mt-2.5 text-sm leading-relaxed text-[var(--c3-muted)]">
          Save your advisor chats and destination notes, and pass bookings to a Riva travel specialist whenever you
          decide you want help.
        </p>

        <form action="#" className="mt-8 space-y-4 border border-[var(--c3-border)] bg-[var(--c3-surface)] p-6">
          <label className="block space-y-1.5">
            <span className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[var(--c3-muted)]">
              Email address
            </span>
            <input
              type="email"
              required
              placeholder="you@example.com"
              className="w-full border border-[var(--c3-border)] bg-[var(--c3-bg)] px-3.5 py-2.5 text-sm text-[var(--c3-ink)] outline-none focus:border-[var(--c3-ink)]"
            />
          </label>
          <button
            type="submit"
            className="w-full bg-[var(--c3-dark)] px-5 py-3 text-xs font-semibold uppercase tracking-[0.18em] text-white transition hover:opacity-90"
          >
            Continue free →
          </button>
          <p className="text-center text-xs text-[var(--c3-muted)]">
            Free. No card needed. Sign-in preview (not wired yet).
          </p>
        </form>

        <p className="mt-6 text-center text-xs">
          <Link
            href="/concepts/3/guides/europe/italy/rome"
            className="font-semibold uppercase tracking-[0.14em] text-[var(--c3-accent)] underline underline-offset-4"
          >
            ← Back to the Rome insider guide
          </Link>
        </p>
      </div>
    </C3Layout>
  );
}
