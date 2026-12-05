import type { Metadata } from "next";
import { PstHead, QuietChat } from "@/components/concepts/PstShell";
import { PHOTOS, rome, MONTH_LONG, CROWD_WORD, PRICE_WORD, SampleLine } from "@/components/concepts/shared";

export const metadata: Metadata = { title: "When to go to Rome — seasons in pictures and plain words", description: "The best time to visit Rome: October light, spring blossom, summer heat and winter calm, month by month.", robots: { index: false } };

export default function When() {
  return (
    <div>
      <PstHead active="When to go" eyebrow="Rome · When to go" title="Come in October." sub="If you can. If you can’t, every season has its own Rome — here they are." photo={PHOTOS.romeDome} />
      <div className="prose-guide max-w-2xl py-8 text-lg">
        <p>October is the month we would choose for someone we love: days around 22°C, the summer crowds gone home, and a low golden light that makes every photograph look like this page. April and May run it close, with blossom.</p>
        <p>Summer is hot and full — magnificent if you take it slowly, with sights at opening and shade at noon. Winter is the quiet Rome: short days, empty museums, Christmas lights, and coats.</p>
      </div>
      <section aria-labelledby="months">
        <h2 id="months" className="text-[11px] font-bold tracking-[0.3em] uppercase text-pst-muted">Twelve months, plainly</h2>
        <ul className="mt-4 grid gap-px border border-pst-ink/10 bg-pst-ink/10 sm:grid-cols-2 lg:grid-cols-4">
          {rome.months!.map((m, i) => (
            <li key={i} className={`px-4 py-4 ${i === 9 ? "bg-pst-night text-white" : "bg-pst-paper"}`}>
              <h3 className="font-serif text-lg font-bold">{MONTH_LONG[i]}</h3>
              <p className={`mt-1 text-sm leading-relaxed ${i === 9 ? "text-white/80" : "text-pst-muted"}`}>{m.highC}° days · {m.rainDays} rainy days · streets {CROWD_WORD[m.crowds]} · {PRICE_WORD[m.prices]}</p>
            </li>
          ))}
        </ul>
      </section>
      <figure className="relative mt-10"><img src={PHOTOS.romeHero.src} alt={PHOTOS.romeHero.alt} loading="lazy" className="aspect-[16/8] w-full object-cover" /><figcaption className="absolute bottom-4 left-4 max-w-sm text-white"><p className="font-serif text-2xl leading-snug font-bold">October, around five in the afternoon.</p></figcaption></figure>
      <QuietChat />
      <div className="mt-6"><SampleLine /></div>
    </div>
  );
}
