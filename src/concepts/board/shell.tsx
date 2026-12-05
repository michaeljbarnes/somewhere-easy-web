"use client";

import Link from "next/link";
import type { ReactNode } from "react";
import { city, isPlaceSlug } from "@/concepts/shared/facts";
import { conceptPaths } from "@/concepts/shared/paths";
import { draftLines, settledCount, useDraft } from "@/concepts/board/draft";

const paths = conceptPaths(3);

const LINKS = [
  ["Start", paths.home],
  ["Italy", paths.italy],
  ["Rome", paths.place("rome")],
  ["London", paths.place("london")],
  ["Compare", paths.compare],
] as const;

export function BoardShell({ children }: { children: ReactNode }) {
  return (
    <div className="theme-board min-h-screen pb-36">
      <a
        href="#content"
        className="sr-only focus:not-sr-only focus:absolute focus:top-3 focus:left-3 focus:z-50 focus:rounded-md focus:bg-card focus:px-3 focus:py-2"
      >
        Skip to content
      </a>
      <div className="mx-auto max-w-3xl px-4">
        <header className="py-4">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <Link href={paths.home} className="text-lg font-semibold tracking-tight">
              Somewhere Easy
            </Link>
            <p className="text-xs tracking-[0.16em] text-muted uppercase">Decision board</p>
          </div>
          <nav aria-label="Decision board" className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-sm">
            {LINKS.map(([label, href]) => (
              <Link key={label} href={href} className="underline-offset-4 hover:underline">
                {label}
              </Link>
            ))}
          </nav>
        </header>
        <main id="content" className="pb-6">
          {children}
        </main>
        <footer className="border-t border-line py-6 text-sm text-muted">
          <p>Sample edition. Prices, hours and reviews are placeholders, not for booking.</p>
          <p className="mt-2">
            <Link href="/concepts" className="underline">
              All three directions
            </Link>
          </p>
        </footer>
      </div>
      <Ticket />
    </div>
  );
}

function Ticket() {
  const { ready, draft, clear } = useDraft();
  const name = draft.place && isPlaceSlug(draft.place) ? city(draft.place).name : undefined;
  const lines = draftLines(draft, name);
  const count = settledCount(draft);
  const place = draft.place ?? "rome";

  return (
    <aside className="fixed inset-x-0 bottom-0 z-30 border-t border-line bg-card" aria-label="Trip draft">
      <div className="mx-auto flex max-w-3xl flex-wrap items-center justify-between gap-3 px-4 py-3">
        <div className="min-w-0">
          <p className="text-xs tracking-[0.14em] text-muted uppercase">Trip draft · {ready ? count : 0} settled</p>
          <p className="truncate text-sm">{!ready || lines.length === 0 ? "Nothing settled yet." : lines.join(" · ")}</p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Link href={paths.chat(place)} className="rounded-full bg-sea px-3 py-2 text-sm font-medium text-white">
            Hand to planner
          </Link>
          <Link href={paths.signup(place)} className="rounded-full border border-line px-3 py-2 text-sm">
            Save
          </Link>
          {count > 0 && (
            <button type="button" onClick={clear} className="text-sm text-muted underline">
              Clear
            </button>
          )}
        </div>
      </div>
    </aside>
  );
}
