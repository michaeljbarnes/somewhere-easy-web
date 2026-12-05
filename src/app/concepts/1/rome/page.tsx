import type { Metadata } from "next";
import Link from "next/link";
import { SupRomeHead, SupGlance, SupHero, SupChat } from "@/components/concepts/SupShell";
import { PHOTOS, PhotoImg, rome, romePlaces, SampleLine } from "@/components/concepts/shared";

export const metadata: Metadata = { title: "Rome travel guide — the complete, friendly guide", description: "Rome in five short parts: when to go, what to see, where to stay, what to eat and what it costs. Start here.", robots: { index: false } };

export default function RomeOverview() {
  const must = romePlaces.filter((p) => p.tier === "must-see").slice(0, 4);
  return (
    <div>
      <SupRomeHead active="Overview" kicker="City guide · No. 01" title="Rome, the complete guide" standfirst="Three thousand years, one walkable city, and the best everyday eating in Europe. Here is Rome, in five short parts." />
      <div className="mt-6"><SupGlance /></div>
      <SupHero />

      <section aria-labelledby="why" className="border-b border-sup-ink/20 py-10">
        <h2 id="why" className="font-serif text-3xl font-black">Why Rome?</h2>
        <div className="prose-guide mt-4 max-w-3xl font-serif text-lg">
          <p>{rome.summary} The Colosseum, the Vatican and the Pantheon sit within a walk of one another, and between them is the real pleasure of the place: piazzas at aperitivo hour, pizza by the slice, and dinners that do not need dressing up.</p>
          <p>Give it three to four days. Base yourself in Monti if it is your first visit — villagey, central, full of wine bars — and book the two big tickets before you fly. Everything else can unfold as you go.</p>
        </div>
      </section>

      <section aria-labelledby="see" className="py-10">
        <div className="flex items-baseline justify-between gap-4"><h2 id="see" className="font-serif text-3xl font-black">02 · What to see first</h2><Link href="/concepts/1/rome/things-to-do" className="shrink-0 text-sm font-bold text-sup-red underline underline-offset-4">All things to do →</Link></div>
        <div className="no-scrollbar mt-6 flex snap-x gap-6 overflow-x-auto pb-2">
          {must.map((p) => (
            <article key={p.id} className="w-64 shrink-0 snap-start">
              <PhotoImg photo={p.id.includes("vatican") || p.id.includes("peters") ? PHOTOS.romeDome : p.id.includes("trevi") ? PHOTOS.romeStreet : PHOTOS.romeHero} ratio="aspect-[4/3]" />
              <h3 className="mt-3 font-serif text-xl leading-snug font-bold">{p.name}</h3>
              <p className="mt-1 text-sm leading-relaxed text-sup-muted">{p.description}</p>
              <p className="mt-1 text-xs font-bold tracking-wide uppercase">{p.timeNeeded}{p.bookAhead ? ` · Book ahead` : ""}</p>
            </article>
          ))}
        </div>
      </section>

      <section aria-labelledby="chapters" className="border-t border-sup-ink/20 py-10">
        <h2 id="chapters" className="font-serif text-3xl font-black">The guide, chapter by chapter</h2>
        <ol className="mt-4 divide-y divide-sup-ink/15">
          {[["When to go", "October, if you can. April and May run it close; July is for the heat-proof.", "/concepts/1/rome/when-to-go"], ["Things to do", "Six sights that earn their fame, and the evenings that matter more.", "/concepts/1/rome/things-to-do"], ["Where to stay", "Monti, Trastevere, Prati or Testaccio — four bases, honestly compared.", "/concepts/1/rome/where-to-stay"], ["Food & drink", "Cacio e pepe, supplì, and why lunch is the main event.", "/concepts/1/rome/food"]].map(([t, d, h], i) => (
            <li key={h}><Link href={h} className="group flex items-baseline gap-4 py-4 focus:outline-none focus-visible:ring-2 focus-visible:ring-sup-red"><span className="font-serif text-xl font-black text-sup-red">{String(i + 1).padStart(2, "0")}</span><span className="font-serif text-2xl font-bold group-hover:text-sup-red">{t}</span><span className="hidden flex-1 text-sup-muted md:block">{d}</span><span aria-hidden className="text-sup-red">→</span></Link></li>
          ))}
        </ol>
      </section>

      <blockquote className="border-y-2 border-sup-ink py-8 text-center"><p className="mx-auto max-w-2xl font-serif text-3xl leading-snug italic">“Booking the Colosseum early was the best tip we got.”</p><cite className="mt-3 block text-sm font-bold tracking-[0.15em] uppercase not-italic text-sup-muted">A first-time visitor, April (sample review)</cite></blockquote>
      <SupChat />
      <div className="mt-6"><SampleLine /></div>
    </div>
  );
}
