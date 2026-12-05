import Link from "next/link";
import type { ReactNode } from "react";
import { conceptPaths } from "@/concepts/shared/paths";

const paths = conceptPaths(2);

const LINKS = [
  ["Contents", paths.home],
  ["Italy", paths.italy],
  ["Rome", paths.place("rome")],
  ["London", paths.place("london")],
  ["Compare", paths.compare],
] as const;

export function AlmanacShell({ children }: { children: ReactNode }) {
  return (
    <div className="theme-almanac min-h-screen">
      <a
        href="#content"
        className="sr-only focus:not-sr-only focus:absolute focus:top-3 focus:left-3 focus:z-50 focus:bg-card focus:px-3 focus:py-2"
      >
        Skip to content
      </a>
      <div className="mx-auto max-w-5xl px-4">
        <header className="border-b border-line py-4">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <Link href={paths.home} className="font-serif text-lg">
              Somewhere Easy
            </Link>
            <p className="font-sans text-[0.7rem] tracking-[0.18em] text-muted uppercase">Almanac · Sample edition</p>
          </div>
          <nav aria-label="Almanac" className="mt-3 flex flex-wrap gap-x-4 gap-y-1 font-sans text-sm">
            {LINKS.map(([label, href]) => (
              <Link key={label} href={href} className="underline-offset-4 hover:underline">
                {label}
              </Link>
            ))}
          </nav>
        </header>
        <main id="content" className="py-8">
          {children}
        </main>
        <footer className="border-t border-line py-8 font-sans text-sm text-muted">
          <p>Sample edition. Prices, hours and reviews are placeholders, not for booking.</p>
          <p className="mt-2">
            <Link href="/concepts" className="underline">
              All three directions
            </Link>
          </p>
        </footer>
      </div>
    </div>
  );
}

export function Spread({ children, note }: { children: ReactNode; note?: ReactNode }) {
  return (
    <div className="grid items-start gap-x-10 gap-y-3 md:grid-cols-[minmax(0,40rem)_minmax(9rem,14rem)]">
      <div className="min-w-0">{children}</div>
      {note ? (
        <aside className="min-w-0 border-t border-line pt-2 font-sans text-sm text-muted md:border-t-0 md:pt-1">{note}</aside>
      ) : (
        <span className="hidden md:block" />
      )}
    </div>
  );
}

export function Ask({ place, passage, children }: { place: string; passage: string; children: ReactNode }) {
  return (
    <div className="space-y-1.5">
      {children}
      <Link
        href={conceptPaths(2).chat(place, { passage: passage.slice(0, 280) })}
        className="font-sans text-xs tracking-wide text-sea underline"
      >
        Ask about this
      </Link>
    </div>
  );
}

export function MarginFacts({ items }: { items: { k: string; v: string }[] }) {
  return (
    <dl className="space-y-3">
      {items.map((item) => (
        <div key={item.k}>
          <dt className="text-[0.68rem] tracking-[0.14em] uppercase">{item.k}</dt>
          <dd className="mt-0.5 text-ink">{item.v}</dd>
        </div>
      ))}
    </dl>
  );
}
