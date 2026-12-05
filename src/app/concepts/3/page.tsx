import type { Metadata } from "next";
import Link from "next/link";
import { EaseDial } from "@/components/concepts/Widgets";
import { SampleNote } from "@/components/concepts/shared";

export const metadata: Metadata = { title: "The Ease Dial — Somewhere Easy concept 3", description: "Tune heat, crowds, walking and budget until Rome feels easy. A planner you set, not a list you read.", robots: { index: false } };

export default function C3Home() {
  return (
    <div className="space-y-10 pt-6">
      <section className="max-w-3xl space-y-4">
        <p className="font-mono text-xs tracking-[0.25em] uppercase text-eaccent">Every guide, tuned to your hands</p>
        <h1 className="text-5xl leading-[1.02] font-black tracking-tight sm:text-6xl">How easy is this trip — <span className="text-eaccent">for you?</span></h1>
        <p className="max-w-2xl text-lg leading-relaxed opacity-80">“Easy” means something different with a toddler, a bad knee, or a love of 30° afternoons. Set four dials once. Every city, month and budget on this site answers to them.</p>
      </section>
      <section aria-labelledby="dial"><h2 id="dial" className="sr-only">Tune your Rome ease dial</h2><EaseDial /></section>
      <section className="grid gap-4 md:grid-cols-3">
        {[["Tuned, not averaged", "Scores that move", "No more “4.3 stars” for a trip that isn’t yours. Your dials re-score months, neighborhoods and whole cities — live, above."], ["Italy, at your settings", "See the country tuned", "Rome, Florence, Venice and the Amalfi Coast, re-ranked by the dials you just set — steps and all.", "/concepts/3/italy", "Tune Italy →"], ["Rome vs London, dialled", "Two cities, your hands", "At high heat-tolerance Rome wins. At low walking, London pulls ahead. Watch the duel move.", "/concepts/3/compare", "Run the duel →"]].map((a) => (
          <article key={a[0]} className="flex flex-col rounded-[2rem] bg-white p-6 shadow-sm">
            <h2 className="text-xl font-black">{a[0]}</h2><p className="mt-1 font-mono text-xs tracking-widest text-eaccent uppercase">{a[1]}</p>
            <p className="mt-2 flex-1 leading-relaxed opacity-80">{a[2]}</p>
            {a[3] && <Link href={a[3]} className="mt-4 font-bold text-eaccent underline underline-offset-4">{a[4]}</Link>}
          </article>
        ))}
      </section>
      <section className="rounded-[2rem] bg-emint p-6 text-white sm:p-8">
        <h2 className="text-3xl font-black">When the number feels right, talk to a human-grade planner.</h2>
        <p className="mt-2 max-w-prose leading-relaxed text-white/90">The chat starts from your dials — no re-explaining yourself. First conversation free; a free account keeps your settings for every guide after.</p>
        <Link href="/concepts/3/chat" className="mt-5 inline-block rounded-full bg-white px-6 py-3 font-black text-emint focus:outline-none focus-visible:ring-2">Chat with my dials set →</Link>
      </section>
      <SampleNote />
    </div>
  );
}
