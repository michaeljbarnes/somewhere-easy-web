import type { Metadata } from "next";
import Link from "next/link";
import { CONCEPTS, screens } from "./_shared/meta";
import type { ConceptId } from "./_shared/paths";

export const metadata: Metadata = {
  title: "Design directions",
  description: "Three design directions for Somewhere Easy, built on the Rome and London sample guides.",
  robots: { index: false, follow: false },
};

const IDS: ConceptId[] = [1, 2, 3];

export default function ConceptsIndex() {
  return (
    <div data-concept="0" className="bg-k-paper font-sans text-k-ink">
      <main id="main" className="mx-auto max-w-5xl px-5 pt-12 pb-20 sm:pt-20">
        <p className="text-sm font-medium tracking-wide text-t-muted uppercase">Somewhere Easy redesign</p>
        <h1 className="mt-3 max-w-3xl text-4xl leading-[1.05] font-semibold tracking-tight sm:text-6xl">
          Three ideas about how people plan a trip.
        </h1>
        <p className="mt-5 max-w-2xl text-lg text-t-muted">
          Each direction is a working copy of the site built on the same Rome and London sample guides, the same URLs and
          the same planner chat. What changes is the idea of how a traveler gets from a search result to a decision, and
          from a decision to the planner.
        </p>

        <ol className="mt-12 space-y-4">
          {IDS.map((n) => (
            <li key={n} className="border-t-2 border-k-ink pt-5 pb-8">
              <div className="grid gap-x-10 gap-y-4 md:grid-cols-[minmax(0,5fr)_minmax(0,6fr)]">
                <div>
                  <p className="text-sm text-t-muted">
                    Direction {n} · {CONCEPTS[n].idea}
                  </p>
                  <h2 className="mt-1 text-3xl font-semibold tracking-tight sm:text-4xl">
                    <Link href={`/concepts/${n}`} className="underline decoration-2 underline-offset-4 hover:no-underline">
                      {CONCEPTS[n].name}
                    </Link>
                  </h2>
                  <p className="mt-3 text-lg leading-snug">{CONCEPTS[n].thesis}</p>
                </div>
                <nav aria-label={`${CONCEPTS[n].name} screens`}>
                  <ul className="flex flex-wrap gap-2 text-sm">
                    {screens(n).map((s) => (
                      <li key={s.href}>
                        <Link href={s.href} className="block rounded-full border border-t-edge px-3 py-1.5 hover:border-k-ink hover:bg-t-soft">
                          {s.label}
                        </Link>
                      </li>
                    ))}
                  </ul>
                </nav>
              </div>
            </li>
          ))}
        </ol>

        <p className="max-w-2xl border-t border-t-rule pt-5 text-sm text-t-muted">
          All guide content, prices and reviews are samples and have not been fact checked. The live pages are unchanged:{" "}
          <Link href="/" className="underline">
            back to the current site
          </Link>
          .
        </p>
      </main>
    </div>
  );
}
