import type { Metadata } from "next";
import Link from "next/link";
import { rome, london, midBudget, SampleNote } from "@/components/concepts/shared";

export const metadata: Metadata = { title: "Rome vs London: we decide for you — concept 3", description: "Rome or London handled for you: what we book, where we base you, and which city we would send you to.", robots: { index: false } };

const ROWS: [string, string, string][] = [
  ["Days we’d give it", rome.daysNeeded + " days", london.daysNeeded + " days"],
  ["Month we’d book", "October (22°C, calmer streets)", "May (18°C, long evenings)"],
  ["You’d sleep", "Monti — walk to most sights", "Bloomsbury or South Kensington — tap in, everywhere"],
  ["We book ahead for you", "Colosseum + Vatican timed entries, airport train", "West End show, UK ETA filed before you fly"],
  ["Getting around, sorted", "On foot + metro for Vatican/Termini; no car", "One contactless card for Tube and bus, fares capped daily"],
  ["Guide price per day", `About €${midBudget(rome)?.total} at mid level`, `About £${midBudget(london)?.total} at mid level`],
  ["Watch item we flag", "Cobbles and steps — routes chosen in advance", "Hotel prices in summer — dates chosen with you"],
];

export default function C3Compare() {
  return (
    <div className="space-y-8 pt-6">
      <nav aria-label="Breadcrumb" className="font-mono text-xs tracking-widest uppercase opacity-60"><Link href="/concepts/3" className="underline">Home</Link> / We decide</nav>
      <h1 className="text-5xl font-black tracking-tight">Rome or London? We’ll decide — here’s our working.</h1>
      <p className="max-w-3xl text-lg leading-relaxed opacity-80">You shouldn’t need a spreadsheet for this. Below is exactly what each trip asks of you, and what we take off your plate for each. At the end, we pick.</p>
      <div className="overflow-hidden rounded-[2rem] bg-white shadow-sm">
        <table className="w-full text-left text-sm sm:text-base">
          <caption className="sr-only">How a Rome trip and a London trip would be handled for you</caption>
          <thead><tr className="border-b-2 border-eink"><th scope="col" className="p-4">Handled item</th><th scope="col" className="p-4 font-black">Rome</th><th scope="col" className="p-4 font-black">London</th></tr></thead>
          <tbody>{ROWS.map(([label, r, l]) => (
            <tr key={label} className="border-b border-eink/10 last:border-0"><th scope="row" className="p-4 font-bold">{label}</th><td className="p-4 leading-relaxed">{r}</td><td className="p-4 leading-relaxed">{l}</td></tr>
          ))}</tbody>
        </table>
      </div>
      <section className="grid gap-4 md:grid-cols-2">
        <div className="rounded-[2rem] bg-eaccent p-6 text-white"><h2 className="text-2xl font-black">We’d send you to Rome if…</h2><p className="mt-2 leading-relaxed text-white/90">Food and evenings outdoors are the point, your dates can land in spring or autumn, and you’re happy walking between sights. We’ll handle the timed tickets and pick routes around the cobbles.</p><Link href="/concepts/3/rome" className="mt-4 inline-block font-bold underline underline-offset-4">See my Rome plan →</Link></div>
        <div className="rounded-[2rem] bg-eink p-6 text-white"><h2 className="text-2xl font-black">We’d send you to London if…</h2><p className="mt-2 leading-relaxed text-white/85">It’s a first trip abroad, kids are coming, or you want the logistics to simply disappear: same language, tap-and-go transit, free museums. We’ll file the ETA reminder and book the show. Live guide: <a href="/guides/europe/united-kingdom/london" className="underline underline-offset-4">London today</a>.</p></div>
      </section>
      <section className="rounded-[2rem] bg-white p-6 text-center shadow-sm"><h2 className="text-2xl font-black">Your settings are saved. The chat will use them to pick.</h2><Link href="/concepts/3/chat" className="mt-4 inline-block rounded-full bg-eaccent px-6 py-3 font-black text-white focus:outline-none focus-visible:ring-2">Ask the planner to decide →</Link></section>
      <SampleNote />
    </div>
  );
}
