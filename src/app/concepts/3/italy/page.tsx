import type { Metadata } from "next";
import Link from "next/link";
import { getDestination } from "@/lib/content";
import { PhotoBand } from "@/components/concepts/PstShell";
import { PHOTOS, italy, SampleLine, type Photo } from "@/components/concepts/shared";
import { ChatInvite } from "@/components/concepts/ChatInvite";

export const metadata: Metadata = { title: "Italy, in pictures — Rome, Florence, Venice, the coast", description: "Italy as a photo journey: start in Rome, take the train north, finish by the water.", robots: { index: false } };

const IMG: Record<string, Photo> = { rome: PHOTOS.romeStreet, florence: PHOTOS.florence, venice: PHOTOS.venice, "amalfi-coast": PHOTOS.italyCoast };
const LINE: Record<string, string> = { rome: "Begin here — three or four days, and October if the calendar allows.", florence: "Ninety minutes by train. Renaissance, at walking pace.", venice: "Stay the night. Venice after dark is the one to write home about.", "amalfi-coast": "Add it when the trip can slow right down." };

export default function Italy() {
  const kids = (italy.topDestinations ?? []).map(getDestination).filter(Boolean);
  return (
    <div>
      <h1 className="sr-only">Italy travel guide — Rome, Florence, Venice and the Amalfi Coast, in pictures</h1>
      <PhotoBand photo={PHOTOS.italyCoast} eyebrow="Country guide · Italy" title="Italy, one postcard at a time." sub={italy.summary} />
      <ol className="mt-4">
        {kids.map((d, i) => (
          <li key={d!.slug} className="border-b border-pst-ink/10 py-10">
            <div className={`grid items-center gap-7 md:grid-cols-2 ${i % 2 ? "md:[&>*:first-child]:order-2" : ""}`}>
              <img src={(IMG[d!.slug] ?? PHOTOS.romeHero).src} alt={(IMG[d!.slug] ?? PHOTOS.romeHero).alt} loading="lazy" className="aspect-[4/3] w-full object-cover" />
              <div>
                <p className="text-[11px] font-bold tracking-[0.3em] uppercase text-pst-muted">Stop {String(i + 1).padStart(2, "0")}</p>
                <h2 className="mt-2 font-serif text-4xl font-bold">{d!.name}</h2>
                <p className="mt-3 max-w-md leading-relaxed text-pst-muted">{d!.summary}</p>
                <p className="mt-2 max-w-md leading-relaxed">{LINE[d!.slug]}</p>
                {d!.slug === "rome" && <Link href="/concepts/3/rome" className="mt-4 inline-block bg-pst-ink px-5 py-2.5 text-sm font-bold text-white focus:outline-none focus-visible:ring-2">Open the Rome guide</Link>}
              </div>
            </div>
          </li>
        ))}
      </ol>
      <section className="py-8">
        <h2 className="text-[11px] font-bold tracking-[0.3em] uppercase text-pst-muted">Good to know before the postcards</h2>
        <div className="mt-4 grid gap-6 md:grid-cols-3">
          <p className="leading-relaxed"><strong>By train.</strong> Every stop above sits on one fast line. Book a few weeks ahead for the kind fares.</p>
          <p className="leading-relaxed"><strong>When.</strong> April to May and October, almost everywhere. Summer is vivid, hot and busy.</p>
          <p className="leading-relaxed"><strong>Advisory.</strong> US travelers: Level {italy.advisory?.level} for Italy. <a href={italy.advisory?.url} className="underline" target="_blank" rel="noreferrer">Official details</a>.</p>
        </div>
      </section>
      <ChatInvite concept={3} base="/concepts/3" />
      <div className="mt-6"><SampleLine /></div>
    </div>
  );
}
