import type { Metadata } from "next";
import Link from "next/link";
import { rome, london, romeRating, londonRating, midBudget, SampleNote } from "@/components/concepts/shared";

export const metadata: Metadata = { title: "Rome vs London — concept 1", description: "Rome or London? Rome for food, weather and a first classic trip in October; London for the easiest first trip abroad and families.", robots: { index: false } };

const ROWS: [string, (d: typeof rome) => string][] = [
  ["Travelers rate it", (d) => `${(d.slug === "rome" ? romeRating : londonRating).overall?.toFixed(1)}/5`],
  ["You book ahead", (d) => (d.slug === "rome" ? "Colosseum + Vatican tickets" : "Theatre tickets + UK ETA")],
  ["We handle", (d) => (d.slug === "rome" ? "Dates, base, ticket timing" : "ETA reminder, show bookings, transit")],
  ["Days needed", (d) => d.daysNeeded ?? ""],
  ["Best months", (d) => (d.slug === "rome" ? "Apr–May, Oct" : "May–Jun, Sep")],
  ["Mid budget / day", (d) => `${d.currency === "EUR" ? "€" : "£"}${midBudget(d)?.total}`],
  ["Watch out for", (d) => d.notForNote ?? ""],
];

export default function C1Compare() {
  return (
    <div className="space-y-8 pt-7">
      <nav aria-label="Breadcrumb" className="font-mono text-xs tracking-widest uppercase opacity-60"><Link href="/concepts/1" className="underline">Home</Link> / Compare</nav>
      <h1 className="font-serif text-5xl font-bold">Rome vs London, judged.</h1>
      <section className="rounded-[1.75rem] border-l-8 border-vaccent bg-white p-6 ring-1 ring-vink/10 sm:p-8">
        <h2 className="font-serif text-3xl font-bold">The verdict depends on one question: is this your first trip abroad?</h2>
        <p className="mt-2 max-w-prose leading-relaxed opacity-85"><strong>First trip:</strong> London — same language, tap-and-go transit, free museums. <strong>Second trip, or food is the point:</strong> Rome in October. Either way, the planning list is short — and it’s ours, not yours.</p>
      </section>
      <div className="overflow-hidden rounded-[1.5rem] bg-white ring-1 ring-vink/10">
        <table className="w-full text-left text-sm sm:text-base">
          <caption className="sr-only">Rome compared with London</caption>
          <thead><tr className="border-b-2 border-vink"><th scope="col" className="p-4">Decide on</th><th scope="col" className="p-4 font-serif text-xl">Rome</th><th scope="col" className="p-4 font-serif text-xl">London</th></tr></thead>
          <tbody>{ROWS.map(([label, get]) => (
            <tr key={label} className="border-b border-vink/10 last:border-0"><th scope="row" className="p-4 font-bold whitespace-nowrap">{label}</th><td className="p-4 leading-relaxed">{get(rome)}</td><td className="p-4 leading-relaxed">{get(london)}</td></tr>
          ))}
          <tr><th scope="row" className="p-4 font-bold">Getting there</th><td className="p-4">Train from Fiumicino to Termini in about 32 minutes; we’d pre-book it.</td><td className="p-4">Elizabeth line to central London in about 35 minutes; just tap a card.</td></tr>
          </tbody>
        </table>
      </div>
      <section className="grid gap-4 md:grid-cols-2">
        <div className="rounded-[1.5rem] bg-vpine p-6 text-white"><h2 className="font-serif text-2xl font-bold">Pick Rome if…</h2><p className="mt-2 leading-relaxed text-white/85">Food and evenings outside matter, you can travel in spring or autumn, and ancient history beats theatre for you.</p><Link href="/concepts/1/rome" className="mt-4 inline-block font-semibold underline underline-offset-4">The Rome verdict →</Link></div>
        <div className="rounded-[1.5rem] bg-white p-6 ring-1 ring-vink/10"><h2 className="font-serif text-2xl font-bold">Pick London if…</h2><p className="mt-2 leading-relaxed opacity-85">It is a first trip abroad, you are traveling with young kids, or you want the planning to disappear entirely. Live guide: <a href="/guides/europe/united-kingdom/london" className="font-semibold text-vaccent underline underline-offset-4">London on the current site</a>.</p></div>
      </section>
      <section className="rounded-[1.5rem] bg-vink p-6 text-white"><h2 className="font-serif text-2xl font-bold">Still 50/50?</h2><p className="mt-1 text-white/80">Give the planner your dates and who is coming. It will pick — and say why.</p><Link href="/concepts/1/chat" className="mt-4 inline-block rounded-full bg-white px-5 py-2.5 font-bold text-vink">Ask the planner, free →</Link></section>
      <SampleNote />
    </div>
  );
}
