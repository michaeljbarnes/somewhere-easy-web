import type { Metadata } from "next";
import Link from "next/link";
import { destinations, getDestination } from "@/lib/content";
import { C3EuropeAtlas } from "@/components/concepts/c3/C3AtlasVisuals";
import { C3ConciergeDock } from "@/components/concepts/c3/C3ConciergeDock";
import { conceptComparePath, conceptGuidePath } from "@/components/concepts/shared";

export const metadata: Metadata = {
  title: "The Atlas Folio (Concept 3) — Somewhere Easy",
  description: "Spatial wayfinding and five concrete trip decisions mapped clearly in space and time.",
};

export default function Concept3Home() {
  const citiesAndRegions = destinations.filter((d) => d.level === "city" || d.level === "region");
  const rome = getDestination("rome")!;
  const italy = getDestination("italy")!;

  const decisions = [
    {
      step: "01",
      question: "Deciding between two capitals?",
      title: "Rome vs London",
      note: "Compare experience profiles, flight hours, daily costs, and October weather side by side.",
      href: conceptComparePath(3, "rome", "london"),
    },
    {
      step: "02",
      question: "Picking the right month?",
      title: "When to go to Rome",
      note: "April, May, and October hit the sweet spot; July and August bring 88°F heat.",
      href: conceptGuidePath(3, rome, "when-to-go"),
    },
    {
      step: "03",
      question: "Choosing where to sleep?",
      title: "Rome neighborhood map",
      note: "Compare Monti, Prati, Trastevere, and Centro Storico relative to the river and sights.",
      href: conceptGuidePath(3, rome, "where-to-stay"),
    },
    {
      step: "04",
      question: "Planning an Italy rail route?",
      title: "Italy corridor folio",
      note: "See how Rome, Florence, Venice, and the Amalfi Coast link up by rail and ferry.",
      href: conceptGuidePath(3, italy),
    },
  ];

  return (
    <div className="space-y-10">
      <header className="max-w-2xl space-y-3">
        <div className="c3-mono text-[11px] uppercase tracking-[0.18em] text-[var(--c3-accent)]">
          Atlas Folio · Five decisions, calmly handled
        </div>
        <h1 className="c3-serif text-4xl font-normal leading-[1.08] text-[var(--c3-ink)] sm:text-5xl">
          Every trip comes down to five clear decisions.
        </h1>
        <p className="text-base leading-relaxed text-[var(--c3-muted)]">
          Skip twenty open tabs. Use the Europe atlas to narrow down where, when, where to stay, what to book early,
          and what it costs — or ask the concierge bar below to assemble the whole plan for you.
        </p>
      </header>

      {/* Interactive Cartographic Atlas — replaces generic hero photo + search box */}
      <C3EuropeAtlas places={citiesAndRegions} />

      {/* Decision-First Pathways */}
      <section className="space-y-4">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h2 className="c3-serif text-2xl font-medium">Start with the decision you are stuck on</h2>
          <Link href={conceptGuidePath(3, italy)} className="c3-mono text-xs text-[var(--c3-accent)] underline">
            Open Italy hub →
          </Link>
        </div>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {decisions.map((d) => (
            <Link
              key={d.step}
              href={d.href}
              className="group flex flex-col justify-between rounded-xl border border-[var(--c3-border)] bg-[var(--c3-surface)] p-4 transition-colors hover:border-[var(--c3-accent)]"
            >
              <div className="space-y-1.5">
                <div className="c3-mono text-[11px] text-[var(--c3-accent)]">
                  {d.step} · {d.question}
                </div>
                <h3 className="c3-serif text-xl font-medium text-[var(--c3-ink)] group-hover:text-[var(--c3-accent)]">
                  {d.title}
                </h3>
                <p className="text-xs leading-relaxed text-[var(--c3-muted)]">{d.note}</p>
              </div>
              <span className="c3-mono mt-4 inline-block text-[11px] font-medium text-[var(--c3-accent)]">
                Open folio →
              </span>
            </Link>
          ))}
        </div>
      </section>

      <C3ConciergeDock
        destinationSlug="rome"
        destinationName="Rome or London"
        stepTitle="Atlas overview"
        visitedSteps={["Europe Atlas"]}
        starters={[
          "Rome vs London for a calm first trip from New York",
          "What do I need to book 3 weeks ahead in Rome?",
          "Compare Monti and Prati in Rome for a couple",
        ]}
      />
    </div>
  );
}
