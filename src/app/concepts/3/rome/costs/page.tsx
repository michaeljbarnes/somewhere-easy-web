import type { Metadata } from "next";
import { C3RomeHead, C3ChatCTA } from "@/components/concepts/C3RomeShell";
import { rome, SampleNote } from "@/components/concepts/shared";

export const metadata: Metadata = { title: "What your Rome trip costs — concept 3", description: "Rome daily costs at four levels, matched to what you said you’d spend — beds are where the money goes, not food.", robots: { index: false } };

export default function C3Costs() {
  return (
    <div className="space-y-8">
      <C3RomeHead title="What it costs, handled" active="Costs"><p className="mt-2 max-w-2xl text-lg opacity-80">You set what you’d spend; we build the days inside it. In Rome the money goes on beds — food stays generous at every level.</p></C3RomeHead>
      <section aria-labelledby="tiers"><h2 id="tiers" className="sr-only">Budget tiers</h2>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">{rome.budget!.map((b) => { const t = b.stay + b.food + b.transport + b.activities; return (
          <article key={b.tier} className={`rounded-[1.5rem] p-5 ${b.tier === "Mid" ? "bg-eaccent text-white" : "bg-white shadow-sm"}`}>
            <h3 className="font-black">{b.tier}</h3><p className="text-4xl font-black">€{t}<span className="text-sm font-normal opacity-60">/day</span></p>
            <div className="mt-3 space-y-2 text-sm">{[["Stay", b.stay], ["Food", b.food], ["Around", b.transport], ["Sights", b.activities]].map(([k, v]) => (
              <div key={k as string}><div className="flex justify-between"><span>{k}</span><strong>€{v}</strong></div><div className={`mt-1 h-1.5 rounded-full ${b.tier === "Mid" ? "bg-white/25" : "bg-eink/10"}`}><div className={`h-full rounded-full ${b.tier === "Mid" ? "bg-white" : "bg-eaccent"}`} style={{ width: `${Math.min(100, ((v as number) / t) * 100 * 2)}%` }} /></div></div>
            ))}</div>
          </article>); })}</div>
      </section>
      <section className="rounded-[1.5rem] bg-white p-6 shadow-sm"><h2 className="text-2xl font-black">Everyday anchors (sample)</h2>
        <ul className="mt-3 grid gap-x-8 sm:grid-cols-2">{rome.everydayPrices!.map((p) => <li key={p.item} className="flex justify-between gap-4 border-b border-eink/10 py-2"><span>{p.item}</span><strong>€{p.price}</strong></li>)}</ul>
      </section>
      <C3ChatCTA /><SampleNote />
    </div>
  );
}
