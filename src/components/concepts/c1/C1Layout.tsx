import Link from "next/link";
import { conceptComparePath, conceptSignupPath } from "../guideHelpers";

export function C1Layout({
  children,
  activeNav,
}: {
  children: React.ReactNode;
  activeNav?: "home" | "italy" | "rome" | "compare" | "signup";
}) {
  return (
    <div className="theme-c1 flex min-h-screen flex-col">
      {/* Quiet sample strip + concept switcher */}
      <div className="c1-ui border-b border-[var(--c1-rule)] bg-[var(--c1-surface)] text-[11px] text-[var(--c1-muted)]">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-2 px-4 py-2 sm:px-6">
          <p className="min-w-0">
            <span className="font-semibold uppercase tracking-[0.12em] text-[var(--c1-accent)]">Sample Guide</span>
            <span className="mx-1.5" aria-hidden>·</span>
            <span>Placeholder figures &amp; reviews pending fact-check</span>
          </p>
          <nav aria-label="Design concepts" className="flex shrink-0 items-center gap-2">
            <Link href="/concepts" className="underline underline-offset-4 hover:text-[var(--c1-ink)]">
              All concepts
            </Link>
            <span aria-hidden>·</span>
            <span className="font-semibold text-[var(--c1-ink)]">01</span>
            <Link href="/concepts/2" className="hover:text-[var(--c1-ink)]">02</Link>
            <Link href="/concepts/3" className="hover:text-[var(--c1-ink)]">03</Link>
          </nav>
        </div>
      </div>

      {/* Magazine masthead — pure white paper, crisp editorial proportions */}
      <header className="border-b border-[var(--c1-rule-strong)] bg-[var(--c1-bg)]">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-4 py-5 sm:px-6">
          <Link href="/concepts/1" className="group block min-w-0">
            <span className="c1-ui block text-[10px] font-medium uppercase tracking-[0.22em] text-[var(--c1-muted)]">
              The Sunday Supplement
            </span>
            <span className="c1-display block text-3xl font-semibold leading-none tracking-tight text-[var(--c1-ink)] sm:text-[2.15rem]">
              Somewhere Easy
            </span>
          </Link>

          <nav
            aria-label="Primary guide navigation"
            className="c1-ui flex flex-wrap items-center gap-x-5 gap-y-2 text-xs font-medium uppercase tracking-[0.12em] text-[var(--c1-muted)]"
          >
            <Link
              href="/concepts/1/guides/europe/italy"
              className={`transition hover:text-[var(--c1-ink)] ${
                activeNav === "italy"
                  ? "text-[var(--c1-ink)] underline decoration-[var(--c1-accent)] decoration-2 underline-offset-8"
                  : ""
              }`}
            >
              Italy
            </Link>
            <Link
              href="/concepts/1/guides/europe/italy/rome"
              className={`transition hover:text-[var(--c1-ink)] ${
                activeNav === "rome"
                  ? "text-[var(--c1-ink)] underline decoration-[var(--c1-accent)] decoration-2 underline-offset-8"
                  : ""
              }`}
            >
              Rome
            </Link>
            <Link
              href={conceptComparePath(1, "rome", "london")}
              className={`transition hover:text-[var(--c1-ink)] ${
                activeNav === "compare"
                  ? "text-[var(--c1-ink)] underline decoration-[var(--c1-accent)] decoration-2 underline-offset-8"
                  : ""
              }`}
            >
              Rome vs London
            </Link>
            <Link
              href={conceptSignupPath(1)}
              className="border border-[var(--c1-ink)] px-3.5 py-1.5 text-[11px] font-medium tracking-[0.12em] text-[var(--c1-ink)] transition hover:bg-[var(--c1-ink)] hover:text-white"
            >
              Sign in
            </Link>
          </nav>
        </div>
      </header>

      <main className="flex-1">{children}</main>

      {/* Editorial print colophon footer */}
      <footer className="mt-20 border-t border-[var(--c1-rule-strong)] bg-[var(--c1-surface)]">
        <div className="mx-auto grid max-w-6xl gap-8 px-4 py-12 sm:px-6 md:grid-cols-3">
          <div>
            <p className="c1-display text-2xl font-semibold text-[var(--c1-ink)]">Somewhere Easy</p>
            <p className="c1-serif mt-2 text-sm leading-relaxed text-[var(--c1-muted)]">
              Destination guides written like advice from a well-traveled friend — plus optional trip planning and
              booking with Riva when you&apos;d rather hand off the logistics.
            </p>
          </div>
          <div className="c1-ui space-y-2 text-xs">
            <p className="font-semibold uppercase tracking-[0.14em] text-[var(--c1-ink)]">Guides in this issue</p>
            <ul className="space-y-1.5 text-[var(--c1-muted)]">
              <li><Link href="/concepts/1/guides/europe/italy" className="hover:text-[var(--c1-accent)]">Italy Destination Hub</Link></li>
              <li><Link href="/concepts/1/guides/europe/italy/rome" className="hover:text-[var(--c1-accent)]">Rome Complete Guide</Link></li>
              <li><Link href="/concepts/1/guides/europe/united-kingdom/london" className="hover:text-[var(--c1-accent)]">London Complete Guide</Link></li>
              <li><Link href={conceptComparePath(1, "rome", "london")} className="hover:text-[var(--c1-accent)]">Rome vs. London</Link></li>
            </ul>
          </div>
          <div className="c1-ui space-y-2 text-xs text-[var(--c1-muted)]">
            <p className="font-semibold uppercase tracking-[0.14em] text-[var(--c1-ink)]">Concept 01 · The Sunday Supplement</p>
            <p className="leading-relaxed">
              Sample exploration built on existing placeholder guide data. Photography via Unsplash (credited per frame).
            </p>
            <div className="flex flex-wrap gap-3 pt-1">
              <Link href="/concepts" className="underline underline-offset-4 hover:text-[var(--c1-ink)]">Compare all 3 directions</Link>
              <Link href="/" className="underline underline-offset-4 hover:text-[var(--c1-ink)]">Live site</Link>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
