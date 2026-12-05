import Link from "next/link";
import { conceptComparePath, conceptSignupPath } from "../shared";

export function C1Shell({ children }: { children: React.ReactNode }) {
  return (
    <div className="concept-1">
      <a href="#c1-main" className="concept-skip">
        Skip to content
      </a>

      {/* Quiet sample disclosure + discreet concept switcher */}
      <div className="border-b border-[var(--c1-rule)] bg-[var(--c1-well)] text-xs text-[var(--c1-muted)]">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-x-4 gap-y-1 px-4 py-1.5 sm:px-6">
          <p className="min-w-0">
            <span className="c1-mono font-medium uppercase tracking-wider text-[var(--c1-accent-ink)]">Sample</span>{" "}
            <span>Guide figures, prices &amp; reviews are placeholders pending fact-check.</span>
          </p>
          <div className="c1-mono flex shrink-0 items-center gap-2 text-[11px]">
            <Link href="/concepts" className="underline hover:text-[var(--c1-ink)]">
              All concepts
            </Link>
            <span aria-hidden>·</span>
            <span className="font-semibold text-[var(--c1-ink)]">01</span>
            <Link href="/concepts/2" className="hover:text-[var(--c1-ink)]">
              02
            </Link>
            <Link href="/concepts/3" className="hover:text-[var(--c1-ink)]">
              03
            </Link>
          </div>
        </div>
      </div>

      {/* Broadsheet Masthead */}
      <header className="border-b border-[var(--c1-rule-strong)] bg-[var(--c1-bg)]">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <div className="flex items-center justify-between gap-2 py-3.5 sm:gap-3 sm:py-4">
            <Link href="/concepts/1" className="group min-w-0 shrink-0 no-underline">
              <span className="c1-mono block whitespace-nowrap text-[10px] uppercase tracking-[0.14em] text-[var(--c1-accent)] sm:tracking-[0.18em]">
                The Dispatch <span className="hidden sm:inline">· Travel Almanac</span>
              </span>
              <span className="c1-serif block whitespace-nowrap text-lg font-medium tracking-tight text-[var(--c1-ink)] sm:text-2xl">
                Somewhere Easy
              </span>
            </Link>

            <nav aria-label="Primary navigation" className="flex items-center gap-2.5 text-xs sm:gap-6 sm:text-sm">
              <Link
                href="/concepts/1/guides/europe/italy"
                className="whitespace-nowrap text-[var(--c1-ink)] hover:text-[var(--c1-accent)]"
              >
                Italy
              </Link>
              <Link
                href="/concepts/1/guides/europe/italy/rome"
                className="whitespace-nowrap text-[var(--c1-ink)] hover:text-[var(--c1-accent)]"
              >
                Rome
              </Link>
              <Link
                href={conceptComparePath(1, "rome", "london")}
                className="hidden whitespace-nowrap text-[var(--c1-ink)] hover:text-[var(--c1-accent)] sm:inline"
              >
                Compare
              </Link>
              <Link
                href={conceptSignupPath(1)}
                className="whitespace-nowrap border border-[var(--c1-ink)] bg-[var(--c1-ink)] px-2.5 py-1.5 text-xs font-medium text-white transition-colors hover:border-[var(--c1-accent)] hover:bg-[var(--c1-accent)] sm:px-3 sm:text-sm"
              >
                Free folio
              </Link>
            </nav>
          </div>
        </div>
      </header>

      <main id="c1-main" className="mx-auto max-w-7xl px-4 pt-6 pb-28 sm:px-6 lg:pb-20">
        {children}
      </main>

      <footer className="border-t border-[var(--c1-rule-strong)] bg-[var(--c1-well)]/60">
        <div className="mx-auto grid max-w-7xl gap-6 px-4 py-10 text-sm text-[var(--c1-muted)] sm:grid-cols-3 sm:px-6">
          <div className="space-y-1.5">
            <div className="c1-serif text-lg text-[var(--c1-ink)]">Somewhere Easy</div>
            <p className="text-xs leading-relaxed">
              Calm, structured travel guides built to take the hassle out of planning and booking — clear answers first,
              planner in the margin.
            </p>
          </div>
          <div className="space-y-1.5 text-xs">
            <div className="c1-mono uppercase tracking-wider text-[var(--c1-ink)]">Sample edition</div>
            <ul className="space-y-1">
              <li>
                <Link href="/concepts/1/guides/europe/italy" className="hover:text-[var(--c1-accent)]">
                  Italy hub dossier
                </Link>
              </li>
              <li>
                <Link href="/concepts/1/guides/europe/italy/rome" className="hover:text-[var(--c1-accent)]">
                  Rome guide (10 sections)
                </Link>
              </li>
              <li>
                <Link href="/concepts/1/guides/europe/united-kingdom/london" className="hover:text-[var(--c1-accent)]">
                  London guide (10 sections)
                </Link>
              </li>
              <li>
                <Link href={conceptComparePath(1, "rome", "london")} className="hover:text-[var(--c1-accent)]">
                  Rome vs London scorecard
                </Link>
              </li>
            </ul>
          </div>
          <div className="space-y-1.5 text-xs leading-relaxed">
            <div className="c1-mono uppercase tracking-wider text-[var(--c1-ink)]">Editorial disclosure</div>
            <p>
              Some trips are sold by Riva, our sister travel agency. When a Riva advisor is quoted, we say so plainly.
              Verify entry rules and prices with official sources before booking.
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}
