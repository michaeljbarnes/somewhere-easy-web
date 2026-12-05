import type { Metadata } from "next";
import Link from "next/link";
import { HandledPlan } from "@/components/concepts/Widgets";
import { SampleNote } from "@/components/concepts/shared";

export const metadata: Metadata = { title: "Set Once, Handled — Somewhere Easy concept 3", description: "Tell us how you travel once — weather, crowds, walking, spending — and we handle dates, base, pace and bookings for Rome and beyond.", robots: { index: false } };

export default function C3Home() {
  return (
    <div className="space-y-10 pt-6">
      <section className="max-w-3xl space-y-4">
        <p className="font-mono text-xs tracking-[0.25em] uppercase text-eaccent">You say how you travel. We do the planning.</p>
        <h1 className="text-5xl leading-[1.02] font-black tracking-tight sm:text-6xl">Set it once. <span className="text-eaccent">We handle the trip.</span></h1>
        <p className="max-w-2xl text-lg leading-relaxed opacity-80">Planning a trip is a hundred small decisions: when, where to sleep, what to book, how much walking, what it should cost. Tell us four things about how you travel — below — and we make those decisions for Rome, and keep making them for every place after.</p>
      </section>
      <section aria-labelledby="set-once"><h2 id="set-once" className="sr-only">Set how you travel and see your handled Rome plan</h2><HandledPlan /></section>
      <section className="grid gap-4 md:grid-cols-3">
        {[["Four settings, not forty tabs", "Set once", "Weather, crowds, walking, spending. That is the whole form. No accounts, no questionnaires — and you can change them any time and watch the plan rewrite itself."], ["Italy, planned to your settings", "See it handled", "Rome, Florence, Venice and the Amalfi Coast — sequenced, based and booked-around for the way you travel.", "/concepts/3/italy", "Handle Italy for me →"], ["Rome or London? We’ll choose.", "One decision, made", "Tell us the trip and we pick the city, the month and the base — and show our working. No comparison tables to decode.", "/concepts/3/compare", "Decide for me →"]].map((a) => (
          <article key={a[0]} className="flex flex-col rounded-[2rem] bg-white p-6 shadow-sm">
            <h2 className="text-xl font-black">{a[0]}</h2><p className="mt-1 font-mono text-xs tracking-widest text-eaccent uppercase">{a[1]}</p>
            <p className="mt-2 flex-1 leading-relaxed opacity-80">{a[2]}</p>
            {a[3] && <Link href={a[3]} className="mt-4 font-bold text-eaccent underline underline-offset-4">{a[4]}</Link>}
          </article>
        ))}
      </section>
      <section className="rounded-[2rem] bg-emint p-6 text-white sm:p-8">
        <h2 className="text-3xl font-black">Then talk to the planner that already knows you.</h2>
        <p className="mt-2 max-w-prose leading-relaxed text-white/90">The chat starts from these settings — no re-explaining yourself, no blank page. First conversation free; a free account keeps your settings for every trip after.</p>
        <Link href="/concepts/3/chat" className="mt-5 inline-block rounded-full bg-white px-6 py-3 font-black text-emint focus:outline-none focus-visible:ring-2">Chat — my settings are set →</Link>
      </section>
      <SampleNote />
    </div>
  );
}
