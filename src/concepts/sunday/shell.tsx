import Link from "next/link";
import type { ReactNode } from "react";
import { conceptPaths } from "@/concepts/shared/paths";

const paths = conceptPaths(1);
const links = [
  ["Italy", paths.italy],
  ["Rome", paths.place("rome")],
  ["London", paths.place("london")],
  ["Compare", paths.compare],
] as const;

export function SundayShell({ children }: { children: ReactNode }) {
  return (
    <div className="theme-sunday min-h-screen">
      <a href="#content" className="sr-only focus:not-sr-only focus:absolute focus:top-3 focus:left-3 focus:z-50 focus:bg-card focus:px-3 focus:py-2">
        Skip to content
      </a>
      <header className="border-b border-line">
        <div className="mx-auto flex max-w-6xl flex-wrap items-end justify-between gap-4 px-4 py-4">
          <Link href={paths.home} className="leading-none">
            <span className="block font-serif text-2xl">Somewhere Easy</span>
            <span className="mt-1 block text-[0.68rem] tracking-[0.22em] text-muted uppercase">Sunday supplement</span>
          </Link>
          <nav aria-label="Sunday supplement" className="flex flex-wrap gap-x-5 gap-y-2 text-sm">
            {links.map(([label, href]) => (
              <Link key={label} href={href} className="underline-offset-4 hover:underline">
                {label}
              </Link>
            ))}
          </nav>
        </div>
      </header>
      <main id="content">{children}</main>
      <footer className="mx-auto max-w-6xl border-t border-line px-4 py-8 text-sm text-muted">
        <p>Sample edition. Prices and hours are placeholders, not for booking. Photographs via Unsplash.</p>
        <p className="mt-2">
          <Link href="/concepts" className="underline">All three directions</Link>
        </p>
      </footer>
    </div>
  );
}
