import type { Metadata } from "next";
import Link from "next/link";
import { VerdictPicker } from "@/components/concepts/Widgets";
import { rome, london, romeRating, londonRating, SampleNote, midBudget } from "@/components/concepts/shared";

export const metadata: Metadata = { title: "The Verdict — Somewhere Easy concept 1", description: "Home as a decision: pick who you are and get a plain verdict on where to go.", robots: { index: false } };

export default function C1Home() {
  return (
    <div className="space-y-10 pt-7">
      <section className="max-w-3xl space-y-4">
        <p className="font-mono text-xs tracking-[0.25em] uppercase text-vaccent">Travel guides that decide with you</p>
        <h1 className="font-serif text-5xl leading-[1.02] font-bold sm:text-6xl">Where should you go? Here’s the answer.</h1>
        <p className="max-w-2xl text-lg leading-relaxed opacity-80">No lists of 47 things. You tell us who is traveling, we give you a verdict — where, when, how long, what it costs — and we handle the booking list that comes with it.</p>
      </section>

      <VerdictPicker />

      <section aria-labelledby="c1-shortlist" className="space-y-4">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h2 id="c1-shortlist" className="font-serif text-3xl font-bold">The shortlist, judged</h2>
          <Link href="/concepts/1/italy" className="font-semibold text-vaccent underline underline-offset-4">Judge Italy →</Link>
        </div>
        <div className="grid gap-4 md:grid-cols-2">
          {[rome, london].map((d) => {
            const r = d.slug === "rome" ? romeRating : londonRating; const mid = midBudget(d);
            return (
              <article key={d.slug} className="flex flex-col rounded-[1.75rem] bg-white p-6 ring-1 ring-vink/10">
                <p className="font-mono text-[11px] tracking-[0.2em] uppercase text-vaccent">{d.slug === "rome" ? "Our call: October" : "Our call: May"}</p>
                <h3 className="mt-2 font-serif text-3xl font-bold">{d.name} <span className="text-lg font-normal opacity-60">{r.overall?.toFixed(1)} / 5 overall</span></h3>
                <p className="mt-2 flex-1 leading-relaxed opacity-80">{d.summary}</p>
                <dl className="mt-4 grid grid-cols-3 gap-2 border-t border-vink/10 pt-4 text-center text-sm">
                  <div><dt className="text-[11px] tracking-widest uppercase opacity-60">We book</dt><dd className="font-serif text-xl font-bold">{d.slug === "rome" ? "2 tickets" : "Show + ETA"}</dd></div>
                  <div><dt className="text-[11px] tracking-widest uppercase opacity-60">Days</dt><dd className="font-serif text-xl font-bold">{d.daysNeeded}</dd></div>
                  <div><dt className="text-[11px] tracking-widest uppercase opacity-60">Mid / day</dt><dd className="font-serif text-xl font-bold">{d.currency === "EUR" ? "€" : "£"}{mid?.total}</dd></div>
                </dl>
                <Link href={d.slug === "rome" ? "/concepts/1/rome" : "/concepts/1/compare"} className="mt-5 rounded-full bg-vink px-5 py-2.5 text-center font-semibold text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-vaccent">Read the {d.name} verdict →</Link>
              </article>
            );
          })}
        </div>
      </section>

      <section className="rounded-[1.75rem] bg-vpine p-6 text-white sm:p-8">
        <h2 className="font-serif text-3xl font-bold">Still torn? That’s the planner’s job.</h2>
        <p className="mt-2 max-w-prose leading-relaxed text-white/85">Tell the planner who is coming and when. It judges Rome against your trip, not an average trip. First conversation free.</p>
        <Link href="/concepts/1/chat" className="mt-5 inline-block rounded-full bg-white px-6 py-3 font-bold text-vpine focus:outline-none focus-visible:ring-2 focus-visible:ring-white">Chat about Rome — free →</Link>
      </section>
      <SampleNote />
    </div>
  );
}
