import type { Metadata } from "next";
import Link from "next/link";
import { PhotoBand } from "@/components/concepts/PstShell";
import { PHOTOS, rome, london, midTotal, SampleLine } from "@/components/concepts/shared";
import { ChatInvite } from "@/components/concepts/ChatInvite";

export const metadata: Metadata = { title: "Rome or London, in pictures — a gentle head-to-head", description: "Rome vs London through photographs and short chapters: light, food, days out and costs.", robots: { index: false } };

const CHAPTERS: [string, string, string][] = [
  ["The light", "Golden and low, especially in October. Rome photographs itself; you just have to be there at five o’clock.", "Silver and changeable, with evenings in May and June that seem to last all night."],
  ["The table", "Trattoria dinners, market lunches, pizza standing up. The best everyday eating we know, at kind prices.", "Pubs, teas and curries — a world capital you can eat your way around. Pricier, joyfully varied."],
  ["The days", `Ancient mornings, piazza evenings. ${rome.daysNeeded} days, two tickets booked ahead, the rest wandering.`, `Free museums, river walks, a show at night. ${london.daysNeeded} days and you have only begun.`],
  ["The bill", `About €${midTotal(rome)} a day in the middle range. Beds are the splurge.`, `About £${midTotal(london)} a day in the middle range. Beds are the splurge; the great museums are free.`],
];

export default function Compare() {
  return (
    <div>
      <h1 className="sr-only">Rome or London? A friendly head-to-head in pictures</h1>
      <PhotoBand photo={PHOTOS.romeHero} eyebrow="Head to head" title="Rome, or London?" sub="A note first: we send people happily to both, every week. This is simply the two of them, side by side, as we see them." />
      <div className="grid gap-6 py-8 sm:grid-cols-2">
        <figure><img src={PHOTOS.romeDome.src} alt={PHOTOS.romeDome.alt} loading="lazy" className="aspect-[4/3] w-full object-cover" /><figcaption className="mt-2"><span className="font-serif text-2xl font-bold">Rome</span><span className="block leading-relaxed text-pst-muted">For antiquity, light and long dinners.</span></figcaption></figure>
        <figure><img src={PHOTOS.london.src} alt={PHOTOS.london.alt} loading="lazy" className="aspect-[4/3] w-full object-cover" /><figcaption className="mt-2"><span className="font-serif text-2xl font-bold">London</span><span className="block leading-relaxed text-pst-muted">For museums, theatre and a gentle first step abroad.</span></figcaption></figure>
      </div>
      <section aria-labelledby="chapters">
        <h2 id="chapters" className="sr-only">Rome and London, chapter by chapter</h2>
        {CHAPTERS.map(([t, r, l]) => (
          <article key={t} className="grid gap-4 border-t border-pst-ink/10 py-7 md:grid-cols-[10rem_1fr_1fr]">
            <h3 className="text-[11px] font-bold tracking-[0.3em] uppercase">{t}</h3>
            <p className="leading-relaxed"><strong className="font-serif text-lg">Rome.</strong> {r}</p>
            <p className="leading-relaxed"><strong className="font-serif text-lg">London.</strong> {l}</p>
          </article>
        ))}
      </section>
      <section className="bg-pst-night py-10 text-white">
        <div className="px-1 sm:px-4">
          <h2 className="font-serif text-3xl font-bold">If we had to whisper one…</h2>
          <p className="mt-3 max-w-2xl leading-relaxed text-white/85">First big trip, or little travelers? London, and enjoy every minute. Free in October with an appetite? Rome — write to us from a piazza. Either way, the planning and booking can quietly be our job, not yours.</p>
          <div className="mt-5 flex flex-wrap gap-3">
            <Link href="/concepts/3/rome" className="bg-white px-5 py-2.5 text-sm font-bold text-pst-night focus:outline-none focus-visible:ring-2">See Rome</Link>
            <a href="/guides/europe/united-kingdom/london" className="border border-white/50 px-5 py-2.5 text-sm font-bold focus:outline-none focus-visible:ring-2">London on today’s site</a>
          </div>
          <div className="mt-4"><ChatInvite concept={3} base="/concepts/3" dark /></div>
        </div>
      </section>
      <div className="mt-6"><SampleLine /></div>
    </div>
  );
}
