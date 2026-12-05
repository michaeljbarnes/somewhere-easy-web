import type { Metadata } from "next";
import Link from "next/link";
import { getDestination } from "@/lib/content";
import { PHOTOS, PhotoImg, italy, SampleLine } from "@/components/concepts/shared";
import { Stamp, RouteDoodle, FldChat } from "@/components/concepts/FldShell";

export const metadata: Metadata = { title: "Italy field notes — Rome, Florence, Venice and the coast", description: "A friendly field guide to Italy: the classic first trip by train, with notes on each stop.", robots: { index: false } };

const NOTES: Record<string, { note: string; stamp: string }> = {
  rome: { note: "Land here, eat something perfect within the hour, and give it three or four unhurried days.", stamp: "Start here" },
  florence: { note: "Ninety minutes by train. The Uffizi in the morning, a bridge at sunset, Tuscany in your glass by dinner.", stamp: "By train · 1h 30m" },
  venice: { note: "Sleep here at least once. After the day boats go, Venice exhales — and it’s yours.", stamp: "Stay overnight" },
  "amalfi-coast": { note: "Lemons the size of grapefruit and villages stacked like amphitheatres. Add it when the trip can slow down.", stamp: "Add if you can" },
};

export default function Italy() {
  const kids = (italy.topDestinations ?? []).map(getDestination).filter(Boolean);
  return (
    <div>
      <header className="pt-7">
        <Stamp>Country notes · No. 01</Stamp>
        <h1 className="mt-4 max-w-3xl font-serif text-5xl leading-[1.05] font-black text-fld-green-deep sm:text-6xl">Italy, as we’d doodle it for a friend.</h1>
        <p className="mt-4 max-w-2xl text-lg leading-relaxed text-fld-ink/85">{italy.summary}</p>
      </header>
      <div className="mt-6 rounded-3xl bg-white p-5 ring-1 ring-fld-green/25"><RouteDoodle /><p className="mt-2 text-sm text-fld-ink/70">The whole first trip on one line. Fast trains, no car, no fuss — and yes, we can book the trains for you.</p></div>

      <ol className="mt-8 space-y-5">
        {kids.map((d, i) => (
          <li key={d!.slug} className="grid gap-5 rounded-3xl bg-white p-5 ring-1 ring-fld-green/25 sm:grid-cols-[1fr_15rem]">
            <div>
              <div className="flex flex-wrap items-center gap-3"><span className="flex h-9 w-9 items-center justify-center rounded-full bg-fld-sun font-serif font-black text-fld-green-deep">{i + 1}</span><h2 className="font-serif text-3xl font-black text-fld-green-deep">{d!.name}</h2><Stamp>{NOTES[d!.slug]?.stamp}</Stamp></div>
              <p className="mt-2 leading-relaxed text-fld-ink/85">{d!.summary}</p>
              <p className="mt-2 leading-relaxed"><strong>Our note:</strong> {NOTES[d!.slug]?.note}</p>
              {d!.slug === "rome" && <Link href="/concepts/2/rome" className="mt-3 inline-block rounded-full bg-fld-green px-4 py-2 text-sm font-bold text-white">Read the Rome notes →</Link>}
            </div>
            <PhotoImg photo={d!.slug === "rome" ? PHOTOS.romeStreet : d!.slug === "florence" ? PHOTOS.florence : d!.slug === "venice" ? PHOTOS.venice : PHOTOS.italyCoast} ratio="aspect-[4/3]" />
          </li>
        ))}
      </ol>

      <section className="mt-8 grid gap-5 md:grid-cols-2">
        <div className="rounded-3xl bg-fld-green-deep p-6 text-white"><h2 className="font-serif text-2xl font-bold">Field notes before you go</h2><ul className="mt-3 list-disc space-y-2 pl-5 text-sm leading-relaxed text-white/90"><li>Trains are the way. Book the fast ones a few weeks out for kinder fares.</li><li>Lunch is the main event; dinner rarely starts before eight.</li><li>US advisory: Level {italy.advisory?.level} — {italy.advisory?.summary} <a href={italy.advisory?.url} className="underline" target="_blank" rel="noreferrer">Official page</a>.</li></ul></div>
        <div className="rounded-3xl bg-white p-6 ring-1 ring-fld-green/25"><h2 className="font-serif text-2xl font-bold text-fld-green-deep">Why this order?</h2><p className="mt-2 leading-relaxed">Flights into Rome are plentiful, the story builds as you go north, and Venice is the loveliest possible full stop. Swap in the Amalfi Coast for Florence if beaches call louder than Botticelli — no judgment here.</p></div>
      </section>
      <FldChat />
      <div className="mt-5"><SampleLine /></div>
    </div>
  );
}
