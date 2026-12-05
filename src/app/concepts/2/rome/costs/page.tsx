import type { Metadata } from "next";
import { C2RomeHead, C2ChatCTA } from "@/components/concepts/C2RomeShell";
import { rome, SampleNote } from "@/components/concepts/shared";

export const metadata: Metadata = { title: "Rome costs by the day — concept 2", description: "What each Rome day costs at four budget levels, per person per day.", robots: { index: false } };

export default function C2Costs() {
  const mid = rome.budget!.find((b) => b.tier === "Mid")!; const total = mid.stay + mid.food + mid.transport + mid.activities;
  return (
    <div className="space-y-8">
      <C2RomeHead title="What a day costs" active="Costs"><p className="mt-2 max-w-2xl text-lg opacity-80">Budget the day, not the trip. Three Rome days at mid level: about €{total * 3}, before flights.</p></C2RomeHead>
      <section aria-labelledby="tiers"><h2 id="tiers" className="sr-only">Budget tiers</h2>
        <div className="space-y-3">{rome.budget!.map((b) => { const t = b.stay + b.food + b.transport + b.activities; return (
          <article key={b.tier} className={`flex flex-wrap items-center gap-x-6 gap-y-2 rounded-[1.25rem] px-5 py-4 ring-1 ${b.tier === "Mid" ? "bg-dnight text-white" : "bg-white ring-dink/10"}`}>
            <h3 className="w-24 font-serif text-xl font-bold">{b.tier}</h3><p className="font-serif text-3xl font-bold">€{t}<span className="text-sm font-normal opacity-60"> / day</span></p>
            <p className="font-mono text-xs opacity-70">Stay €{b.stay} · Food €{b.food} · Getting around €{b.transport} · Sights €{b.activities}</p>
          </article>); })}</div>
      </section>
      <section className="rounded-[1.25rem] bg-white p-6 ring-1 ring-dink/10"><h2 className="font-serif text-2xl font-bold">Priced into your days (sample)</h2>
        <ul className="mt-3 grid gap-x-8 sm:grid-cols-2">{rome.everydayPrices!.map((p) => <li key={p.item} className="flex justify-between gap-4 border-b border-dink/10 py-2"><span>{p.item}</span><strong>€{p.price}</strong></li>)}</ul>
        <p className="mt-3 text-sm opacity-75">Day 1’s sights are mostly one Colosseum ticket; Day 3’s Borghese is the other paid anchor. The piazzas in between are free.</p>
      </section>
      <C2ChatCTA /><SampleNote />
    </div>
  );
}
