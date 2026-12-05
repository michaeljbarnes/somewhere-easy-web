import Link from "next/link";
import type { ReactNode } from "react";

interface C3LayoutProps {
  children: ReactNode;
  activeNav?: "home" | "italy" | "rome" | "compare" | "signup";
}

export function C3Layout({ children, activeNav }: C3LayoutProps) {
  const navItems = [
    { key: "italy", label: "Italy", href: "/concepts/3/guides/europe/italy" },
    { key: "rome", label: "Rome", href: "/concepts/3/guides/europe/italy/rome" },
    { key: "compare", label: "Rome vs. London", href: "/concepts/3/compare/rome-vs-london" },
  ] as const;

  return (
    <div className="theme-c3 min-h-screen antialiased">
      <header className="border-b border-[var(--c3-border)] bg-[var(--c3-surface)]">
        <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-x-4 gap-y-2 px-5 py-3.5 sm:px-8">
          <div className="flex items-baseline gap-2.5">
            <Link
              href="/concepts/3"
              className="inline-flex min-h-[44px] items-center text-xl font-semibold tracking-tight text-[var(--c3-ink)]"
            >
              Somewhere Easy
            </Link>
            <span className="hidden text-xs text-[var(--c3-muted)] sm:inline">Sample guide</span>
          </div>

          <Link
            href="/concepts/3/signup"
            aria-current={activeNav === "signup" ? "page" : undefined}
            className={`inline-flex min-h-[44px] items-center rounded-md border px-3.5 text-sm font-medium transition md:order-3 ${
              activeNav === "signup"
                ? "border-[var(--c3-accent)] bg-[var(--c3-accent)] text-white"
                : "border-[var(--c3-border)] text-[var(--c3-ink)] hover:border-[var(--c3-ink)]"
            }`}
          >
            Sign in
          </Link>

          <nav
            aria-label="Main navigation"
            className="flex w-full items-center gap-1 border-t border-[var(--c3-border)] pt-1.5 md:order-2 md:ml-auto md:w-auto md:border-t-0 md:pt-0 sm:gap-2"
          >
            {navItems.map((item) => {
              const isActive = activeNav === item.key;
              return (
                <Link
                  key={item.key}
                  href={item.href}
                  aria-current={isActive ? "page" : undefined}
                  className={`inline-flex min-h-[44px] items-center rounded-md px-3 text-sm font-medium transition ${
                    isActive
                      ? "bg-[var(--c3-tint)] text-[var(--c3-accent)]"
                      : "text-[var(--c3-ink)] hover:text-[var(--c3-accent)]"
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>
        </div>
      </header>

      <main className="pb-20">{children}</main>

      <footer className="border-t border-[var(--c3-border)] bg-[var(--c3-surface)]">
        <div className="mx-auto flex max-w-5xl flex-col gap-5 px-5 py-10 text-sm text-[var(--c3-muted)] sm:flex-row sm:items-center sm:justify-between sm:px-8">
          <p className="max-w-xl leading-relaxed">
            <strong className="font-semibold text-[var(--c3-ink)]">Somewhere Easy</strong> · Concept 3 (The Postcard
            &amp; Friend). Sample destination copy; figures and hotel notes are for design preview only.
          </p>
          <div className="flex flex-wrap items-center gap-4">
            <Link href="/concepts" className="inline-flex min-h-[44px] items-center underline underline-offset-4 hover:text-[var(--c3-ink)]">
              All concepts
            </Link>
            <Link href="/concepts/1" className="inline-flex min-h-[44px] items-center underline underline-offset-4 hover:text-[var(--c3-ink)]">
              Concept 1
            </Link>
            <Link href="/concepts/2" className="inline-flex min-h-[44px] items-center underline underline-offset-4 hover:text-[var(--c3-ink)]">
              Concept 2
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
