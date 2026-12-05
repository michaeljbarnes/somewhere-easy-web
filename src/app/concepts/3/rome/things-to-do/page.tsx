import type { Metadata } from "next";
import { PstHead, QuietChat } from "@/components/concepts/PstShell";
import { PHOTOS, romePlaces, SampleLine } from "@/components/concepts/shared";

export const metadata: Metadata = { title: "Things to do in Rome — a photo list with honest notes", description: "What to do in Rome, in pictures: the great sights, the quiet walks and the evenings.", robots: { index: false } };

export default function DoPage() {
  const lead = romePlaces.filter((p) => p.tier === "must-see");
  const rest = romePlaces.filter((p) => p.tier !== "must-see");
  const img = (id: string) => (id.includes("vatican") || id.includes("peters") ? PHOTOS.romeDome : id.includes("trevi") || id.includes("monti") || id.includes("trastevere") ? PHOTOS.romeStreet : id.includes("food") ? PHOTOS.pasta : PHOTOS.romeHero);
  return (
    <div>
      <PstHead active="Things to do" eyebrow="Rome · Things to do" title="See it slowly." sub="One great sight each morning. The rest of the day is for being in Rome." />
      <ol className="mt-2">
        {lead.map((p, i) => (
          <li key={p.id} className="border-b border-pst-ink/10 py-9">
            <div className={`grid items-center gap-7 md:grid-cols-2 ${i % 2 ? "md:[&>*:first-child]:order-2" : ""}`}>
              <img src={img(p.id).src} alt={img(p.id).alt} loading="lazy" className="aspect-[4/3] w-full object-cover" />
              <div>
                <p className="text-[11px] font-bold tracking-[0.3em] uppercase text-pst-muted">{String(i + 1).padStart(2, "0")} · {p.neighborhood}</p>
                <h2 className="mt-2 font-serif text-3xl leading-tight font-bold">{p.name}</h2>
                <p className="mt-2 max-w-md leading-relaxed text-pst-muted">{p.why} {p.description}</p>
                <p className="mt-3 text-[11px] font-bold tracking-[0.2em] uppercase">{p.timeNeeded}{p.bookAhead ? ` · Book ahead (${p.bookAhead.toLowerCase()})` : p.priceLevel === 0 ? " · Free" : ""}</p>
              </div>
            </div>
          </li>
        ))}
      </ol>
      <section aria-labelledby="more" className="py-9">
        <h2 id="more" className="text-[11px] font-bold tracking-[0.3em] uppercase text-pst-muted">With time to spare</h2>
        <ul className="mt-4 grid gap-x-8 gap-y-5 sm:grid-cols-2">
          {rest.map((p) => <li key={p.id}><h3 className="font-serif text-xl font-bold">{p.name}</h3><p className="mt-0.5 leading-relaxed text-pst-muted">{p.description}</p><p className="mt-0.5 text-xs font-bold tracking-wide uppercase">{p.timeNeeded} · {p.neighborhood}</p></li>)}
        </ul>
      </section>
      <QuietChat />
      <div className="mt-6"><SampleLine /></div>
    </div>
  );
}
