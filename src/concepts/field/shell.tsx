import Link from "next/link";
import type { ReactNode } from "react";
import { conceptPaths } from "@/concepts/shared/paths";

const paths = conceptPaths(2);
const links = [
  ["Home", paths.home],
  ["Italy", paths.italy],
  ["Rome", paths.place("rome")],
  ["London", paths.place("london")],
  ["Compare", paths.compare],
] as const;

export function FieldShell({ children }: { children: ReactNode }) {
  return (
    <div className="theme-field min-h-screen">
      <a href="#content" className="sr-only focus:not-sr-only focus:absolute focus:top-3 focus:left-3 focus:z-50 focus:bg-sun-soft focus:px-3 focus:py-2">
        Skip to content
      </a>
      <header className="bg-sea text-white">
        <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-3 px-4 py-4">
          <Link href={paths.home}>
            <span className="block text-xs tracking-[0.22em] uppercase text-sun-soft">Field guide</span>
            <span className="font-serif text-2xl text-white">Somewhere Easy</span>
          </Link>
          <nav aria-label="Field guide" className="flex flex-wrap gap-x-4 gap-y-2 text-sm">
            {links.map(([label, href]) => (
              <Link key={label} href={href} className="underline-offset-4 hover:underline">
                {label}
              </Link>
            ))}
          </nav>
        </div>
      </header>
      <main id="content">{children}</main>
      <footer className="mx-auto max-w-5xl px-4 py-8 text-sm text-muted">
        <p>Sample field notes. Prices are placeholders. Photographs via Unsplash.</p>
        <p className="mt-2"><Link href="/concepts" className="underline">All three directions</Link></p>
      </footer>
    </div>
  );
}

export function Stamp({ children }: { children: ReactNode }) {
  return (
    <p className="inline-block -rotate-2 border-2 border-dashed border-sun bg-sun-soft px-3 py-1 text-xs font-semibold tracking-[0.16em] text-ink uppercase">
      {children}
    </p>
  );
}
