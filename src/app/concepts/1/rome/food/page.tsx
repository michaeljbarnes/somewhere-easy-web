import type { Metadata } from "next";
import { SupRomeHead, SupChat } from "@/components/concepts/SupShell";
import { PHOTOS, rome, SampleLine } from "@/components/concepts/shared";

export const metadata: Metadata = { title: "Eating in Rome — a friendly guide to Roman food", description: "What to eat in Rome: cacio e pepe, carbonara, supplì and pizza al taglio, plus when Romans eat.", robots: { index: false } };

export default function Food() {
  return (
    <div>
      <SupRomeHead active="Food & drink" kicker="Rome · Food & drink" title="Eating well in Rome" standfirst="Good news: it is hard to eat badly here. Here is how to eat brilliantly." />
      <figure className="mt-6"><img src={PHOTOS.pasta.src} alt={PHOTOS.pasta.alt} className="aspect-[16/8] w-full object-cover" /><figcaption className="mt-2 text-xs text-sup-muted">Lunch, the main event. Photo: Unsplash · sample imagery</figcaption></figure>
      <section aria-labelledby="dishes" className="mt-8">
        <h2 id="dishes" className="font-serif text-3xl font-black">Order these first</h2>
        <ul className="mt-5 grid gap-px border border-sup-ink/20 bg-sup-ink/20 sm:grid-cols-2">
          {rome.food!.dishes.map((d) => <li key={d.name} className="bg-sup-paper px-5 py-4"><h3 className="font-serif text-xl font-bold">{d.name}</h3><p className="mt-1 leading-relaxed text-sup-muted">{d.note}</p></li>)}
        </ul>
      </section>
      <section className="prose-guide mt-8 max-w-3xl font-serif text-lg">
        <h2 className="font-serif text-3xl font-black text-sup-ink">Good to know at the table</h2>
        <p>{rome.food!.tips}</p>
        <p>Our favourite plan: a market lunch in Testaccio, pizza al taglio standing up somewhere between sights, and one long trattoria dinner in Trastevere where nobody rushes you. That is Roman eating in a day.</p>
      </section>
      <SupChat />
      <div className="mt-6"><SampleLine /></div>
    </div>
  );
}
