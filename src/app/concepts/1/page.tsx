import type { Metadata } from "next";
import Link from "next/link";
import { bestMonths, destinations, getDestination, isFullGuide } from "@/lib/content";
import { summarize } from "@/lib/ratings";
import { Money } from "@/components/Money";
import { FlightCell } from "@/components/CompareTravel";
import { C1DeskLayout } from "@/components/concepts/c1/C1Desk";
import {
  bookAheadCount,
  conceptComparePath,
  conceptGuidePath,
  conceptSummary,
  midDailyTotal,
} from "@/components/concepts/shared";

export const metadata: Metadata = {
  title: "The Dispatch (Concept 1) — Somewhere Easy",
  description: "Editorial travel almanac with a calm planner desk sitting quietly in the margin.",
};

export default function Concept1Home() {
  const full = destinations.filter(isFullGuide);
  const countries = destinations.filter((d) => d.level === "country");
  const rome = getDestination("rome")!;
  const london = getDestination("london")!;

  return (
    <C1DeskLayout
      destinationSlug="rome"
      destinationName="your trip"
      sectionLabel="Front page"
      starters={[
        "Rome vs London for a first 4-day trip from the US",
        "Plan a calm October week in Europe and tell me what to book first",
        "Which city works better with young kids: Rome or London?",
      ]}
    >
      {/* Editorial Front-Page Lead (No giant stock photo or empty search bar) */}
      <header className="space-y-4 border-b border-[var(--c1-rule-strong)] pb-6">
        <div className="c1-mono flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] uppercase tracking-wider text-[var(--c1-muted)]">
          <span className="text-[var(--c1-accent)]">Vol. 01 · Sample Edition</span>
          <span aria-hidden>·</span>
          <span>Planning made effortless · US &amp; world travelers</span>
        </div>
        <h1 className="c1-serif text-4xl font-normal leading-[1.08] text-[var(--c1-ink)] sm:text-5xl">
          Fewer decisions, clearer answers — before you book.
        </h1>
        <p className="max-w-2xl text-base leading-relaxed text-[var(--c1-muted)] sm:text-lg">
          Concise destination almanacs built to take the hassle out of trip planning: best months, realistic budgets,
          what to reserve early, and a calm planner in the margin ready to build the itinerary for you.
        </p>

        {/* Direct index jumps */}
        <nav aria-label="Quick edition index" className="flex flex-wrap gap-2 pt-1 text-xs">
          <Link
            href={conceptGuidePath(1, rome)}
            className="border border-[var(--c1-ink)] bg-[var(--c1-ink)] px-3.5 py-2 font-medium text-white hover:bg-[var(--c1-accent)] hover:border-[var(--c1-accent)]"
          >
            Read Rome guide →
          </Link>
          <Link
            href={conceptGuidePath(1, getDestination("italy")!)}
            className="border border-[var(--c1-rule-strong)] bg-[var(--c1-surface)] px-3.5 py-2 font-medium text-[var(--c1-ink)] hover:border-[var(--c1-accent)]"
          >
            Italy hub
          </Link>
          <Link
            href={conceptComparePath(1, "rome", "london")}
            className="border border-[var(--c1-rule-strong)] bg-[var(--c1-surface)] px-3.5 py-2 font-medium text-[var(--c1-ink)] hover:border-[var(--c1-accent)]"
          >
            Rome vs London
          </Link>
        </nav>
      </header>

      {/* Full Guide Dossiers */}
      <section className="space-y-4">
        <div className="flex items-baseline justify-between gap-2">
          <div className="flex items-baseline gap-2">
            <span className="c1-mono text-xs text-[var(--c1-accent)]">01</span>
            <h2 className="c1-serif text-2xl font-medium">Complete city almanacs</h2>
          </div>
          <span className="c1-mono text-[11px] uppercase tracking-wider text-[var(--c1-muted)]">
            10 sections each
          </span>
        </div>

        <div className="grid gap-5 md:grid-cols-2">
          {full.map((d) => {
            const r = summarize(d);
            const mid = midDailyTotal(d);
            return (
              <article
                key={d.slug}
                className="flex flex-col justify-between border border-[var(--c1-rule-strong)] bg-[var(--c1-surface)] p-5"
              >
                <div className="space-y-3">
                  <div className="flex items-start justify-between gap-3 border-b border-[var(--c1-rule)] pb-3">
                    <div>
                      <div className="c1-mono text-[10px] uppercase tracking-wider text-[var(--c1-muted)]">
                        {d.parent === "italy" ? "Europe · Italy" : "Europe · United Kingdom"}
                      </div>
                      <h3 className="c1-serif mt-0.5 text-3xl font-medium text-[var(--c1-ink)]">
                        <Link href={conceptGuidePath(1, d)} className="hover:text-[var(--c1-accent)]">
                          {d.name}
                        </Link>
                      </h3>
                    </div>
                    <div className="text-right">
                      <div className="c1-serif text-3xl font-medium leading-none tabular-nums">
                        {r.overall?.toFixed(1)}
                      </div>
                      <div className="c1-mono mt-1 text-[10px] uppercase tracking-wider text-[var(--c1-muted)]">
                        {r.count} reviews
                      </div>
                    </div>
                  </div>

                  <p className="text-sm leading-relaxed text-[var(--c1-ink)]">{conceptSummary(d)}</p>

                  {/* Structured ledger strip */}
                  <dl className="grid grid-cols-2 gap-3 border-t border-[var(--c1-rule)] pt-3 text-xs">
                    <div>
                      <dt className="c1-mono text-[10px] uppercase tracking-wider text-[var(--c1-muted)]">
                        Book ahead
                      </dt>
                      <dd className="mt-1 font-medium text-[var(--c1-ink)]">
                        {bookAheadCount(d)} timed sights · {d.daysNeeded ?? "3–5"} days
                      </dd>
                    </div>
                    <div>
                      <dt className="c1-mono text-[10px] uppercase tracking-wider text-[var(--c1-muted)]">
                        Best months
                      </dt>
                      <dd className="mt-1 font-medium">{bestMonths(d)}</dd>
                    </div>
                    <div>
                      <dt className="c1-mono text-[10px] uppercase tracking-wider text-[var(--c1-muted)]">
                        Mid daily budget
                      </dt>
                      <dd className="c1-mono mt-1 font-medium tabular-nums">
                        {mid && d.currency ? <Money amount={mid} currency={d.currency} /> : "—"}
                      </dd>
                    </div>
                    <div>
                      <dt className="c1-mono text-[10px] uppercase tracking-wider text-[var(--c1-muted)]">Flight</dt>
                      <dd className="c1-mono mt-1 font-medium">
                        <FlightCell to={d} />
                      </dd>
                    </div>
                  </dl>
                </div>

                {/* Direct section deep-links (SEO spokes surfaced cleanly) */}
                <div className="mt-4 flex flex-wrap items-center gap-x-3 gap-y-1.5 border-t border-[var(--c1-rule)] pt-3 text-xs">
                  <Link href={conceptGuidePath(1, d)} className="font-semibold text-[var(--c1-accent)] underline">
                    Overview
                  </Link>
                  <Link href={conceptGuidePath(1, d, "when-to-go")} className="text-[var(--c1-muted)] hover:text-[var(--c1-ink)]">
                    When to go
                  </Link>
                  <Link href={conceptGuidePath(1, d, "where-to-stay")} className="text-[var(--c1-muted)] hover:text-[var(--c1-ink)]">
                    Stay
                  </Link>
                  <Link href={conceptGuidePath(1, d, "costs")} className="text-[var(--c1-muted)] hover:text-[var(--c1-ink)]">
                    Costs
                  </Link>
                  <Link href={conceptGuidePath(1, d, "things-to-do")} className="text-[var(--c1-muted)] hover:text-[var(--c1-ink)]">
                    Things to do
                  </Link>
                </div>
              </article>
            );
          })}
        </div>
      </section>

      {/* Head-to-head preview strip */}
      <section className="space-y-4 border-t border-[var(--c1-rule-strong)] pt-6">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <div className="flex items-baseline gap-2">
            <span className="c1-mono text-xs text-[var(--c1-accent)]">02</span>
            <h2 className="c1-serif text-2xl font-medium">Head-to-head briefing</h2>
          </div>
          <Link href={conceptComparePath(1, "rome", "london")} className="c1-mono text-xs text-[var(--c1-accent)] underline">
            Open full Rome vs London scorecard →
          </Link>
        </div>

        <Link
          href={conceptComparePath(1, "rome", "london")}
          className="block border border-[var(--c1-rule)] bg-[var(--c1-surface)] p-5 transition-colors hover:border-[var(--c1-accent)]"
        >
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <h3 className="c1-serif text-2xl font-medium text-[var(--c1-ink)]">Rome vs London</h3>
            <span className="c1-mono text-xs uppercase tracking-wider text-[var(--c1-teal-ink)]">
              First trip abroad · Side-by-side
            </span>
          </div>
          <div className="mt-3 grid gap-4 border-t border-[var(--c1-rule)] pt-3 text-sm sm:grid-cols-2">
            <div>
              <span className="c1-mono text-[11px] uppercase tracking-wider text-[var(--c1-accent-ink)]">
                Pick Rome for
              </span>
              <p className="mt-1 text-[var(--c1-muted)]">
                Lower daily budget ({midDailyTotal(rome)} EUR mid), outdoor piazza evenings, and food highlights.
              </p>
            </div>
            <div className="sm:border-l sm:border-[var(--c1-rule)] sm:pl-4">
              <span className="c1-mono text-[11px] uppercase tracking-wider text-[var(--c1-teal-ink)]">
                Pick London for
              </span>
              <p className="mt-1 text-[var(--c1-muted)]">
                Shorter East Coast flights, free world-class museums, West End theatre, and contactless Tube transit.
              </p>
            </div>
          </div>
        </Link>
      </section>

      {/* Country Hubs Index */}
      <section className="space-y-4 border-t border-[var(--c1-rule-strong)] pt-6">
        <div className="flex items-baseline gap-2">
          <span className="c1-mono text-xs text-[var(--c1-accent)]">03</span>
          <h2 className="c1-serif text-2xl font-medium">Europe country dossiers</h2>
        </div>
        <div className="divide-y divide-[var(--c1-rule)] border border-[var(--c1-rule)] bg-[var(--c1-surface)]">
          {countries.map((c) => (
            <Link
              key={c.slug}
              href={conceptGuidePath(1, c)}
              className="group grid gap-1 p-4 transition-colors hover:bg-[var(--c1-well)]/60 sm:grid-cols-[160px_1fr_auto] sm:items-baseline sm:gap-4"
            >
              <span className="c1-serif text-xl font-medium text-[var(--c1-ink)] group-hover:text-[var(--c1-accent)]">
                {c.name}
              </span>
              <span className="text-sm text-[var(--c1-muted)]">{conceptSummary(c)}</span>
              <span className="c1-mono text-xs text-[var(--c1-accent)]">Open →</span>
            </Link>
          ))}
        </div>
      </section>
    </C1DeskLayout>
  );
}
