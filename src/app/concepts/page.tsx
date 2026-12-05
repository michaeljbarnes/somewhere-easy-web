import type { Metadata } from "next";
import Link from "next/link";
import { CONCEPTS, screens } from "./_shared/meta";
import type { ConceptId } from "./_shared/paths";
import { Pic } from "./_shared/Pic";
import { PHOTOS } from "./_shared/photos";

export const metadata: Metadata = {
  title: "Design directions for the guides",
  description: "Three design directions for the Somewhere Easy destination guides, built on the Rome and London sample guides.",
  robots: { index: false, follow: false },
};

const IDS: ConceptId[] = [1, 2, 3];
const COVERS = { 1: PHOTOS.rome, 2: PHOTOS.trastevere, 3: PHOTOS["colosseum-dusk"] } as const;

export default function ConceptsIndex() {
  return (
    <div data-concept="0" className="bg-k-paper font-sans text-k-ink">
      <main id="main" className="mx-auto max-w-5xl px-5 pt-12 pb-20 sm:pt-20">
        <p className="text-sm font-medium tracking-wide text-k-muted uppercase">Somewhere Easy guides · redesign, second brief</p>
        <h1 className="mt-3 max-w-3xl text-4xl leading-[1.05] font-semibold tracking-tight sm:text-6xl">Three ways to make a guide a pleasure to read.</h1>
        <p className="mt-5 max-w-2xl text-lg text-k-muted">
          These are the destination guides people find on Google and read, not the trip-planning app. Each direction is a working copy of
          the guides on the same sample content and the same URLs. The planner chat is a small invitation on the page, and it opens the
          existing chat.
        </p>

        <ol className="mt-12">
          {IDS.map((n) => {
            const c = CONCEPTS[n];
            return (
              <li key={n} className="border-t-2 border-k-ink pt-5 pb-10">
                <div className="grid gap-x-10 gap-y-5 md:grid-cols-[minmax(0,5fr)_minmax(0,6fr)]">
                  <div>
                    <p className="text-sm text-k-muted">
                      Direction {n} · {c.kind}
                    </p>
                    <h2 className="mt-1 text-3xl font-semibold tracking-tight sm:text-4xl">
                      <Link href={`/concepts/${n}`} className="underline decoration-2 underline-offset-4 hover:no-underline">
                        {c.name}
                      </Link>
                    </h2>
                    <p className="mt-3 text-lg leading-snug">{c.thesis}</p>
                    <Pic photo={COVERS[n]} sizes="(min-width: 768px) 24rem, 100vw" max={960} decorative className="mt-5 aspect-[3/2] w-full" />
                  </div>
                  <div className="space-y-5 text-[15px] leading-relaxed">
                    <div>
                      <h3 className="text-sm font-semibold">Follows</h3>
                      <p className="mt-1">
                        <a href={c.primary.url} rel="noreferrer" className="underline underline-offset-2">
                          {c.primary.name}
                        </a>
                        . {c.primary.keeps}
                      </p>
                    </div>
                    <div>
                      <h3 className="text-sm font-semibold">Borrows a detail from</h3>
                      <ul className="mt-1 space-y-1">
                        {c.details.map((x) => (
                          <li key={x.name}>
                            <a href={x.url} rel="noreferrer" className="underline underline-offset-2">
                              {x.name}
                            </a>
                            . {x.takes}
                          </li>
                        ))}
                      </ul>
                    </div>
                    <div>
                      <h3 className="text-sm font-semibold">Pictures</h3>
                      <p className="mt-1">{c.artDirection}</p>
                    </div>
                    <nav aria-label={`${c.name} screens`}>
                      <h3 className="text-sm font-semibold">Screens</h3>
                      <ul className="mt-2 flex flex-wrap gap-2 text-sm">
                        {screens(n).map((s) => (
                          <li key={s.href}>
                            <Link href={s.href} className="block rounded-full border border-k-muted px-3 py-1.5 hover:border-k-ink hover:bg-k-soft">
                              {s.label}
                            </Link>
                          </li>
                        ))}
                      </ul>
                    </nav>
                  </div>
                </div>
              </li>
            );
          })}
        </ol>

        <div className="max-w-2xl space-y-3 border-t border-k-rule pt-5 text-sm text-k-muted">
          <p>All guide content, prices and reviews are samples and have not been fact checked.</p>
          <p>
            The photographs are freely licensed and credited where they appear.{" "}
            <Link href="/concepts/credits" className="underline">
              See every photo credit
            </Link>
            . The live pages are unchanged:{" "}
            <Link href="/" className="underline">
              back to the current site
            </Link>
            .
          </p>
        </div>
      </main>
    </div>
  );
}
