import type { Metadata } from "next";
import Link from "next/link";
import { PHOTOS, PhotoImg, rome, london, midTotal, SampleLine } from "@/components/concepts/shared";
import { ChatInvite } from "@/components/concepts/ChatInvite";

export const metadata: Metadata = { title: "Rome or London? A friendly head-to-head", description: "Rome vs London for a first trip: weather, food, what to see, costs and which we’d choose for whom.", robots: { index: false } };

const CHAPTERS: [string, string, string][] = [
  ["First impressions", "You step out and the past is simply there — ruins at the end of ordinary streets, laundry above, somebody’s nonna watching it all. Rome feels lived-in and golden.", "Grand, orderly and instantly familiar. The landmarks arrive one after another — river, abbey, palace — and the city feels made for first trips."],
  ["The weather, honestly", "Proper seasons: crisp winters, lovely springs, and summers that mean business (31°C in July). October is our favourite month of the year here.", "Mild and changeable in every month. May and June bring long, light evenings; pack a layer and an open mind in any season."],
  ["Eating", "The best everyday eating of any city we know. A €4 slice and a €35 trattoria dinner can both be the meal you remember.", "Pub lunches, brilliant curries, afternoon tea — and some of the best Indian food outside India. Eating out costs more than Rome."],
  ["What fills your days", "Ancient sights in the morning, piazzas in the evening, one gallery you will never forget. Three to four days is a sweet spot.", "Free museums of world class, theatre at night, royal London along the river. Four to five days barely scratches it."],
  ["What it costs", `Around €${midTotal(rome)} a day at a comfortable mid-range level, eating very well indeed. Beds are the expensive line.`, `Around £${midTotal(london)} a day mid-range. Museums are free; hotels are where London asks its price.`],
];

export default function Compare() {
  return (
    <div>
      <header className="pt-8">
        <p className="text-xs font-bold tracking-[0.25em] uppercase text-sup-red">Head to head · Two capitals</p>
        <h1 className="mt-3 max-w-4xl font-serif text-5xl leading-[1.02] font-black sm:text-6xl">Rome or London?</h1>
        <p className="mt-4 max-w-2xl font-serif text-xl leading-relaxed text-sup-muted italic">A note before we start: we love them both, we send people to both, and there is no wrong answer — only the answer that fits your trip.</p>
      </header>
      <div className="mt-7 grid gap-6 sm:grid-cols-2">
        <figure><PhotoImg photo={PHOTOS.romeHero} ratio="aspect-[16/10]" /><figcaption className="mt-1 font-serif text-lg font-bold">Rome — for food, light and antiquity</figcaption></figure>
        <figure><PhotoImg photo={PHOTOS.london} ratio="aspect-[16/10]" /><figcaption className="mt-1 font-serif text-lg font-bold">London — for museums, theatre and ease of arrival</figcaption></figure>
      </div>

      <section aria-labelledby="chapters" className="mt-6">
        <h2 id="chapters" className="sr-only">Rome and London, chapter by chapter</h2>
        {CHAPTERS.map(([t, r, l], i) => (
          <article key={t} className="grid gap-4 border-t border-sup-ink/20 py-7 md:grid-cols-[12rem_1fr_1fr]">
            <h3 className="font-serif text-2xl font-bold"><span className="mr-2 text-sup-red">{String(i + 1).padStart(2, "0")}</span>{t}</h3>
            <p className="leading-relaxed"><strong className="font-serif">Rome.</strong> {r}</p>
            <p className="leading-relaxed"><strong className="font-serif">London.</strong> {l}</p>
          </article>
        ))}
      </section>

      <section aria-labelledby="faqs" className="border-t border-sup-ink/20 py-8">
        <h2 id="faqs" className="font-serif text-3xl font-black">Questions everyone asks</h2>
        <div className="mt-5 grid gap-6 md:grid-cols-3">
          <div><h3 className="font-bold">Which for a first trip abroad?</h3><p className="mt-1 leading-relaxed text-sup-muted">London, gently: same language, tap-and-go trains, free museums. Rome next — you will be ready for it, and it will be ready for you.</p></div>
          <div><h3 className="font-bold">Which with young children?</h3><p className="mt-1 leading-relaxed text-sup-muted">London’s free museums and parks win the week; Rome wins the food. In Rome, come in spring or autumn and keep afternoons slow.</p></div>
          <div><h3 className="font-bold">Can we do both?</h3><p className="mt-1 leading-relaxed text-sup-muted">Happily — fly into one and home from the other, with a short flight between. Give them at least three days each.</p></div>
        </div>
      </section>

      <section className="border-y-2 border-sup-ink py-8 text-center">
        <h2 className="font-serif text-3xl font-black">Our take, if you make us choose</h2>
        <p className="mx-auto mt-3 max-w-2xl font-serif text-xl leading-relaxed italic">First big trip? London. Hungry, curious, and free in October? Rome — and we will happily book the tickets that make it sing.</p>
        <div className="mt-5 flex flex-wrap justify-center gap-3">
          <Link href="/concepts/1/rome" className="bg-sup-ink px-6 py-3 font-bold text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-sup-red">Read the Rome guide</Link>
          <a href="/guides/europe/united-kingdom/london" className="border border-sup-ink px-6 py-3 font-bold focus:outline-none focus-visible:ring-2 focus-visible:ring-sup-red">London on today’s site</a>
        </div>
      </section>
      <div className="py-6"><ChatInvite concept={1} base="/concepts/1" /></div>
      <SampleLine />
    </div>
  );
}
