import type { Metadata } from "next";
import { C3RomeHead, C3ChatCTA } from "@/components/concepts/C3RomeShell";
import { romePlaces, SampleNote } from "@/components/concepts/shared";

export const metadata: Metadata = { title: "Things to do in Rome, pre-sorted for you — concept 3", description: "Rome sights with step-free, rainy-day, kid-friendly and booking facts, so your plan only includes what fits how you travel.", robots: { index: false } };

export default function C3Do() {
  return (
    <div className="space-y-8">
      <C3RomeHead title="Things to do, pre-sorted" active="Things to do"><p className="mt-2 max-w-2xl text-lg opacity-80">We sort these into your days for you. The practical facts are on each card — step-free, good in rain, and what we need to book ahead.</p></C3RomeHead>
      <section aria-labelledby="places"><h2 id="places" className="sr-only">Rome places</h2>
        <ul className="grid gap-3 md:grid-cols-2">{romePlaces.map((p) => (
          <li key={p.id} className="rounded-[1.5rem] bg-white p-5 shadow-sm">
            <h3 className="text-xl font-black">{p.name}</h3><p className="mt-1 leading-relaxed opacity-80">{p.why}</p>
            <ul className="mt-3 flex flex-wrap gap-1.5" aria-label="Practical facts">
              {p.stepFree && <li className="rounded-full bg-emint-soft px-3 py-1 text-xs font-bold text-emint">Step-free</li>}
              {!p.stepFree && <li className="rounded-full bg-epaper px-3 py-1 text-xs font-bold">Steps / cobbles</li>}
              {p.rainyDay && <li className="rounded-full bg-esoft px-3 py-1 text-xs font-bold text-eaccent">Rainy-day good</li>}
              {p.kidFriendly && <li className="rounded-full bg-esoft px-3 py-1 text-xs font-bold text-eaccent">Kids OK</li>}
              {p.priceLevel === 0 && <li className="rounded-full bg-emint-soft px-3 py-1 text-xs font-bold text-emint">Free</li>}
              {p.bookAhead && <li className="rounded-full bg-epaper px-3 py-1 text-xs font-bold">We book: {p.bookAhead}</li>}
            </ul>
            <p className="mt-2 font-mono text-xs opacity-60">{p.timeNeeded} · {p.neighborhood}</p>
          </li>))}</ul>
      </section>
      <C3ChatCTA /><SampleNote />
    </div>
  );
}
