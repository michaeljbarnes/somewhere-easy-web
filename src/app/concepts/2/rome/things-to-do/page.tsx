import type { Metadata } from "next";
import { C2RomeHead, C2ChatCTA } from "@/components/concepts/C2RomeShell";
import { romePlaces, SampleNote } from "@/components/concepts/shared";

export const metadata: Metadata = { title: "Things to do in Rome, placed in days — concept 2", description: "Every Rome sight placed where it belongs in your three days, with booking windows and time needed.", robots: { index: false } };

export default function C2Do() {
  return (
    <div className="space-y-8">
      <C2RomeHead title="Things to do, already placed" active="Things to do"><p className="mt-2 max-w-2xl text-lg opacity-80">Not a list to sort — a city already arranged into mornings, afternoons and evenings.</p></C2RomeHead>
      <section aria-labelledby="all"><h2 id="all" className="sr-only">All Rome places</h2>
        <ul className="grid gap-3 md:grid-cols-2">{romePlaces.map((p) => (
          <li key={p.id} className="rounded-[1.25rem] bg-white p-5 ring-1 ring-dink/10">
            <div className="flex flex-wrap justify-between gap-2"><h3 className="font-serif text-xl font-bold">{p.name}</h3><span className="rounded-full bg-dsoft px-3 py-1 font-mono text-[11px] font-bold tracking-wide text-daccent uppercase">{p.tier === "must-see" ? "Must-see" : p.tier === "worth-it" ? "Worth it" : "If it’s you"}</span></div>
            <p className="mt-1 leading-relaxed opacity-85">{p.description}</p>
            <p className="mt-2 font-mono text-xs opacity-60">Best in: {p.category === "museum" ? "a morning" : p.tags.includes("evening") ? "the evening" : "any daylight"} · {p.timeNeeded} · {p.neighborhood}{p.bookAhead ? ` · Book ${p.bookAhead}` : ""}</p>
          </li>))}</ul>
      </section>
      <C2ChatCTA /><SampleNote />
    </div>
  );
}
