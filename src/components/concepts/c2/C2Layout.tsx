import Link from "next/link";
import { conceptComparePath, conceptSignupPath } from "../guideHelpers";

export function C2Layout({
  children,
  activeNav,
}: {
  children: React.ReactNode;
  activeNav?: "home" | "italy" | "rome" | "compare" | "signup";
}) {
  const nav = [
    { id: "italy", label: "Italy", href: "/concepts/2/guides/europe/italy" },
    { id: "rome", label: "Rome", href: "/concepts/2/guides/europe/italy/rome" },
    { id: "compare", label: "Rome vs. London", href: conceptComparePath(2, "rome", "london") },
  ] as const;

  return (
    <div className="theme-c2 flex min-h-screen flex-col">
      <a
        href="#c2-main"
        className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-50 focus:rounded-full focus:bg-[var(--c2-forest)] focus:px-4 focus:py-2 focus:text-sm focus:text-white"
      >
        Skip to guide
      </a>

      {/* Single warm, uncluttered navigation bar — 2 neat rows on mobile, 1 row on desktop */}
      <header className="border-b border-[var(--c2-border)] bg-[var(--c2-bg)]">
        <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-x-4 gap-y-2 px-5 py-3.5 sm:px-8">
          <div className="flex items-baseline gap-2.5">
            <Link
              href="/concepts/2"
              className="c2-display inline-flex min-h-[44px] items-center text-2xl font-bold text-[var(--c2-ink)]"
            >
              Somewhere Easy
            </Link>
            <span className="hidden text-xs text-[var(--c2-muted)] sm:inline">Sample guide</span>
          </div>

          <Link
            href={conceptSignupPath(2)}
            className="inline-flex min-h-[44px] items-center rounded-full border border-[var(--c2-border)] bg-[var(--c2-surface)] px-4 text-sm font-semibold text-[var(--c2-ink)] transition hover:border-[var(--c2-forest)] hover:text-[var(--c2-forest)] md:order-3"
          >
            Sign in
          </Link>

          <nav
            aria-label="Primary navigation"
            className="flex w-full items-center gap-1 border-t border-[var(--c2-border)] pt-2 md:order-2 md:ml-auto md:w-auto md:border-t-0 md:pt-0 sm:gap-1.5"
          >
            {nav.map((item) => {
              const active = activeNav === item.id;
              return (
                <Link
                  key={item.id}
                  href={item.href}
                  aria-current={active ? "page" : undefined}
                  className={`inline-flex min-h-[44px] items-center rounded-full px-3.5 text-sm font-semibold transition sm:px-4 ${
                    active
                      ? "bg-[var(--c2-forest)] text-white"
                      : "text-[var(--c2-ink)] hover:bg-[var(--c2-tint)]"
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>
        </div>
      </header>

      <main id="c2-main" className="flex-1">
        {children}
      </main>

      {/* Simple warm forest footer */}
      <footer className="mt-24 bg-[var(--c2-forest)] text-[#f5f2e9]">
        <div className="mx-auto flex max-w-5xl flex-col gap-6 px-5 py-12 sm:flex-row sm:items-start sm:justify-between sm:px-8">
          <div className="max-w-md space-y-2">
            <p className="c2-display text-xl font-bold">Somewhere Easy</p>
            <p className="text-sm leading-relaxed text-[#d9e7e0]">
              Warm, friendly sample destination guides with placeholder figures pending verification. Photography via
              Unsplash with credit per frame.
            </p>
          </div>
          <nav aria-label="Directions switcher" className="flex flex-wrap items-center gap-x-5 gap-y-2 text-sm text-[#d9e7e0]">
            <Link href="/concepts" className="inline-flex min-h-[44px] items-center underline underline-offset-4 hover:text-white">
              All 3 directions
            </Link>
            <Link href="/concepts/1" className="inline-flex min-h-[44px] items-center hover:text-white">
              01 Sunday Supplement
            </Link>
            <Link href="/concepts/3" className="inline-flex min-h-[44px] items-center hover:text-white">
              03 Postcard &amp; Friend
            </Link>
            <Link href="/" className="inline-flex min-h-[44px] items-center hover:text-white">
              Live site
            </Link>
          </nav>
        </div>
      </footer>
    </div>
  );
}
