import type { Metadata } from "next";
import { FldHead, Stamp, FldChat } from "@/components/concepts/FldShell";
import { PHOTOS, PhotoImg, romePlaces, SampleLine } from "@/components/concepts/shared";

export const metadata: Metadata = { title: "Things to do in Rome — famous sights and small wonders", description: "What to do in Rome: the sights that earn their fame, plus the hidden gems we tell friends about.", robots: { index: false } };

export default function DoPage() {
  const must = romePlaces.filter((p) => p.tier === "must-see");
  const more = romePlaces.filter((p) => p.tier !== "must-see");
  return (
    <div>
      <FldHead active="Things to do" title="What to do in Rome" intro="The famous things first — they’re famous for a reason — then the smaller wonders we scribble in the margins for friends." />
      <section aria-labelledby="famous" className="mt-8">
        <h2 id="famous" className="font-serif text-3xl font-black text-fld-green-deep">Worth every bit of fame</h2>
        <div className="mt-5 grid gap-5 sm:grid-cols-2">
          {must.map((p) => (
            <article key={p.id} className="rounded-3xl bg-white p-4 ring-1 ring-fld-green/25">
              <PhotoImg photo={p.id.includes("vatican") || p.id.includes("peters") ? PHOTOS.romeDome : p.id.includes("trevi") ? PHOTOS.romeStreet : PHOTOS.romeHero} ratio="aspect-[16/9]" />
              <div className="mt-3 flex flex-wrap gap-2"><Stamp>{p.neighborhood}</Stamp>{p.bookAhead && <Stamp>Book ahead</Stamp>}{p.priceLevel === 0 && <Stamp>Free</Stamp>}</div>
              <h3 className="mt-2 font-serif text-xl font-bold text-fld-green-deep">{p.name}</h3>
              <p className="mt-1 text-sm leading-relaxed text-fld-ink/80">{p.why} {p.description}</p>
              <p className="mt-2 font-mono text-xs text-fld-ink/60">Give it {p.timeNeeded.toLowerCase()}{p.kidFriendly ? " · Good with kids" : ""}{p.rainyDay ? " · Good in rain" : ""}</p>
            </article>
          ))}
        </div>
      </section>
      <section aria-labelledby="more" className="mt-9 rounded-3xl bg-fld-sky p-6 sm:p-7">
        <Stamp>In the margins…</Stamp>
        <h2 id="more" className="mt-3 font-serif text-3xl font-black text-fld-green-deep">Smaller wonders & rainy-day friends</h2>
        <ul className="mt-4 grid gap-4 sm:grid-cols-2">
          {more.map((p) => <li key={p.id} className="rounded-2xl bg-white/85 p-4"><h3 className="font-serif text-lg font-bold text-fld-green-deep">{p.name}</h3><p className="mt-1 text-sm leading-relaxed text-fld-ink/80">{p.description}</p><p className="mt-1 font-mono text-xs text-fld-ink/60">{p.timeNeeded} · {p.neighborhood}</p></li>)}
        </ul>
      </section>
      <FldChat />
      <div className="mt-5"><SampleLine /></div>
    </div>
  );
}
