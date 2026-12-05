import type { Metadata } from "next";
import { C1RomeHead, C1ChatCTA } from "@/components/concepts/C1RomeShell";
import { rome, SampleNote, MONTH_NAMES } from "@/components/concepts/shared";

export const metadata: Metadata = { title: "When to go to Rome — concept 1", description: "Every month in Rome judged: October and April–May win. July and August are hot, crowded and pricey.", robots: { index: false } };

export default function C1When() {
  return (
    <div className="space-y-8">
      <C1RomeHead title="When to go"><p className="mt-2 text-lg opacity-80">The single decision that changes Rome most.</p></C1RomeHead>
      <section className="rounded-[1.75rem] border-l-8 border-vaccent bg-white p-6 ring-1 ring-vink/10 sm:p-8">
        <h2 className="font-serif text-3xl font-bold">Verdict: October. Then April to May.</h2>
        <p className="mt-2 max-w-prose leading-relaxed opacity-85">Warm days around 22°C, calmer streets and mid prices. July and August are the same sights at 31°C with everyone else there too — we’d wait, and we say so under each month.</p>
      </section>
      <section aria-labelledby="months">
        <h2 id="months" className="sr-only">Rome month by month</h2>
        <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {rome.months!.map((m, i) => (
            <li key={i} className={`rounded-[1.25rem] p-5 ring-1 ${m.rating >= 4 ? "bg-vpine text-white ring-vpine" : "bg-white ring-vink/10"}`}>
              <div className="flex items-baseline justify-between"><h3 className="font-serif text-xl font-bold">{MONTH_NAMES[i]}</h3><span className="font-serif text-lg font-bold">{m.rating >= 4 ? "We’d book it" : m.rating === 3 ? "Book with a plan" : "We’d wait"}</span></div>
              <p className="mt-2 text-sm leading-relaxed opacity-85">{m.highC}° / {m.lowC}°C · {m.rainDays} rain days · streets {["", "very quiet", "quiet", "moderate", "busy", "very busy"][m.crowds]} · prices {["", "lowest", "low", "mid", "high", "highest"][m.prices]}</p>
              {m.note && <p className="mt-1 text-sm font-medium">{m.note}</p>}
            </li>
          ))}
        </ul>
      </section>
      <C1ChatCTA /><SampleNote />
    </div>
  );
}
