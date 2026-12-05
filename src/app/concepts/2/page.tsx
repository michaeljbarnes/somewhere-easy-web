import type { Metadata } from "next";
import Link from "next/link";
import { PHOTOS, PhotoImg, rome, SampleLine } from "@/components/concepts/shared";
import { Stamp, RouteDoodle } from "@/components/concepts/FldShell";
import { ChatInvite } from "@/components/concepts/ChatInvite";

export const metadata: Metadata = { title: "Somewhere Easy Field Guides — friendly notes on lovely places", description: "Warm, curious destination guides: Italy and Rome to start, with hidden gems, honest tips and help booking when you want it.", robots: { index: false } };

export default function Home() {
  return (
    <div>
      <section className="pt-8">
        <Stamp>Vol. 01 · Italy first</Stamp>
        <h1 className="mt-4 max-w-3xl font-serif text-5xl leading-[1.05] font-black text-fld-green-deep sm:text-6xl">Field notes for your next trip somewhere lovely.</h1>
        <p className="mt-4 max-w-2xl text-lg leading-relaxed text-fld-ink/85">We go, we wander, we take notes — then we write them up like a friend would: what’s wonderful, what to skip, and the small things nobody tells you. And if you’d rather we just planned and booked it, we can do that too.</p>
      </section>

      <div className="mt-7 grid gap-6 lg:grid-cols-[1.5fr_1fr]">
        <PhotoImg photo={PHOTOS.romeHero} ratio="aspect-[16/10]" />
        <div className="rounded-3xl bg-white p-6 ring-1 ring-fld-green/25">
          <Stamp className="mb-3">Start here</Stamp>
          <h2 className="font-serif text-3xl font-black text-fld-green-deep">Rome, our first love letter</h2>
          <p className="mt-2 leading-relaxed">{rome.summary}</p>
          <ul className="mt-3 space-y-1.5 text-sm leading-relaxed">{rome.whyGo.map((w) => <li key={w}>✳ {w}</li>)}</ul>
          <Link href="/concepts/2/rome" className="mt-4 inline-block rounded-full bg-fld-green px-5 py-2.5 font-bold text-white focus:outline-none focus-visible:ring-2">Open the Rome notes →</Link>
        </div>
      </div>

      <section aria-labelledby="notebook" className="mt-10 rounded-3xl bg-fld-sky p-6 sm:p-8">
        <div className="flex flex-wrap items-baseline justify-between gap-2"><h2 id="notebook" className="font-serif text-3xl font-black text-fld-green-deep">In this notebook: Italy</h2><Link href="/concepts/2/italy" className="font-bold text-fld-green-deep underline underline-offset-4">The whole Italy story →</Link></div>
        <div className="mt-4 rounded-2xl bg-white/70 p-4"><RouteDoodle /></div>
        <p className="mt-3 max-w-2xl leading-relaxed">One kind little train line joins the whole trip: Rome, then Florence, then Venice. We’ve drawn it the way we doodle it for friends — because that’s exactly what it is.</p>
      </section>

      <section aria-labelledby="gems" className="mt-10">
        <h2 id="gems" className="font-serif text-3xl font-black text-fld-green-deep">Small wonders we can’t stop telling people about</h2>
        <div className="mt-5 grid gap-5 sm:grid-cols-3">
          {[["Trastevere at dusk", "Cross the river at golden hour, find Santa Maria’s piazza, and let dinner happen to you.", PHOTOS.romeStreet], ["Testaccio Market", "Where Romans actually shop. Come hungry at lunchtime; leave with a supplì habit.", PHOTOS.pasta], ["The Appian Way by bike", "An ancient road, umbrella pines, and Rome suddenly quiet and green.", PHOTOS.romeWalk]].map(([t, d, img]) => (
            <article key={t as string} className="rounded-3xl bg-white p-4 ring-1 ring-fld-green/25">
              <PhotoImg photo={img as typeof PHOTOS.romeHero} ratio="aspect-[4/3]" />
              <h3 className="mt-3 font-serif text-xl font-bold text-fld-green-deep">{t as string}</h3>
              <p className="mt-1 text-sm leading-relaxed text-fld-ink/80">{d as string}</p>
            </article>
          ))}
        </div>
      </section>

      <div className="mt-8"><ChatInvite concept={2} base="/concepts/2" /></div>
      <div className="mt-5"><SampleLine /></div>
    </div>
  );
}
