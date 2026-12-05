import type { Metadata } from "next";
import Link from "next/link";
import { getDestination } from "@/lib/content";
import { summarize } from "@/lib/ratings";
import { italy, SampleNote } from "@/components/concepts/shared";

export const metadata: Metadata = { title: "Italy: the verdict — concept 1", description: "Italy judged for a first trip: start in Rome, add Florence by train, save Amalfi for when you travel light.", robots: { index: false } };

export default function C1Italy() {
  const kids = (italy.topDestinations ?? []).map(getDestination).filter(Boolean);
  return (
    <div className="space-y-9 pt-7">
      <nav aria-label="Breadcrumb" className="font-mono text-xs tracking-widest uppercase opacity-60"><Link href="/concepts/1" className="underline">Home</Link> / Italy</nav>
      <section className="max-w-3xl space-y-3">
        <h1 className="font-serif text-5xl font-bold">Italy, judged.</h1>
        <p className="text-lg leading-relaxed opacity-80">{italy.summary}</p>
        <p className="rounded-2xl bg-vsoft p-4 font-serif text-xl">The verdict: <strong>start in Rome.</strong> Add Florence by fast train if you have a week. Save the Amalfi Coast for a trip when you can travel light and slow.</p>
      </section>
      <section aria-labelledby="c1-italy-places" className="space-y-4">
        <h2 id="c1-italy-places" className="font-serif text-3xl font-bold">In order, for a first trip</h2>
        <ol className="space-y-3">
          {kids.map((d, i) => { const r = summarize(d!); return (
            <li key={d!.slug} className="flex gap-4 rounded-[1.5rem] bg-white p-5 ring-1 ring-vink/10">
              <span className="font-serif text-4xl font-bold text-vaccent">{i + 1}</span>
              <div className="min-w-0 flex-1">
                <h3 className="font-serif text-2xl font-bold">{d!.name} {r.overall && <span className="text-base font-normal opacity-60">{r.overall.toFixed(1)}/5</span>}</h3>
                <p className="mt-1 leading-relaxed opacity-80">{d!.summary}</p>
                {d!.slug === "rome" ? <Link href="/concepts/1/rome" className="mt-2 inline-block font-semibold text-vaccent underline underline-offset-4">Read the Rome verdict →</Link> : <p className="mt-2 font-mono text-xs tracking-widest uppercase opacity-50">Full verdict coming soon</p>}
              </div>
            </li> ); })}
        </ol>
      </section>
      <section className="grid gap-4 md:grid-cols-2">
        <div className="rounded-[1.5rem] bg-white p-6 ring-1 ring-vink/10"><h2 className="font-serif text-2xl font-bold">Why this order</h2><ul className="mt-3 list-disc space-y-2 pl-5 leading-relaxed opacity-85">{italy.whyGo.map((w) => <li key={w}>{w}</li>)}</ul></div>
        <div className="rounded-[1.5rem] bg-vink p-6 text-white"><h2 className="font-serif text-2xl font-bold">Not for everyone</h2><p className="mt-3 leading-relaxed text-white/85">Steps, cobbles and hill towns mean Italy needs planning around limited mobility. Rome’s Prati and Florence’s flat center are the bases we’d choose, with routes picked in advance — the planner builds around that.</p><Link href="/concepts/1/chat" className="mt-4 inline-block rounded-full bg-white px-5 py-2.5 font-bold text-vink">Ask the planner →</Link></div>
      </section>
      <p className="text-sm opacity-70">US advisory for Italy: Level {italy.advisory?.level}. {italy.advisory?.summary} <a href={italy.advisory?.url} className="underline" target="_blank" rel="noreferrer">Official details</a> (as of {italy.advisory?.asOf}).</p>
      <SampleNote />
    </div>
  );
}
