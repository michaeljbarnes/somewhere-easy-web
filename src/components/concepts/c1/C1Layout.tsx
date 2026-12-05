import Link from "next/link";
import { conceptComparePath, conceptSignupPath } from "../guideHelpers";

export function C1Layout({
  children,
  activeNav,
}: {
  children: React.ReactNode;
  activeNav?: "home" | "italy" | "rome" | "compare" | "signup";
}) {
  const nav = [
    { id: "italy", label: "Italy", href: "/concepts/1/guides/europe/italy" },
    { id: "rome", label: "Rome", href: "/concepts/1/guides/europe/italy/rome" },
    { id: "compare", label: "Rome vs. London", href: conceptComparePath(1, "rome", "london") },
  ] as const;

  return (
    <div className="theme-c1 flex min-h-screen flex-col">
      <a
        href="#c1-main"
        className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-50 focus:bg-[var(--c1-accent)] focus:px-4 focus:py-2 focus:text-sm focus:text-white"
      >
        Skip to guide
      </a>

      {/* Single clean editorial header — 2 neat rows on mobile, 1 row on desktop */}
      <header className="border-b border-[var(--c1-rule)] bg-[var(--c1-bg)]">
        <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-x-4 gap-y-2 px-5 py-4 sm:px-8">
          <div className="flex items-baseline gap-2.5">
            <Link
              href="/concepts/1"
              className="c1-serif inline-flex min-h-[44px] items-center text-2xl font-semibold tracking-tight text-[var(--c1-ink)]"
            >
              Somewhere Easy
            </Link>
            <span className="c1-ui hidden text-xs text-[var(--c1-muted)] sm:inline">Sample guide</span>
          </div>

          <Link
            href={conceptSignupPath(1)}
            className="c1-ui inline-flex min-h-[44px] items-center border border-[var(--c1-rule)] px-3.5 text-sm font-medium text-[var(--c1-ink)] transition hover:border-[var(--c1-accent)] hover:text-[var(--c1-accent)] md:order-3"
          >
            Sign in
          </Link>

          <nav
            aria-label="Primary navigation"
            className="c1-ui flex w-full items-center gap-1 border-t border-[var(--c1-rule)] pt-1 md:order-2 md:ml-auto md:w-auto md:border-t-0 md:pt-0 sm:gap-2"
          >
            {nav.map((item) => {
              const active = activeNav === item.id;
              return (
                <Link
                  key={item.id}
                  href={item.href}
                  aria-current={active ? "page" : undefined}
                  className={`inline-flex min-h-[44px] items-center px-2.5 text-sm font-medium transition sm:px-3 ${
                    active
                      ? "text-[var(--c1-accent)] underline decoration-2 underline-offset-8"
                      : "text-[var(--c1-muted)] hover:text-[var(--c1-ink)]"
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>
        </div>
      </header>

      <main id="c1-main" className="flex-1">
        {children}
      </main>

      {/* Calm, single-band colophon footer */}
      <footer className="mt-24 border-t border-[var(--c1-rule)] bg-[var(--c1-surface)]">
        <div className="mx-auto flex max-w-5xl flex-col gap-6 px-5 py-12 sm:flex-row sm:items-start sm:justify-between sm:px-8">
          <div className="max-w-md space-y-2">
            <p className="c1-serif text-lg font-semibold text-[var(--c1-ink)]">Somewhere Easy</p>
            <p className="c1-ui text-sm leading-relaxed text-[var(--c1-muted)]">
              Sample destination guides written like a well-traveled friend. Placeholder figures and reviews pending
              verification. Photography via Unsplash with credit per frame.
            </p>
          </div>
          <nav aria-label="Directions switcher" className="c1-ui flex flex-wrap items-center gap-x-5 gap-y-2 text-sm text-[var(--c1-muted)]">
            <Link href="/concepts" className="min-h-[44px] inline-flex items-center underline underline-offset-4 hover:text-[var(--c1-ink)]">
              All 3 directions
            </Link>
            <Link href="/concepts/2" className="min-h-[44px] inline-flex items-center hover:text-[var(--c1-ink)]">
              02 Field Guide
            </Link>
            <Link href="/concepts/3" className="min-h-[44px] inline-flex items-center hover:text-[var(--c1-ink)]">
              03 Postcard &amp; Friend
            </Link>
            <Link href="/" className="min-h-[44px] inline-flex items-center hover:text-[var(--c1-ink)]">
              Live site
            </Link>
          </nav>
        </div>
      </footer>
    </div>
  );
}
