import type { Metadata } from "next";
import Link from "next/link";
import { C1RomeHead, C1ChatCTA } from "@/components/concepts/C1RomeShell";
import { rome, SampleNote } from "@/components/concepts/shared";
import { TRAVELER_TYPE_LABELS } from "@/lib/types";

export const metadata: Metadata = { title: "Rome travel guide: the verdict — concept 1", description: "Rome in one verdict: go in October for 3 to 4 days, base in Monti, and let us handle the two tickets that sell out. Costs and who it suits.", robots: { index: false } };

export default function C1Rome() {
  return (
    <div className="space-y-8">
      <C1RomeHead title="Rome"><p className="mt-2 text-lg leading-relaxed opacity-80">{rome.summary}</p></C1RomeHead>

      <section aria-labelledby="verdict" className="rounded-[1.75rem] border-l-8 border-vaccent bg-white p-6 ring-1 ring-vink/10 sm:p-8">
        <p className="font-mono text-[11px] tracking-[0.25em] uppercase text-vaccent">The verdict</p>
        <h2 id="verdict" className="mt-2 font-serif text-3xl leading-snug font-bold">Go. In October, for 3 to 4 days, based in Monti — and book two tickets this week.</h2>
        <p className="mt-3 max-w-prose leading-relaxed opacity-85">That sentence is the guide. Everything below is the evidence, in the order you’ll decide it: when, where to sleep, what to book, what it costs. Book those two tickets for October and most of the planning is done — the rest of this page is just the evidence.</p>
      </section>

      <section className="grid gap-4 md:grid-cols-2">
        <div className="rounded-[1.5rem] bg-white p-6 ring-1 ring-vink/10">
          <h2 className="font-serif text-2xl font-bold">Why it earns the yes</h2>
          <ul className="mt-3 space-y-2">{rome.whyGo.map((w) => <li key={w} className="flex gap-2 leading-relaxed"><span aria-hidden className="font-bold text-vpine">✓</span>{w}</li>)}</ul>
          <h3 className="mt-5 font-serif text-xl font-bold">Good for</h3>
          <p className="mt-1 leading-relaxed opacity-85">{rome.goodFor.map((k) => TRAVELER_TYPE_LABELS[k]).join(" · ")}</p>
        </div>
        <div className="rounded-[1.5rem] bg-vsoft p-6">
          <h2 className="font-serif text-2xl font-bold">The honest catch</h2>
          <p className="mt-3 leading-relaxed">{rome.notForNote}</p>
          <p className="mt-3 leading-relaxed opacity-85">July and August mean 31°C, the busiest streets and the highest prices; October is warm, calmer and mid-priced. When is most of the decision — so we make it for you below.</p>
          <Link href="/concepts/1/rome/when-to-go" className="mt-4 inline-block font-semibold text-vaccent underline underline-offset-4">See every month judged →</Link>
        </div>
      </section>

      <section aria-labelledby="handled" className="rounded-[1.5rem] bg-white p-6 ring-1 ring-vink/10 sm:p-7">
        <h2 id="handled" className="font-serif text-2xl font-bold">The parts people usually wrestle with — handled here</h2>
        <ul className="mt-4 divide-y divide-vink/10">
          {[["Getting there", "Train from Fiumicino to Termini in about 32 minutes — we’d book the Leonardo Express and skip the taxi queue."], ["Around the city", "Walk the center; metro for the Vatican and Termini. No car, no parking fines to decode."], ["Tickets", "Colosseum, Vatican and Borghese need booking 1–4 weeks ahead. That list is on us — it’s in the planner."], ["Language", "English is common anywhere visitors go; a few Italian phrases are in the Food tab."], ["Staying safe", "Generally safe; watch bags in crowded sights and on bus 64. The Safety tab has the short version."], ["Step-free needs", "Cobbles and older buildings mean routes need choosing. Tell us and we’ll plan step-free where it exists."]].map(([k, note]) => (
            <li key={k} className="flex flex-wrap items-baseline gap-x-4 gap-y-1 py-3">
              <span className="w-36 shrink-0 font-bold">{k}</span>
              <span aria-hidden className="font-bold text-vpine">✓ Handled</span>
              <span className="min-w-0 flex-1 leading-relaxed opacity-85">{note}</span>
            </li>
          ))}
        </ul>
      </section>

      <section className="grid gap-4 sm:grid-cols-3">
        {[["When", "October first, April–May second", "/concepts/1/rome/when-to-go"], ["What to book", "Colosseum + Vatican, 2–4 weeks ahead", "/concepts/1/rome/things-to-do"], ["What it costs", "Mid trip ≈ €220 a day, all in", "/concepts/1/rome/costs"]].map(([h, b, href]) => (
          <Link key={h} href={href} className="rounded-[1.5rem] bg-vink p-5 text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-vaccent"><h2 className="font-serif text-xl font-bold">{h}</h2><p className="mt-1 text-sm leading-relaxed text-white/80">{b}</p><span className="mt-3 inline-block font-semibold underline underline-offset-4">Decide →</span></Link>
        ))}
      </section>
      <C1ChatCTA /><SampleNote />
    </div>
  );
}
