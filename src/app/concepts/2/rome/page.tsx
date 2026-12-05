import type { Metadata } from "next";
import { C2RomeHead, C2ChatCTA } from "@/components/concepts/C2RomeShell";
import { DaysPlanner } from "@/components/concepts/Widgets";
import { rome, SampleNote } from "@/components/concepts/shared";

export const metadata: Metadata = { title: "Rome in 3 days — concept 2", description: "A walkable 3-day Rome itinerary: ancient Rome, the Vatican and the center, then gallery, fountains and Trastevere.", robots: { index: false } };

export default function C2Rome() {
  return (
    <div className="space-y-8">
      <C2RomeHead title="Rome in three days" active="Your 3 days">
        <p className="mt-2 max-w-2xl text-lg leading-relaxed opacity-80">{rome.summary} Here it is as you’ll actually live it — one neighborhood at a time, mornings for the big sights, evenings outside.</p>
      </C2RomeHead>
      <DaysPlanner />
      <section className="grid gap-4 md:grid-cols-3">
        {[["Sleep", "Monti for a first trip", "Village feel by the Colosseum, wine bars at night, walkable to almost everything. Prati if you want quieter and flatter."], ["Book before you fly", "Two tickets, that’s all", "Colosseum (1–3 weeks ahead) and the Vatican (2–4 weeks). Everything else can stay loose — Rome rewards wandering."], ["Pace", "One summit a day", "The planning mistake in Rome is not distance, it is trying to summit twice in a day. We build in one big sight before lunch; the afternoon is for streets and food."]].map(([k, h, b]) => (
          <article key={k} className="rounded-[1.5rem] bg-white p-5 ring-1 ring-dink/10"><p className="font-mono text-[11px] tracking-widest text-daccent uppercase">{k}</p><h2 className="mt-2 font-serif text-xl font-bold">{h}</h2><p className="mt-1 leading-relaxed opacity-80">{b}</p></article>
        ))}
      </section>
      <section className="rounded-[1.5rem] bg-white p-6 ring-1 ring-dink/10">
        <h2 className="font-serif text-2xl font-bold">If a day goes sideways</h2>
        <p className="mt-2 max-w-prose leading-relaxed opacity-85">Rain: swap Day 3’s fountains for the Borghese Gallery and the Pantheon — both shine wet. Heat: start at opening, long lunch, sights again after five. The planner knows these swaps; ask it to re-time the day you are in.</p>
      </section>
      <C2ChatCTA /><SampleNote />
    </div>
  );
}
