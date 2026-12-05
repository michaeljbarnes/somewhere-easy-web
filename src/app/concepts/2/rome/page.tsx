import type { Metadata } from "next";
import Link from "next/link";
import { FldHead, GlanceCard, Stamp, FldChat } from "@/components/concepts/FldShell";
import { PHOTOS, PhotoImg, rome, romePlaces, SampleLine } from "@/components/concepts/shared";

export const metadata: Metadata = { title: "Rome field notes — a friendly guide from people who went", description: "Our Rome notes: what to see, when to come, where to sleep and eat, plus the small wonders.", robots: { index: false } };

export default function Rome() {
  const must = romePlaces.filter((p) => p.tier === "must-see").slice(0, 4);
  const gems = romePlaces.filter((p) => p.tier === "interest");
  return (
    <div>
      <FldHead active="Overview" title="Rome, in our notebook" intro="We came for the Colosseum and stayed for the evening light on the Tiber. Here is everything we wrote down — the famous things, the quiet things, and the useful things." />
      <div className="mt-7 grid gap-6 lg:grid-cols-[1.5fr_1fr]">
        <PhotoImg photo={PHOTOS.romeHero} ratio="aspect-[16/10]" />
        <GlanceCard />
      </div>

      <section aria-labelledby="why" className="mt-9 rounded-3xl bg-white p-6 ring-1 ring-fld-green/25 sm:p-7">
        <Stamp>Dear friend…</Stamp>
        <h2 id="why" className="mt-3 font-serif text-3xl font-black text-fld-green-deep">Why we keep going back</h2>
        <div className="prose-guide mt-3 max-w-3xl text-[1.05rem]">
          <p>{rome.summary} The big sights are genuinely staggering — no photograph prepares you for the Pantheon’s dome — but our favourite Rome happens between them: espresso standing at a marble bar, a supplì eaten too hot on a side street, laundry and church bells over Trastevere.</p>
          <p>Come in October if you possibly can, sleep in Monti, and book the Colosseum and Vatican ahead. That’s the whole secret; the rest of these notes are just us showing our working.</p>
        </div>
      </section>

      <section aria-labelledby="famous" className="mt-9">
        <div className="flex flex-wrap items-baseline justify-between gap-2"><h2 id="famous" className="font-serif text-3xl font-black text-fld-green-deep">The famous four to start with</h2><Link href="/concepts/2/rome/things-to-do" className="font-bold text-fld-green underline underline-offset-4">Everything to do →</Link></div>
        <div className="mt-5 grid gap-5 sm:grid-cols-2">
          {must.map((p) => (
            <article key={p.id} className="rounded-3xl bg-white p-4 ring-1 ring-fld-green/25">
              <PhotoImg photo={p.id.includes("vatican") || p.id.includes("peters") ? PHOTOS.romeDome : PHOTOS.romeHero} ratio="aspect-[16/9]" />
              <h3 className="mt-3 font-serif text-xl font-bold text-fld-green-deep">{p.name}</h3>
              <p className="mt-1 text-sm leading-relaxed text-fld-ink/80">{p.why}</p>
              <p className="mt-2 font-mono text-xs text-fld-ink/60">{p.timeNeeded} · {p.neighborhood}{p.bookAhead ? ` · Book ahead: ${p.bookAhead}` : ""}</p>
            </article>
          ))}
        </div>
      </section>

      <section aria-labelledby="gems" className="mt-9 rounded-3xl bg-fld-sky p-6 sm:p-7">
        <Stamp>Hidden gems · our favourite section</Stamp>
        <h2 id="gems" className="mt-3 font-serif text-3xl font-black text-fld-green-deep">And the small wonders…</h2>
        <ul className="mt-4 grid gap-4 sm:grid-cols-3">
          {gems.map((p) => <li key={p.id} className="rounded-2xl bg-white/80 p-4"><h3 className="font-serif text-lg font-bold text-fld-green-deep">{p.name}</h3><p className="mt-1 text-sm leading-relaxed text-fld-ink/80">{p.description}</p><p className="mt-1 font-mono text-xs text-fld-ink/60">{p.timeNeeded}</p></li>)}
        </ul>
      </section>

      <section className="mt-9 grid gap-5 sm:grid-cols-3">
        {[["When to come", "October is our postcard month. Here’s every month, honestly.", "/concepts/2/rome/when-to-go"], ["Where to sleep", "Monti for first-timers, Trastevere for evenings, Prati for calm.", "/concepts/2/rome/where-to-stay"], ["What to eat", "The five dishes to order first, and how lunch works here.", "/concepts/2/rome/food"]].map(([t, d, h]) => (
          <Link key={h} href={h} className="rounded-3xl bg-white p-5 ring-1 ring-fld-green/25 focus:outline-none focus-visible:ring-2 focus-visible:ring-fld-green"><h2 className="font-serif text-xl font-bold text-fld-green-deep">{t}</h2><p className="mt-1 text-sm leading-relaxed text-fld-ink/80">{d}</p><span className="mt-2 inline-block text-sm font-bold text-fld-green underline underline-offset-4">Read on →</span></Link>
        ))}
      </section>
      <FldChat />
      <div className="mt-5"><SampleLine /></div>
    </div>
  );
}
