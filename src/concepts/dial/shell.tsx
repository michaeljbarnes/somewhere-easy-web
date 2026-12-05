"use client";

import Link from "next/link";
import type { ReactNode } from "react";
import { conceptPaths } from "@/concepts/shared/paths";
import { ProfileChip } from "@/concepts/dial/profile";

const paths = conceptPaths(1);

const LINKS = [
  ["Italy", paths.italy],
  ["Rome", paths.place("rome")],
  ["London", paths.place("london")],
  ["Compare", paths.compare],
  ["Planner", paths.chat("rome")],
] as const;

export function DialShell({ children }: { children: ReactNode }) {
  return (
    <div className="theme-dial min-h-screen">
      <a
        href="#content"
        className="sr-only focus:not-sr-only focus:absolute focus:top-3 focus:left-3 focus:z-50 focus:rounded-md focus:bg-card focus:px-3 focus:py-2"
      >
        Skip to content
      </a>
      <div className="mx-auto max-w-3xl px-4">
        <header className="border-b border-line py-4">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <Link href={paths.home} className="font-serif text-2xl leading-none">
                Somewhere Easy
              </Link>
              <p className="mt-1 text-xs tracking-[0.16em] text-muted uppercase">The Ease Dial</p>
            </div>
            <ProfileChip href={paths.setting} />
          </div>
          <nav aria-label="Ease Dial" className="mt-4 flex flex-wrap gap-x-4 gap-y-2 text-sm">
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
        <footer className="border-t border-line py-8 text-sm text-muted">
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
