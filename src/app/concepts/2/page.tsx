import type { Metadata } from "next";
import Link from "next/link";
import { DaysPlanner } from "@/components/concepts/Widgets";
import { SampleNote } from "@/components/concepts/shared";

export const metadata: Metadata = { title: "Three Days — Somewhere Easy concept 2", description: "Home as a trip already taking shape: pick a city and see your first three days, hour by hour.", robots: { index: false } };

export default function C2Home() {
  return (
    <div className="space-y-10 pt-7">
      <section className="max-w-3xl space-y-4">
        <p className="font-mono text-xs tracking-[0.25em] uppercase text-daccent">Don’t research a destination. Start the trip.</p>
        <h1 className="font-serif text-5xl leading-[1.02] font-bold sm:text-6xl">Your next trip, already in days.</h1>
        <p className="max-w-2xl text-lg leading-relaxed opacity-80">Most guides give you 200 things you could do. We give you Day 1, Day 2 and Day 3 — in order, at walking pace, with the bookings flagged. Change anything. The days hold together.</p>
      </section>

      <section aria-labelledby="c2-rome-days" className="space-y-3">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h2 id="c2-rome-days" className="font-serif text-3xl font-bold">Rome, in three days</h2>
          <Link href="/concepts/2/rome" className="font-mono text-sm font-semibold text-daccent underline underline-offset-4">Open the full Rome days →</Link>
        </div>
        <DaysPlanner />
      </section>

      <section className="grid gap-4 md:grid-cols-3">
        {[["01 · Land", "Rome or London?", "Two cities, compared as trips — first morning to last evening, not feature lists.", "/concepts/2/compare", "Compare the days →"], ["02 · Walk the route", "Italy in a week", "Rome → Florence → Venice on one train line. See where each day sleeps.", "/concepts/2/italy", "See the Italy route →"], ["03 · Make it yours", "Talk it into shape", "“Slower mornings. Kids in tow.” The planner re-times your days. First chat free.", "/concepts/2/chat", "Re-time my days →"]].map(([k, h, b, href, cta]) => (
          <article key={k} className="flex flex-col rounded-[1.5rem] bg-white p-6 ring-1 ring-dink/10">
            <p className="font-mono text-xs tracking-widest text-daccent uppercase">{k}</p><h2 className="mt-2 font-serif text-2xl font-bold">{h}</h2>
            <p className="mt-2 flex-1 leading-relaxed opacity-80">{b}</p>
            <Link href={href} className="mt-4 font-semibold text-daccent underline underline-offset-4">{cta}</Link>
          </article>
        ))}
      </section>

      <section className="rounded-[1.75rem] bg-daccent p-6 text-white sm:p-8">
        <h2 className="font-serif text-3xl font-bold">London is four to five days. Rome is three to four.</h2>
        <p className="mt-2 max-w-prose leading-relaxed text-white/90">That is the kind of answer this site leads with: how long, in what order, what to book before you fly. The details are inside each day — not in a tab you have to hunt for.</p>
        <Link href="/concepts/2/compare" className="mt-5 inline-block rounded-full bg-white px-6 py-3 font-bold text-daccent focus:outline-none focus-visible:ring-2">See Rome and London as trips →</Link>
      </section>
      <SampleNote />
    </div>
  );
}
