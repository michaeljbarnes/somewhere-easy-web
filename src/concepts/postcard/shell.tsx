import Link from "next/link";
import type { ReactNode } from "react";
import { conceptPaths } from "@/concepts/shared/paths";

const paths = conceptPaths(3);
const links = [
  ["Italy", paths.italy],
  ["Rome", paths.place("rome")],
  ["London", paths.place("london")],
  ["Compare", paths.compare],
] as const;

export function PostcardShell({ children }: { children: ReactNode }) {
  return (
    <div className="theme-postcard min-h-screen">
      <a href="#content" className="sr-only focus:not-sr-only focus:absolute focus:top-3 focus:left-3 focus:z-50 focus:bg-card focus:px-3 focus:py-2">
        Skip to content
      </a>
      <header className="bg-paper">
        <div className="mx-auto flex max-w-6xl flex-wrap items-baseline justify-between gap-3 px-4 py-4">
          <Link href={paths.home} className="text-xs tracking-[0.28em] uppercase">Somewhere Easy</Link>
          <nav aria-label="Postcard" className="flex flex-wrap gap-x-4 gap-y-2 text-xs tracking-[0.16em] uppercase">
            {links.map(([label, href]) => (
              <Link key={label} href={href} className="underline-offset-4 hover:underline">{label}</Link>
            ))}
          </nav>
        </div>
      </header>
      <main id="content">{children}</main>
      <footer className="mx-auto max-w-6xl px-4 py-8 text-xs tracking-wide text-muted">
        <p>Sample guide. Figures are placeholders. Photographs via Unsplash.</p>
        <p className="mt-2"><Link href="/concepts" className="underline">All three directions</Link></p>
      </footer>
    </div>
  );
}
