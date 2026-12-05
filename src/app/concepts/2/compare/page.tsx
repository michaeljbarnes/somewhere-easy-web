import type { Metadata } from "next";
import Link from "next/link";
import { PHOTOS, PhotoImg, midTotal, rome, london, SampleLine } from "@/components/concepts/shared";
import { Stamp } from "@/components/concepts/FldShell";
import { ChatInvite } from "@/components/concepts/ChatInvite";

export const metadata: Metadata = { title: "Rome or London? Friendly notes on both", description: "Rome vs London from friends who love both: food, weather, days out, costs and which suits your trip.", robots: { index: false } };

const CHAPTERS: [string, string, string][] = [
  ["The feeling", "Golden, ancient, deliciously lived-in. History at the end of every street and dinner as the evening’s main event.", "Grand and familiar, with a museum for every mood and a show for every night. It looks after first-timers beautifully."],
  ["Weather notes", "Real seasons. Glorious spring and autumn; summer is hot (31°C in July) and proud of it.", "Mild, moody, four-seasons-in-a-day. May and June evenings go on forever."],
  ["Eating out", "Our favourite everyday eating anywhere. Trattorias, markets, pizza by the slice.", "Pub lunches, afternoon tea, and curries worth crossing the city for."],
  ["Days out", `${rome.daysNeeded} days of ancient sights, galleries and piazzas. Book two things ahead; wander the rest.`, `${london.daysNeeded} days of free museums, river walks and theatre. Book the show; the rest unfolds.`],
  ["The bill, roughly", `About €${midTotal(rome)} a day in the middle range — beds cost, food rewards.`, `About £${midTotal(london)} a day in the middle range — museums are free, hotels are not.`],
];

export default function Compare() {
  return (
    <div>
      <header className="pt-7">
        <Stamp>A friendly argument · No. 02</Stamp>
        <h1 className="mt-4 max-w-3xl font-serif text-5xl leading-[1.05] font-black text-fld-green-deep sm:text-6xl">Rome or London?</h1>
        <p className="mt-4 max-w-2xl text-lg leading-relaxed text-fld-ink/85">Dear reader: we adore both, we argue about both, and the honest answer is “tell us about your trip.” Until then, here are our notes, side by side.</p>
      </header>
      <div className="mt-6 grid gap-5 sm:grid-cols-2">
        <figure className="rounded-3xl bg-white p-3 ring-1 ring-fld-green/25"><PhotoImg photo={PHOTOS.romeHero} ratio="aspect-[16/10]" /><figcaption className="px-2 py-2 font-serif text-lg font-bold text-fld-green-deep">Rome — come hungry, come in October</figcaption></figure>
        <figure className="rounded-3xl bg-white p-3 ring-1 ring-fld-green/25"><PhotoImg photo={PHOTOS.london} ratio="aspect-[16/10]" /><figcaption className="px-2 py-2 font-serif text-lg font-bold text-fld-green-deep">London — come curious, stay for a show</figcaption></figure>
      </div>
      <section aria-labelledby="chapters" className="mt-8">
        <h2 id="chapters" className="sr-only">Rome and London, topic by topic</h2>
        {CHAPTERS.map(([t, r, l]) => (
          <article key={t} className="grid gap-4 border-t-2 border-dashed border-fld-green/35 py-6 md:grid-cols-[11rem_1fr_1fr]">
            <h3 className="font-serif text-2xl font-bold text-fld-green-deep">{t}</h3>
            <p className="leading-relaxed"><strong>Rome:</strong> {r}</p>
            <p className="leading-relaxed"><strong>London:</strong> {l}</p>
          </article>
        ))}
      </section>
      <section aria-labelledby="ask" className="rounded-3xl bg-fld-green-deep p-6 text-white sm:p-7">
        <h2 id="ask" className="font-serif text-3xl font-bold">Questions from the notebook’s margins</h2>
        <div className="mt-4 grid gap-5 md:grid-cols-3 text-sm leading-relaxed">
          <div><h3 className="font-bold text-fld-sun">First trip abroad?</h3><p className="mt-1 text-white/90">London, gently — same language, tap-and-go everything. Rome makes a glorious second trip.</p></div>
          <div><h3 className="font-bold text-fld-sun">Kids in tow?</h3><p className="mt-1 text-white/90">London’s free museums are a gift. Rome with kids loves spring, gelato stops, and one big sight a day.</p></div>
          <div><h3 className="font-bold text-fld-sun">Both, somehow?</h3><p className="mt-1 text-white/90">Yes! In one door and out the other, three-plus days each. Ask us — sequencing trips is our favourite thing.</p></div>
        </div>
      </section>
      <p className="mt-6 max-w-2xl leading-relaxed">Ready when you are: <Link href="/concepts/2/rome" className="font-bold text-fld-green underline">the Rome notes</Link>, or <a href="/guides/europe/united-kingdom/london" className="font-bold text-fld-green underline">London on today’s site</a>.</p>
      <div className="mt-6"><ChatInvite concept={2} base="/concepts/2" /></div>
      <div className="mt-5"><SampleLine /></div>
    </div>
  );
}
