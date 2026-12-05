import type { Metadata } from "next";
import { SupRomeHead, SupChat } from "@/components/concepts/SupShell";
import { PHOTOS, PhotoImg, romePlaces, SampleLine } from "@/components/concepts/shared";

export const metadata: Metadata = { title: "Things to do in Rome — what to see, in a friendly order", description: "The best things to do in Rome: the sights that earn their fame, lovely walks, and the evenings that matter.", robots: { index: false } };

export default function DoPage() {
  const must = romePlaces.filter((p) => p.tier === "must-see");
  const more = romePlaces.filter((p) => p.tier !== "must-see");
  const imgFor = (id: string) => id.includes("vatican") || id.includes("peters") ? PHOTOS.romeDome : id.includes("food") ? PHOTOS.pasta : id.includes("trevi") || id.includes("monti") || id.includes("trastevere") ? PHOTOS.romeStreet : PHOTOS.romeHero;
  return (
    <div>
      <SupRomeHead active="Things to do" kicker="Rome · Things to do" title="What to see in Rome" standfirst="Start with the six that earn their fame. Then wander — Rome rewards it." />
      <section aria-labelledby="must" className="mt-8">
        <h2 id="must" className="font-serif text-3xl font-black">The essentials</h2>
        <ol className="mt-6 grid gap-x-8 gap-y-10 md:grid-cols-2">
          {must.map((p, i) => (
            <li key={p.id}>
              <PhotoImg photo={imgFor(p.id)} ratio="aspect-[16/9]" />
              <p className="mt-3 text-xs font-bold tracking-[0.2em] uppercase text-sup-red">{String(i + 1).padStart(2, "0")} · {p.neighborhood}</p>
              <h3 className="mt-1 font-serif text-2xl leading-snug font-bold">{p.name}</h3>
              <p className="mt-1 leading-relaxed text-sup-muted">{p.why} {p.description}</p>
              <p className="mt-1 text-sm font-bold">{p.timeNeeded}{p.bookAhead ? ` · Book ahead (${p.bookAhead.toLowerCase()})` : p.priceLevel === 0 ? " · Free" : ""}</p>
            </li>
          ))}
        </ol>
      </section>
      <section aria-labelledby="more" className="mt-12 border-t border-sup-ink/20 pt-8">
        <h2 id="more" className="font-serif text-3xl font-black">And when you’ve done those…</h2>
        <ul className="mt-4 divide-y divide-sup-ink/15">
          {more.map((p) => (
            <li key={p.id} className="flex flex-wrap items-baseline justify-between gap-2 py-4">
              <p className="max-w-2xl leading-relaxed"><strong className="font-serif text-lg">{p.name}.</strong> <span className="text-sup-muted">{p.description}</span></p>
              <span className="text-sm font-bold whitespace-nowrap">{p.timeNeeded}</span>
            </li>
          ))}
        </ul>
        <p className="mt-4 max-w-2xl leading-relaxed text-sup-muted">A gentle rhythm works best: one big sight in the morning, a long lunch, and the evening outside. Rome is a city to be in, not just to see.</p>
      </section>
      <SupChat />
      <div className="mt-6"><SampleLine /></div>
    </div>
  );
}
