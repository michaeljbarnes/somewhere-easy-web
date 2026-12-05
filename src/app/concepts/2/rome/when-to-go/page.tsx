import type { Metadata } from "next";
import { C2RomeHead, C2ChatCTA } from "@/components/concepts/C2RomeShell";
import { rome, SampleNote, MONTH_NAMES } from "@/components/concepts/shared";

export const metadata: Metadata = { title: "When to go to Rome — concept 2", description: "Choose Rome dates by what your days feel like: temperature, crowds and prices month by month.", robots: { index: false } };

export default function C2When() {
  return (
    <div className="space-y-8">
      <C2RomeHead title="When do your days feel best?" active="When to go"><p className="mt-2 max-w-2xl text-lg opacity-80">Same three days, twelve different cities. Pick the version of Rome you want to walk in.</p></C2RomeHead>
      <section className="rounded-[1.5rem] bg-dnight p-6 text-white sm:p-7"><h2 className="font-serif text-3xl font-bold">October is Rome at walking temperature.</h2><p className="mt-2 max-w-prose text-white/85">22°C days, moderate streets, mid prices — and Day 2’s Vatican-to-Pantheon walk is a pleasure instead of an endurance event. April to May is the spring twin.</p></section>
      <section aria-labelledby="bymonth"><h2 id="bymonth" className="sr-only">Month by month</h2>
        <ol className="space-y-2">{rome.months!.map((m, i) => (
          <li key={i} className="flex flex-wrap items-center gap-x-4 gap-y-1 rounded-2xl bg-white px-5 py-3 ring-1 ring-dink/10">
            <span className="w-10 font-mono text-sm font-bold text-daccent">{MONTH_NAMES[i]}</span>
            <span className="font-serif text-lg font-bold">{m.rating >= 4 ? "We’d book it" : m.rating === 3 ? "Book with a plan" : "We’d wait"}</span>
            <span className="text-sm opacity-80">{m.highC}°C high · {m.rainDays} rain days · streets {["", "very quiet", "quiet", "moderate", "busy", "very busy"][m.crowds]} · prices {["", "lowest", "low", "mid", "high", "highest"][m.prices]}</span>
            {m.note && <span className="w-full text-sm font-medium sm:w-auto sm:flex-1 sm:text-right">{m.note}</span>}
          </li>))}</ol>
      </section>
      <C2ChatCTA /><SampleNote />
    </div>
  );
}
