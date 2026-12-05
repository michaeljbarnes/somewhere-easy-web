import Link from "next/link";
import type { ReactNode } from "react";

type C3LayoutProps = {
  children: ReactNode;
  activeNav?: "home" | "italy" | "rome" | "compare" | "signup";
  darkHeader?: "dark" | "light";
};

export function C3Layout({ children, activeNav, darkHeader = "light" }: C3LayoutProps) {
  const nav = [
    { id: "home", label: "Guides", href: "/concepts/3" },
    { id: "italy", label: "Italy", href: "/concepts/3/guides/europe/italy" },
    { id: "rome", label: "Rome", href: "/concepts/3/guides/europe/italy/rome" },
    { id: "compare", label: "Rome vs. London", href: "/concepts/3/compare/rome-vs-london" },
  ] as const;

  const isDark = darkHeader === "dark";

  return (
    <div className="theme-c3 min-h-screen overflow-x-clip bg-[var(--c3-bg)] text-[var(--c3-ink)]">
      <a
        href="#c3-main"
        className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-50 focus:bg-[var(--c3-dark)] focus:px-3 focus:py-2 focus:text-xs focus:text-white"
      >
        Skip to guide
      </a>

      {/* Quiet sample strip */}
      <div className="border-b border-[var(--c3-border)] bg-[var(--c3-dark)] px-4 py-1.5 text-[11px] text-white/80">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-2">
          <span>
            <strong className="font-semibold text-white">Concept 03 · The Postcard &amp; Friend</strong> — sample content; prices &amp; hours are illustrative
          </span>
          <div className="flex flex-wrap items-center gap-3 text-[11px]">
            <Link href="/concepts" className="text-white/90 underline underline-offset-4 hover:text-white">
              All 3 directions
            </Link>
            <Link href="/" className="text-white/75 hover:text-white">
              Live site ↗
            </Link>
          </div>
        </div>
      </div>

      {/* Clean minimal gallery header */}
      <header
        className={
          isDark
            ? "border-b border-white/10 bg-[var(--c3-dark)] text-[var(--c3-dark-ink)]"
            : "border-b border-[var(--c3-border)] bg-[var(--c3-surface)] text-[var(--c3-ink)]"
        }
      >
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-4 py-4 sm:px-6">
          <Link href="/concepts/3" className="group flex items-baseline gap-2.5">
            <span className="text-lg font-bold tracking-tight">Somewhere Easy</span>
            <span
              className={`hidden text-[11px] uppercase tracking-[0.2em] sm:inline ${
                isDark ? "text-white/55" : "text-[var(--c3-muted)]"
              }`}
            >
              Guides
            </span>
          </Link>

          <nav aria-label="Concept 3 navigation" className="flex flex-wrap items-center gap-x-5 gap-y-2 text-sm">
            {nav.map((item) => {
              const active = activeNav === item.id;
              return (
                <Link
                  key={item.id}
                  href={item.href}
                  aria-current={active ? "page" : undefined}
                  className={
                    active
                      ? isDark
                        ? "border-b-2 border-[var(--c3-accent)] pb-0.5 font-semibold text-white"
                        : "border-b-2 border-[var(--c3-accent)] pb-0.5 font-semibold text-[var(--c3-ink)]"
                      : isDark
                        ? "text-white/75 transition hover:text-white"
                        : "text-[var(--c3-muted)] transition hover:text-[var(--c3-ink)]"
                  }
                >
                  {item.label}
                </Link>
              );
            })}
            <Link
              href="/concepts/3/signup"
              className={`rounded-sm border px-3 py-1 text-xs font-medium uppercase tracking-[0.12em] transition ${
                isDark
                  ? "border-white/25 text-white hover:border-white"
                  : "border-[var(--c3-border)] text-[var(--c3-ink)] hover:border-[var(--c3-ink)]"
              }`}
            >
              Sign in
            </Link>
          </nav>
        </div>
      </header>

      <main id="c3-main">{children}</main>

      {/* Quiet Black Tomato / Indagare obsidian footer */}
      <footer className="mt-16 bg-[var(--c3-dark)] text-[var(--c3-dark-ink)]">
        <div className="mx-auto grid max-w-6xl gap-8 px-4 py-12 text-sm sm:grid-cols-3 sm:px-6">
          <div>
            <p className="text-lg font-bold tracking-tight text-white">Somewhere Easy</p>
            <p className="mt-2 text-xs leading-relaxed text-white/65">
              Curated destination guides written by friends who&apos;ve been — paired with quiet, human trip booking
              whenever you&apos;d rather skip the logistics.
            </p>
          </div>
          <div className="space-y-2 text-xs">
            <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-white/50">Inside this direction</p>
            <ul className="space-y-1.5 text-white/80">
              <li><Link href="/concepts/3" className="hover:text-white">Home · Curated Guides</Link></li>
              <li><Link href="/concepts/3/guides/europe/italy" className="hover:text-white">Italy destination guide</Link></li>
              <li><Link href="/concepts/3/guides/europe/italy/rome" className="hover:text-white">Rome insider guide</Link></li>
              <li><Link href="/concepts/3/compare/rome-vs-london" className="hover:text-white">Rome vs. London</Link></li>
            </ul>
          </div>
          <div className="space-y-2 text-xs">
            <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-white/50">Compare all 3</p>
            <ul className="space-y-1.5 text-white/80">
              <li><Link href="/concepts/1" className="hover:text-white">01 · The Sunday Supplement</Link></li>
              <li><Link href="/concepts/2" className="hover:text-white">02 · The Field Guide</Link></li>
              <li><Link href="/concepts" className="underline underline-offset-4 hover:text-white">Direction gallery</Link></li>
            </ul>
          </div>
        </div>
        <div className="border-t border-white/10 px-4 py-4 text-center text-[11px] text-white/50">
          Sample editorial data for design review · Photography via Unsplash (free license) with credit on each frame
        </div>
      </footer>
    </div>
  );
}
