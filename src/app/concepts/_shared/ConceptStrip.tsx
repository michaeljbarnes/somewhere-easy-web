"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { CONCEPTS } from "./meta";
import type { ConceptId } from "./paths";

const IDS: ConceptId[] = [1, 2, 3];

/**
 * Review chrome, not part of any design: says which direction this is, keeps the
 * sample-content label on every page, and switches direction on the same screen.
 */
export function ConceptStrip({ n }: { n: ConceptId }) {
  const path = usePathname();
  const rest = path.replace(/^\/concepts\/\d/, "");
  return (
    <aside aria-label="Design review" className="bg-k-ink font-sans text-[12px] leading-snug text-k-paper">
      <a href="#main" className="skip-link">
        Skip to content
      </a>
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-x-4 gap-y-1 px-4 py-1.5">
        <p>
          <span className="text-k-dim">Direction {n} of 3:</span> <strong className="font-semibold">{CONCEPTS[n].name}</strong>
          <span className="text-k-dim"> · Sample content, not fact checked</span>
        </p>
        <nav aria-label="Switch direction" className="flex items-center gap-1">
          {IDS.map((id) => (
            <Link
              key={id}
              href={`/concepts/${id}${rest}`}
              aria-current={id === n ? "page" : undefined}
              aria-label={`Direction ${id}: ${CONCEPTS[id].name}, same screen`}
              className={`grid h-6 min-w-6 place-items-center rounded-full px-1.5 font-semibold ${
                id === n ? "bg-k-paper text-k-ink" : "text-k-paper hover:bg-white/15"
              }`}
            >
              {id}
            </Link>
          ))}
          <Link href="/concepts" className="ml-2 underline underline-offset-2">
            All directions
          </Link>
        </nav>
      </div>
    </aside>
  );
}
