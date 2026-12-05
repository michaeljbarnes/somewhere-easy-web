import type { Metadata } from "next";
import Link from "next/link";
import { C1Layout } from "@/components/concepts/c1/C1Layout";

export const metadata: Metadata = {
  title: "Sign in free — The Sunday Supplement",
  robots: { index: false },
};

export default function Concept1SignupPage() {
  return (
    <C1Layout activeNav="signup">
      <div className="mx-auto max-w-md px-4 py-16 sm:px-6">
        <p className="c1-ui text-center text-[11px] font-semibold uppercase tracking-[0.18em] text-[var(--c1-accent)]">
          Somewhere Easy · Reader Account
        </p>
        <h1 className="c1-display mt-2 text-center text-4xl font-semibold text-[var(--c1-ink)]">
          Keep planning with a free account
        </h1>
        <p className="c1-serif mt-3 text-center text-sm leading-relaxed text-[var(--c1-muted)]">
          Save your conversations, bookmark favorite guides, and pick up your Rome or London notes on any device.
        </p>

        <form action="#" className="mt-8 space-y-4 border border-[var(--c1-rule-strong)] bg-[var(--c1-bg)] p-6 sm:p-8">
          <label className="c1-ui block space-y-1.5 text-xs font-medium text-[var(--c1-ink)]">
            <span className="uppercase tracking-[0.12em] text-[var(--c1-muted)]">Email address</span>
            <input
              type="email"
              required
              placeholder="you@example.com"
              className="w-full border border-[var(--c1-rule)] bg-[var(--c1-bg)] px-3.5 py-2.5 text-sm text-[var(--c1-ink)] outline-none focus:border-[var(--c1-accent)]"
            />
          </label>
          <button
            type="submit"
            className="c1-ui w-full bg-[var(--c1-accent)] px-4 py-3 text-xs font-semibold uppercase tracking-[0.14em] text-white transition hover:opacity-90"
          >
            Continue free
          </button>
          <p className="c1-ui text-center text-[11px] text-[var(--c1-muted)]">
            Free forever · No card required · Sign-in preview (not wired yet)
          </p>
        </form>

        <p className="c1-ui mt-6 text-center text-xs text-[var(--c1-muted)]">
          <Link href="/concepts/1/guides/europe/italy/rome" className="text-[var(--c1-accent)] underline underline-offset-4">
            ← Return to the Rome guide
          </Link>
        </p>
      </div>
    </C1Layout>
  );
}
