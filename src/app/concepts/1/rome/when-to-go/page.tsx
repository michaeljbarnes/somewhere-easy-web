import type { Metadata } from "next";
import { SupRomeHead, SupGlance, SupChat } from "@/components/concepts/SupShell";
import { rome, MONTH_LONG, CROWD_WORD, PRICE_WORD, SampleLine } from "@/components/concepts/shared";

export const metadata: Metadata = { title: "When to go to Rome — month by month", description: "The best time to visit Rome, season by season: weather, crowds and prices for every month.", robots: { index: false } };

export default function When() {
  return (
    <div>
      <SupRomeHead active="When to go" kicker="Rome · When to go" title="When is Rome at its best?" standfirst="Short answer: October. Then April and May. Here is the long answer, month by month." />
      <div className="mt-6"><SupGlance /></div>
      <article className="prose-guide mt-8 max-w-3xl font-serif text-lg">
        <p>Rome changes character with the calendar more than most cities. In October the heat has let go, the light is kind, and the streets belong a little more to Romans. In August, much of the city is on holiday and the sights are at their busiest and hottest — the same Colosseum, a very different day.</p>
        <h2 className="mt-8 font-serif text-3xl font-black text-sup-ink">Season by season</h2>
        <h3 className="mt-6 font-serif text-2xl font-bold text-sup-ink">Spring (March to May)</h3>
        <p>Artichokes on every menu, long evenings arriving, and Easter week — glorious and very busy. May is the connoisseur’s month: warm, blooming, before the summer rush.</p>
        <h3 className="mt-6 font-serif text-2xl font-bold text-sup-ink">Summer (June to August)</h3>
        <p>Hot, bright and crowded, with prices to match. If summer is your window, take it — go to sights at opening, lunch long, and live outdoors after dark like everyone else.</p>
        <h3 className="mt-6 font-serif text-2xl font-bold text-sup-ink">Autumn (September to November)</h3>
        <p>September is summer softened; October is the sweet spot of the whole year. November turns quiet and a little melancholy, in the nicest way, and prices drop.</p>
        <h3 className="mt-6 font-serif text-2xl font-bold text-sup-ink">Winter (December to February)</h3>
        <p>Short, crisp days, Christmas lights in Piazza Navona, and museums you can breathe in. Pack a coat and enjoy having Rome mostly to yourself.</p>
      </article>
      <section aria-labelledby="months" className="mt-10">
        <h2 id="months" className="font-serif text-3xl font-black">Every month, plainly</h2>
        <ul className="mt-5 grid gap-px border border-sup-ink/20 bg-sup-ink/20 sm:grid-cols-2 lg:grid-cols-3">
          {rome.months!.map((m, i) => (
            <li key={i} className={`px-5 py-4 ${i === 9 ? "bg-sup-ink text-white" : "bg-sup-paper"}`}>
              <div className="flex items-baseline justify-between"><h3 className="font-serif text-xl font-bold">{MONTH_LONG[i]}</h3><span className={`text-sm font-bold ${i === 9 ? "text-white" : "text-sup-red"}`}>{i === 9 ? "Our pick" : m.rating >= 4 ? "Lovely" : m.rating === 3 ? "Good with a coat or a plan" : "For the heat-proof"}</span></div>
              <p className={`mt-1 text-sm leading-relaxed ${i === 9 ? "text-white/85" : "text-sup-muted"}`}>{m.highC}° by day, {m.lowC}° at night · {m.rainDays} rainy days · streets {CROWD_WORD[m.crowds]} · {PRICE_WORD[m.prices]}{m.note ? `. ${m.note}` : ""}</p>
            </li>
          ))}
        </ul>
      </section>
      <SupChat />
      <div className="mt-6"><SampleLine /></div>
    </div>
  );
}
