import Link from "next/link";
import { conceptComparePath, conceptSignupPath } from "../guideHelpers";

export function C2Layout({
  children,
  activeNav,
}: {
  children: React.ReactNode;
  activeNav?: "home" | "italy" | "rome" | "compare" | "signup";
}) {
  return (
    <div className="theme-c2 flex min-h-screen flex-col">
      {/* Sample bar + concept switcher */}
      <div className="border-b border-[var(--c2-border)] bg-[var(--c2-tint)] text-xs text-[var(--c2-muted)]">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-2 px-4 py-2 sm:px-6">
          <p className="min-w-0">
            <span className="c2-mono font-medium uppercase tracking-wider text-[var(--c2-forest)]">Sample field book</span>
            <span className="mx-1.5" aria-hidden>·</span>
            <span>Placeholder guide notes &amp; sample figures</span>
          </p>
          <nav aria-label="Design concepts" className="c2-mono flex shrink-0 items-center gap-2 text-[11px]">
            <Link href="/concepts" className="underline underline-offset-4 hover:text-[var(--c2-ink)]">
              All concepts
            </Link>
            <span aria-hidden>·</span>
            <Link href="/concepts/1" className="hover:text-[var(--c2-ink)]">01</Link>
            <span className="rounded-full bg-[var(--c2-forest)] px-2 py-0.5 font-medium text-white">02</span>
            <Link href="/concepts/3" className="hover:text-[var(--c2-ink)]">03</Link>
          </nav>
        </div>
      </div>

      {/* Warm Field Guide Header */}
      <header className="sticky top-0 z-30 border-b border-[var(--c2-border)] bg-[var(--c2-bg)]/95 backdrop-blur-xs">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-3.5 sm:px-6">
          <Link href="/concepts/2" className="flex items-center gap-2.5">
            {/* Hand-drawn pocket compass stamp mark */}
            <span
              aria-hidden
              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[var(--c2-forest)] text-[var(--c2-sun)]"
            >
              <svg viewBox="0 0 28 28" className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="14" cy="14" r="10.5" strokeDasharray="3 2" />
                <path d="M14 6.5 L16.4 13.4 L14 21.5 L11.6 14.6 Z" fill="currentColor" fillOpacity="0.22" />
                <circle cx="14" cy="14" r="1.4" fill="currentColor" />
              </svg>
            </span>
            <div>
              <span className="c2-display block text-xl font-bold leading-none text-[var(--c2-ink)]">
                Somewhere Easy
              </span>
              <span className="c2-mono block text-[10px] uppercase tracking-[0.14em] text-[var(--c2-forest)]">
                The Field Guide
              </span>
            </div>
          </Link>

          <nav aria-label="Primary guide navigation" className="flex flex-wrap items-center gap-1.5 text-sm font-medium">
            <Link
              href="/concepts/2/guides/europe/italy"
              className={`rounded-full px-3.5 py-1.5 transition ${
                activeNav === "italy"
                  ? "bg-[var(--c2-forest)] text-white"
                  : "text-[var(--c2-ink)] hover:bg-[var(--c2-tint)]"
              }`}
            >
              Italy
            </Link>
            <Link
              href="/concepts/2/guides/europe/italy/rome"
              className={`rounded-full px-3.5 py-1.5 transition ${
                activeNav === "rome"
                  ? "bg-[var(--c2-forest)] text-white"
                  : "text-[var(--c2-ink)] hover:bg-[var(--c2-tint)]"
              }`}
            >
              Rome
            </Link>
            <Link
              href={conceptComparePath(2, "rome", "london")}
              className={`rounded-full px-3.5 py-1.5 transition ${
                activeNav === "compare"
                  ? "bg-[var(--c2-forest)] text-white"
                  : "text-[var(--c2-ink)] hover:bg-[var(--c2-tint)]"
              }`}
            >
              Rome vs London
            </Link>
            <Link
              href={conceptSignupPath(2)}
              className="ml-1 rounded-full bg-[var(--c2-sun)] px-4 py-1.5 text-sm font-semibold text-[var(--c2-ink)] transition hover:opacity-90"
            >
              Sign in
            </Link>
          </nav>
        </div>
      </header>

      <main className="flex-1">{children}</main>

      {/* Warm illustrated footer */}
      <footer className="mt-20 border-t border-[var(--c2-border)] bg-[var(--c2-forest)] text-[#f6f3ea]">
        <div className="mx-auto grid max-w-6xl gap-8 px-4 py-12 sm:px-6 md:grid-cols-3">
          <div>
            <p className="c2-display text-2xl font-bold">Somewhere Easy</p>
            <p className="mt-2 text-sm leading-relaxed text-[#d7e5de]">
              Warm, curious destination guides written by friends who&apos;ve been — with planning and booking backup
              from Riva whenever you&apos;d rather skip the legwork.
            </p>
          </div>
          <div className="space-y-2 text-sm">
            <p className="c2-mono text-[11px] uppercase tracking-wider text-[var(--c2-sun)]">Inside the field book</p>
            <ul className="space-y-1.5 text-[#d7e5de]">
              <li><Link href="/concepts/2/guides/europe/italy" className="hover:text-white">Italy Country Guide</Link></li>
              <li><Link href="/concepts/2/guides/europe/italy/rome" className="hover:text-white">Rome Field Guide</Link></li>
              <li><Link href="/concepts/2/guides/europe/united-kingdom/london" className="hover:text-white">London Field Guide</Link></li>
              <li><Link href={conceptComparePath(2, "rome", "london")} className="hover:text-white">Rome vs. London</Link></li>
            </ul>
          </div>
          <div className="space-y-2 text-xs text-[#d7e5de]">
            <p className="c2-mono text-[11px] uppercase tracking-wider text-[var(--c2-sun)]">Concept 02 · The Field Guide</p>
            <p className="leading-relaxed">
              Sample destination guides powered by existing placeholder content. Photography via Unsplash (credited per photo).
            </p>
            <div className="flex flex-wrap gap-3 pt-1">
              <Link href="/concepts" className="underline underline-offset-4 hover:text-white">Compare all 3 directions</Link>
              <Link href="/" className="underline underline-offset-4 hover:text-white">Live site</Link>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
