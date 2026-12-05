import type { Metadata } from "next";
import Link from "next/link";
import { rome, london, romeRating, londonRating, midBudget, SampleNote } from "@/components/concepts/shared";

export const metadata: Metadata = { title: "Rome vs London on the ease dial — concept 3", description: "Rome vs London scored dial by dial: arrival, language, walking, weather and cost.", robots: { index: false } };

const DIALS: [string, (d: typeof rome) => number, string][] = [
  ["Arrival", (d) => d.ease!.arrival[0], "Getting in from the airport"],
  ["Getting around", (d) => d.ease!.gettingAround[0], "Day-to-day movement"],
  ["Language", (d) => d.ease!.language[0], "Being understood"],
  ["Accessibility", (d) => d.ease!.accessibility[0], "Steps, lifts, cobbles"],
  ["Planning", (d) => d.ease!.planning[0], "How much to book ahead"],
  ["Safety feel", (d) => d.ease!.safety[0], "From the guide’s ease scores"],
];

export default function C3Compare() {
  return (
    <div className="space-y-8 pt-6">
      <nav aria-label="Breadcrumb" className="font-mono text-xs tracking-widest uppercase opacity-60"><Link href="/concepts/3" className="underline">Home</Link> / Dial duel</nav>
      <h1 className="text-5xl font-black tracking-tight">Rome vs London, dial by dial.</h1>
      <p className="max-w-3xl text-lg leading-relaxed opacity-80">No single winner — six dials. London glides. Rome glows. Which friction can you not stand? That is your answer.</p>
      <section className="rounded-[2rem] bg-white p-6 shadow-sm sm:p-7" aria-labelledby="duel">
        <h2 id="duel" className="sr-only">Dial by dial comparison</h2>
        <div className="mb-4 flex justify-between font-black"><span className="text-eaccent">● Rome {romeRating.overall?.toFixed(1)}/5</span><span>London {londonRating.overall?.toFixed(1)}/5 ●</span></div>
        <ul className="space-y-5">{DIALS.map(([label, get, hint]) => { const r = get(rome), l = get(london); return (
          <li key={label}>
            <div className="flex flex-wrap justify-between gap-2"><span className="font-bold">{label} <span className="font-normal opacity-60">— {hint}</span></span><span className="font-mono text-sm">{r}/5 vs {l}/5</span></div>
            <div className="mt-2 space-y-1.5">
              <div className="flex items-center gap-2"><span className="w-14 font-mono text-xs">ROME</span><div className="h-3 flex-1 overflow-hidden rounded-full bg-eink/10"><div className="h-full rounded-full bg-eaccent" style={{ width: `${r * 20}%` }} /></div></div>
              <div className="flex items-center gap-2"><span className="w-14 font-mono text-xs">LONDON</span><div className="h-3 flex-1 overflow-hidden rounded-full bg-eink/10"><div className="h-full rounded-full bg-eink" style={{ width: `${l * 20}%` }} /></div></div>
            </div>
          </li> ); })}</ul>
        <dl className="mt-6 grid grid-cols-2 gap-3 border-t border-eink/10 pt-4 text-center sm:grid-cols-4">
          {[["Rome mid/day", `€${midBudget(rome)?.total}`], ["London mid/day", `£${midBudget(london)?.total}`], ["Rome best", "Oct"], ["London best", "May"]].map(([k, v]) => <div key={k}><dt className="text-[11px] tracking-widest uppercase opacity-60">{k}</dt><dd className="text-xl font-black">{v}</dd></div>)}
        </dl>
      </section>
      <section className="grid gap-4 md:grid-cols-2">
        <div className="rounded-[2rem] bg-eaccent p-6 text-white"><h2 className="text-2xl font-black">Your dials say Rome if…</h2><p className="mt-2 leading-relaxed text-white/90">Heat and food dials are high, walking is fine, and you can pick your month. Rome’s low dial is accessibility — plan around it or pick Prati.</p><Link href="/concepts/3/rome" className="mt-4 inline-block font-bold underline underline-offset-4">Tune Rome →</Link></div>
        <div className="rounded-[2rem] bg-eink p-6 text-white"><h2 className="text-2xl font-black">Your dials say London if…</h2><p className="mt-2 leading-relaxed text-white/85">Planning and language dials must be effortless, kids are along, or it is a first trip. London’s low dial is price — £{midBudget(london)?.total} a day at mid level. Live guide: <a href="/guides/europe/united-kingdom/london" className="underline underline-offset-4">London today</a>.</p></div>
      </section>
      <section className="rounded-[2rem] bg-white p-6 text-center shadow-sm"><h2 className="text-2xl font-black">Set the dials once. The chat remembers.</h2><Link href="/concepts/3/chat" className="mt-4 inline-block rounded-full bg-eaccent px-6 py-3 font-black text-white focus:outline-none focus-visible:ring-2">Chat with my dials →</Link></section>
      <SampleNote />
    </div>
  );
}
