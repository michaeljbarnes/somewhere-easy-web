import type { Metadata } from "next";
import { ConceptIndexCard } from "@/components/concepts/shared";

export const metadata: Metadata = { title: "Three design directions", description: "Three competing redesigns of Somewhere Easy, built as real pages on the Rome and London sample guides.", robots: { index: false } };

export default function ConceptsIndex() {
  return (
    <div className="space-y-8 py-4">
      <header className="max-w-3xl space-y-3">
        <p className="font-mono text-xs tracking-[0.25em] uppercase text-muted">Design competition · Sample content</p>
        <h1 className="text-4xl leading-tight md:text-5xl">Three ways to get somewhere, handled. Pick the one that hands you the least to do.</h1>
        <p className="text-lg text-muted">Each direction is a working site on the same Rome and London guides: home, Italy, the Rome guide and its tabs, Rome vs London, the planner chat and the free-account gate. Same facts. Different idea of who does the work — in all three, it’s us, not you.</p>
      </header>
      <div className="grid gap-4 lg:grid-cols-3">
        <ConceptIndexCard n="01" name="The Verdict" thesis="A guide should answer, not list. Tell us who you are — we decide where, when and what to book, and hand you the short version." href="/concepts/1" className="bg-vpaper text-vink ring-1 ring-vink/10 focus-visible:ring-vaccent">
          <p className="font-serif text-lg">“Couples? Go. October, Monti, two tickets booked for you. Done.”</p>
        </ConceptIndexCard>
        <ConceptIndexCard n="02" name="Three Days" thesis="People don’t plan destinations. They plan days. The guide is the trip, hour by hour, already walkable." href="/concepts/2" className="bg-dnight text-white focus-visible:ring-daccent">
          <p className="font-mono text-sm text-white/80">09:00 Colosseum → 13:00 Monti → 19:30 Trastevere</p>
        </ConceptIndexCard>
        <ConceptIndexCard n="03" name="Set Once, Handled" thesis="Tell us how you travel, once. We turn it into dates, a base, a pace and a booking list — for Rome and every trip after." href="/concepts/3" className="bg-epaper text-eink ring-1 ring-eink/10 focus-visible:ring-eaccent">
          <p className="font-serif text-lg">Set how you travel → <strong>we’d book October, base you in Monti, and handle the tickets.</strong></p>
        </ConceptIndexCard>
      </div>
      <p className="max-w-3xl text-sm text-muted">Start anywhere. Every direction keeps each guide tab on its own URL with real headings and text, works at 320 px, and leads to the same promise: first planner chat free, then a free account.</p>
    </div>
  );
}
