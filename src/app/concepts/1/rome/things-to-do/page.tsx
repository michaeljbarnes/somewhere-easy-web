import type { Metadata } from "next";
import { C1RomeHead, C1ChatCTA } from "@/components/concepts/C1RomeShell";
import { romePlaces, SampleNote } from "@/components/concepts/shared";

export const metadata: Metadata = { title: "Things to do in Rome — concept 1", description: "Rome things to do as decisions: the must-sees, what to book ahead, and what to skip if time is short.", robots: { index: false } };

export default function C1Do() {
  const must = romePlaces.filter((p) => p.tier === "must-see"); const rest = romePlaces.filter((p) => p.tier !== "must-see");
  return (
    <div className="space-y-8">
      <C1RomeHead title="Things to do"><p className="mt-2 text-lg opacity-80">Six must-sees. Everything else is a bonus.</p></C1RomeHead>
      <section className="rounded-[1.75rem] border-l-8 border-vaccent bg-white p-6 ring-1 ring-vink/10 sm:p-8">
        <h2 className="font-serif text-3xl font-bold">Verdict: one big sight each morning. Book two of them now.</h2>
        <p className="mt-2 max-w-prose leading-relaxed opacity-85">The Colosseum and the Vatican sell out weeks ahead. The rest of Rome — piazzas, Trastevere at dusk, the Pantheon — is free, walkable and better unplanned.</p>
      </section>
      <section aria-labelledby="must"><h2 id="must" className="font-serif text-3xl font-bold">The must-sees, judged</h2>
        <ul className="mt-4 grid gap-3 md:grid-cols-2">{must.map((p) => (
          <li key={p.id} className="rounded-[1.25rem] bg-white p-5 ring-1 ring-vink/10">
            <h3 className="font-serif text-xl font-bold">{p.name}</h3><p className="mt-1 leading-relaxed opacity-85">{p.why}</p>
            <p className="mt-2 font-mono text-xs opacity-60">{p.timeNeeded} · {p.neighborhood}{p.bookAhead ? ` · Book: ${p.bookAhead}` : " · No booking"}{p.priceLevel === 0 ? " · Free" : ""}</p>
          </li>))}</ul>
      </section>
      <section aria-labelledby="rest"><h2 id="rest" className="font-serif text-3xl font-bold">If you have energy left</h2>
        <ul className="mt-4 divide-y divide-vink/10 rounded-[1.25rem] bg-white px-5 ring-1 ring-vink/10">{rest.map((p) => (
          <li key={p.id} className="flex flex-wrap justify-between gap-2 py-3"><span><strong>{p.name}.</strong> <span className="opacity-80">{p.description}</span></span><span className="font-mono text-xs whitespace-nowrap opacity-60">{p.timeNeeded}</span></li>))}</ul>
      </section>
      <C1ChatCTA /><SampleNote />
    </div>
  );
}
