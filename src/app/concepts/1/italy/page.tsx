import type { Metadata } from "next";
import Link from "next/link";
import { getDestination } from "@/lib/content";
import { PHOTOS, PhotoImg, italy, SampleLine } from "@/components/concepts/shared";
import { ChatInvite } from "@/components/concepts/ChatInvite";

export const metadata: Metadata = { title: "Italy travel guide — the Sunday Supplement way", description: "Italy in story order: Rome, Florence, Venice and the Amalfi Coast, with when to go and what to book.", robots: { index: false } };

const NOTES: Record<string, string> = {
  rome: "Begin here. Three to four days, October if you can, and book the Colosseum and Vatican before you fly — or let us.",
  florence: "Ninety minutes by train and a different century. Two days is kind; three is lovely.",
  venice: "Stay overnight. Venice after dark, when the cruise groups have gone, is the real city.",
  "amalfi-coast": "Add it when the trip has room to slow down. Boats, lemons, and nowhere to be by nine.",
};

export default function Italy() {
  const kids = (italy.topDestinations ?? []).map(getDestination).filter(Boolean);
  return (
    <div>
      <header className="pt-8">
        <p className="text-xs font-bold tracking-[0.25em] uppercase text-sup-red">Country guide · Europe</p>
        <h1 className="mt-3 font-serif text-5xl leading-[1.02] font-black sm:text-6xl">Italy, in the order you’ll love it.</h1>
        <p className="mt-4 max-w-2xl font-serif text-xl leading-relaxed text-sup-muted italic">{italy.summary}</p>
      </header>
      <figure className="mt-7">
        <img src={PHOTOS.italyCoast.src} alt={PHOTOS.italyCoast.alt} className="aspect-[16/8] w-full object-cover" />
        <figcaption className="mt-2 text-xs text-sup-muted">The coast road, somewhere south. Photo: Unsplash · sample imagery</figcaption>
      </figure>

      <section aria-labelledby="story" className="py-10">
        <h2 id="story" className="font-serif text-3xl font-black">The story of a first Italy trip</h2>
        <div className="prose-guide mt-4 max-w-3xl font-serif text-lg">
          <p>Most first trips to Italy tell the same happy story: you land in Rome, wide-eyed, and eat something simple and perfect within the hour. A few days later a fast train carries you to Florence, where the whole city is a museum you can cross on foot before lunch. Then Venice, where you get lost on purpose.</p>
          <p>It works because the distances are kind and the trains are excellent. You do not need a car, a tour bus, or a spreadsheet. You need dates, a couple of timed tickets, and this order.</p>
        </div>
        <ol className="mt-8">
          {kids.map((d, i) => (
            <li key={d!.slug} className="grid gap-5 border-t border-sup-ink/20 py-7 sm:grid-cols-[3rem_1fr_16rem]">
              <span className="font-serif text-4xl font-black text-sup-red">{String(i + 1).padStart(2, "0")}</span>
              <div>
                <h3 className="font-serif text-3xl font-bold">{d!.name}</h3>
                <p className="mt-2 max-w-xl leading-relaxed text-sup-muted">{d!.summary}</p>
                <p className="mt-2 max-w-xl leading-relaxed">{NOTES[d!.slug]}</p>
                {d!.slug === "rome" && <Link href="/concepts/1/rome" className="mt-3 inline-block font-bold text-sup-red underline underline-offset-4">Read the Rome guide →</Link>}
              </div>
              <PhotoImg photo={d!.slug === "rome" ? PHOTOS.romeStreet : d!.slug === "florence" ? PHOTOS.florence : d!.slug === "venice" ? PHOTOS.venice : PHOTOS.italyCoast} ratio="aspect-[4/3]" />
            </li>
          ))}
        </ol>
      </section>

      <section className="border-t border-sup-ink/20 py-8">
        <h2 className="font-serif text-3xl font-black">Before you book anything</h2>
        <div className="mt-4 grid gap-6 md:grid-cols-3">
          <div><h3 className="font-bold">When</h3><p className="mt-1 leading-relaxed text-sup-muted">April to May and October are the sweet months almost everywhere in Italy. Summer is glorious and busy in equal measure.</p></div>
          <div><h3 className="font-bold">Getting around</h3><p className="mt-1 leading-relaxed text-sup-muted">Fast trains link every stop in this guide. Book a few weeks ahead for the best fares — or ask us to handle the lot.</p></div>
          <div><h3 className="font-bold">Good to know</h3><p className="mt-1 leading-relaxed text-sup-muted">US advisory for Italy: Level {italy.advisory?.level} — {italy.advisory?.summary} <a href={italy.advisory?.url} className="underline" target="_blank" rel="noreferrer">Official details</a>.</p></div>
        </div>
      </section>
      <ChatInvite concept={1} base="/concepts/1" />
      <div className="mt-6"><SampleLine /></div>
    </div>
  );
}
