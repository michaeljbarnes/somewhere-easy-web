import type { Metadata } from "next";
import { C1RomeHead, C1ChatCTA } from "@/components/concepts/C1RomeShell";
import { rome, SampleNote } from "@/components/concepts/shared";

export const metadata: Metadata = { title: "What Rome costs — concept 1", description: "Rome costs per person per day by budget tier, plus everyday sample prices.", robots: { index: false } };

export default function C1Costs() {
  return (
    <div className="space-y-8">
      <C1RomeHead title="Costs"><p className="mt-2 text-lg opacity-80">What a day in Rome actually costs, per person.</p></C1RomeHead>
      <section className="rounded-[1.75rem] border-l-8 border-vaccent bg-white p-6 ring-1 ring-vink/10 sm:p-8">
        <h2 className="font-serif text-3xl font-bold">Verdict: plan on €220 a day for a comfortable mid trip.</h2>
        <p className="mt-2 max-w-prose leading-relaxed opacity-85">Beds are the lever — food in Rome is excellent value. Staying in Testaccio or near Termini cuts the stay line without cutting the trip.</p>
      </section>
      <section aria-labelledby="tiers"><h2 id="tiers" className="sr-only">Daily budget tiers</h2>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">{rome.budget!.map((b) => { const total = b.stay + b.food + b.transport + b.activities; return (
          <article key={b.tier} className={`rounded-[1.25rem] p-5 ring-1 ${b.tier === "Mid" ? "bg-vpine text-white" : "bg-white ring-vink/10"}`}>
            <h3 className="font-serif text-xl font-bold">{b.tier}</h3><p className="font-serif text-4xl font-bold">€{total}<span className="text-base font-normal opacity-60"> / day</span></p>
            <dl className="mt-3 space-y-1 text-sm opacity-85"><div className="flex justify-between"><dt>Stay</dt><dd>€{b.stay}</dd></div><div className="flex justify-between"><dt>Food</dt><dd>€{b.food}</dd></div><div className="flex justify-between"><dt>Transport</dt><dd>€{b.transport}</dd></div><div className="flex justify-between"><dt>Activities</dt><dd>€{b.activities}</dd></div></dl>
          </article>); })}</div>
      </section>
      <section className="rounded-[1.25rem] bg-white p-6 ring-1 ring-vink/10"><h2 className="font-serif text-2xl font-bold">Everyday prices (sample)</h2>
        <ul className="mt-3 grid gap-x-8 sm:grid-cols-2">{rome.everydayPrices!.map((p) => <li key={p.item} className="flex justify-between gap-4 border-b border-vink/10 py-2"><span>{p.item}</span><strong>€{p.price}</strong></li>)}</ul>
      </section>
      <C1ChatCTA /><SampleNote />
    </div>
  );
}
