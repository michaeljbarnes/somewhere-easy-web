import Link from "next/link";
import { conceptComparePath, conceptSignupPath } from "../shared";

export function C3Shell({ children }: { children: React.ReactNode }) {
  return (
    <div className="concept-3">
      <a href="#c3-main" className="concept-skip">
        Skip to content
      </a>

      {/* Quiet Sample Colophon + Discreet Switcher */}
      <div className="border-b border-[var(--c3-border)] bg-[var(--c3-well)] text-xs text-[var(--c3-muted)]">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-2 px-4 py-1.5 sm:px-6">
          <p className="min-w-0">
            <span className="c3-mono font-medium uppercase tracking-wider text-[var(--c3-accent)]">Sample folio</span>{" "}
            · Placeholder figures &amp; reviews pending fact check.
          </p>
          <div className="c3-mono flex shrink-0 items-center gap-2 text-[11px]">
            <Link href="/concepts" className="underline hover:text-[var(--c3-ink)]">
              All concepts
            </Link>
            <span aria-hidden>·</span>
            <Link href="/concepts/1" className="hover:text-[var(--c3-ink)]">
              01
            </Link>
            <Link href="/concepts/2" className="hover:text-[var(--c3-ink)]">
              02
            </Link>
            <span className="font-semibold text-[var(--c3-accent)]">03</span>
          </div>
        </div>
      </div>

      {/* Minimal Gallery-Grade Atlas Header */}
      <header className="border-b border-[var(--c3-border)] bg-[var(--c3-surface)]/90 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-2 px-3 py-3.5 sm:gap-3 sm:px-6 sm:py-4">
          <Link href="/concepts/3" className="flex shrink-0 items-center gap-1.5 no-underline sm:gap-2.5">
            <svg width="20" height="20" viewBox="0 0 24 24" aria-hidden className="shrink-0 text-[var(--c3-accent)] sm:h-6 sm:w-6">
              <circle cx="12" cy="12" r="10" fill="none" stroke="currentColor" strokeWidth="1.5" />
              <path d="M12 2v4M12 18v4M2 12h4M18 12h4" stroke="currentColor" strokeWidth="1.3" />
              <polygon points="12,6.5 14.2,12 12,17.5 9.8,12" fill="currentColor" />
            </svg>
            <span className="leading-tight">
              <span className="c3-serif block whitespace-nowrap text-[15px] font-medium text-[var(--c3-ink)] sm:text-xl">
                Somewhere Easy
              </span>
              <span className="c3-mono hidden whitespace-nowrap text-[10px] uppercase tracking-[0.16em] text-[var(--c3-muted)] min-[380px]:block">
                Atlas Folio
              </span>
            </span>
          </Link>

          <nav aria-label="Primary navigation" className="flex items-center gap-2 text-xs font-medium sm:gap-6 sm:text-sm">
            <Link href="/concepts/3/guides/europe/italy" className="whitespace-nowrap text-[var(--c3-muted)] hover:text-[var(--c3-accent)]">
              Italy
            </Link>
            <Link href="/concepts/3/guides/europe/italy/rome" className="whitespace-nowrap text-[var(--c3-muted)] hover:text-[var(--c3-accent)]">
              Rome
            </Link>
            <Link
              href={conceptComparePath(3, "rome", "london")}
              className="hidden whitespace-nowrap text-[var(--c3-muted)] hover:text-[var(--c3-accent)] sm:inline"
            >
              Compare
            </Link>
            <Link
              href={conceptSignupPath(3)}
              className="whitespace-nowrap rounded-full border border-[var(--c3-accent)] px-2.5 py-1 text-[11px] font-medium text-[var(--c3-accent)] transition-colors hover:bg-[var(--c3-accent)] hover:text-white sm:px-3 sm:py-1.5 sm:text-xs"
            >
              Save folio
            </Link>
          </nav>
        </div>
      </header>

      <main id="c3-main" className="mx-auto max-w-6xl px-4 pt-7 pb-32 sm:px-6">
        {children}
      </main>

      <footer className="border-t border-[var(--c3-border)] bg-[var(--c3-surface)] pb-24">
        <div className="mx-auto grid max-w-6xl gap-4 px-4 py-8 text-xs text-[var(--c3-muted)] sm:grid-cols-2 sm:px-6">
          <p className="leading-relaxed">
            Somewhere Easy takes the hassle out of planning and booking — five clear decisions, plus a concierge
            planner ready to handle the itinerary. Verify official entry rules before you fly.
          </p>
          <p className="leading-relaxed sm:text-right">
            Some trips are sold by Riva, our sister travel agency — always disclosed when quoted.
          </p>
        </div>
      </footer>
    </div>
  );
}
