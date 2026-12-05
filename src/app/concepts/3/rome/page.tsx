import type { Metadata } from "next";
import Link from "next/link";
import { PstHead, QuietChat } from "@/components/concepts/PstShell";
import { PHOTOS, rome, romePlaces, SampleLine } from "@/components/concepts/shared";

export const metadata: Metadata = { title: "Rome travel guide — in pictures, with the words that help", description: "Rome, photo-first: what to see, when to go, where to stay, with short honest notes throughout.", robots: { index: false } };

export default function Rome() {
  const must = romePlaces.filter((p) => p.tier === "must-see");
  return (
    <div>
      <PstHead active="Overview" eyebrow="City guide · Rome" title="Rome, slowly." sub="Three thousand years, best taken at walking pace — with lunch in the middle." />
      <section className="grid gap-8 py-10 md:grid-cols-[1fr_16rem]">
        <div className="prose-guide max-w-2xl text-lg">
          <p>{rome.summary} The famous things are famous for a reason, and they are all close together: an ancient arena, a painted ceiling, a dome with a hole in it that has let the rain in for two thousand years.</p>
          <p>What the photographs cannot show is the rhythm. Mornings are for the big sights, lunch is long, and evenings belong to the piazzas. Give Rome three to four days and that rhythm, and it will look after you.</p>
        </div>
        <dl className="space-y-4 border-l border-pst-ink/15 pl-5" aria-label="Rome essentials">
          {[["Come in", "October, or Apr–May"], ["Stay", rome.daysNeeded + " days"], ["Sleep in", "Monti, first time"], ["Book ahead", "Colosseum · Vatican"], ["Budget, roughly", "€220 a day, mid-range"]].map(([k, v]) => <div key={k}><dt className="text-[10px] font-bold tracking-[0.28em] uppercase text-pst-muted">{k}</dt><dd className="mt-0.5 font-serif text-lg font-bold">{v}</dd></div>)}
        </dl>
      </section>

      <section aria-labelledby="see">
        <h2 id="see" className="text-[11px] font-bold tracking-[0.3em] uppercase text-pst-muted">See this first</h2>
        <div className="mt-5 grid gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
          {must.map((p) => (
            <article key={p.id}>
              <img src={(p.id.includes("vatican") || p.id.includes("peters") ? PHOTOS.romeDome : p.id.includes("trevi") ? PHOTOS.romeStreet : PHOTOS.romeHero).src} alt={(p.id.includes("vatican") || p.id.includes("peters") ? PHOTOS.romeDome : PHOTOS.romeHero).alt} loading="lazy" className="aspect-[4/3] w-full object-cover" />
              <h3 className="mt-3 font-serif text-2xl font-bold">{p.name}</h3>
              <p className="mt-1 leading-relaxed text-pst-muted">{p.why}</p>
              <p className="mt-1 text-[11px] font-bold tracking-[0.2em] uppercase">{p.timeNeeded} · {p.neighborhood}</p>
            </article>
          ))}
        </div>
        <p className="mt-6"><Link href="/concepts/3/rome/things-to-do" className="text-sm font-bold underline underline-offset-4">Everything to do, with notes →</Link></p>
      </section>

      <figure className="relative mt-12">
        <img src={PHOTOS.romeStreet.src} alt={PHOTOS.romeStreet.alt} loading="lazy" className="aspect-[16/9] w-full object-cover sm:aspect-[16/7]" />
        <figcaption className="absolute bottom-4 left-4 text-white"><p className="text-[11px] font-bold tracking-[0.3em] uppercase">Evenings</p><p className="mt-1 max-w-sm font-serif text-2xl leading-snug font-bold">Trastevere at dusk is Rome’s favourite hour — and it is free.</p></figcaption>
      </figure>

      <section className="grid gap-6 py-10 sm:grid-cols-3">
        {[["When to go", "October’s light, month by month.", "/concepts/3/rome/when-to-go"], ["Things to do", "The full list, quietly ordered.", "/concepts/3/rome/things-to-do"], ["Where to stay", "Four neighborhoods, in pictures.", "/concepts/3/rome/where-to-stay"]].map(([t, d, h]) => (
          <Link key={h} href={h} className="border-t-2 border-pst-ink pt-4 focus:outline-none focus-visible:ring-2"><h2 className="font-serif text-2xl font-bold">{t}</h2><p className="mt-1 leading-relaxed text-pst-muted">{d}</p></Link>
        ))}
      </section>
      <QuietChat />
      <div className="mt-6"><SampleLine /></div>
    </div>
  );
}
