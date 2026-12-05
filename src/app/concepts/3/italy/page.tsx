import type { Metadata } from "next";
import Link from "next/link";
import { getDestination } from "@/lib/content";
import { summarize } from "@/lib/ratings";
import { italy, SampleNote } from "@/components/concepts/shared";
import { TRAVELER_TYPE_LABELS } from "@/lib/types";

export const metadata: Metadata = { title: "Italy, handled for you — concept 3", description: "Italy sequenced and planned around how you travel: where to start, where to sleep, and what we book ahead for you.", robots: { index: false } };

const HANDLE: Record<string, string> = {
  rome: "We book: Colosseum + Vatican timed entries. Base sorted by your walking setting.",
  florence: "We book: Uffizi and David timed entries. Everything else is a short walk.",
  venice: "We handle: vaporetto passes and arrival route — the two things people usually get wrong.",
  "amalfi-coast": "We handle: transfers between cliff towns, so you are not decoding buses with luggage.",
};

export default function C3Italy() {
  const kids = (italy.topDestinations ?? []).map(getDestination).filter(Boolean);
  return (
    <div className="space-y-9 pt-6">
      <nav aria-label="Breadcrumb" className="font-mono text-xs tracking-widest uppercase opacity-60"><Link href="/concepts/3" className="underline">Home</Link> / Italy</nav>
      <section className="max-w-3xl space-y-3">
        <h1 className="text-5xl font-black tracking-tight">Italy, planned around how you travel.</h1>
        <p className="text-lg leading-relaxed opacity-80">{italy.summary}</p>
        <p className="rounded-[1.5rem] bg-esoft p-5 text-lg leading-relaxed"><strong>How we’d handle it:</strong> start in Rome, roll north by fast train to Florence and Venice, and add the Amalfi Coast only when the trip has room. Order, bases and bookings — decided. You just pick rough dates.</p>
      </section>
      <section aria-labelledby="cities"><h2 id="cities" className="sr-only">Italian places and what we handle</h2>
        <ul className="grid gap-4 sm:grid-cols-2">
          {kids.map((d, i) => { const r = summarize(d!); return (
            <li key={d!.slug} className="rounded-[2rem] bg-white p-6 shadow-sm">
              <div className="flex items-start justify-between gap-3"><h3 className="text-2xl font-black">{d!.name}</h3><span className="rounded-full bg-emint-soft px-3 py-1 font-mono text-xs font-bold text-emint">{i === 0 ? "Start here" : `Stop ${i + 1}`}</span></div>
              <p className="mt-2 leading-relaxed opacity-80">{d!.summary}</p>
              <p className="mt-3 rounded-xl bg-epaper p-3 text-sm leading-relaxed"><strong>Handled for you:</strong> {HANDLE[d!.slug] ?? "Timed entries and the arrival route."}</p>
              {d!.notFor.length > 0 && <p className="mt-2 text-sm leading-relaxed opacity-75">Traveling with {d!.notFor.map((k) => TRAVELER_TYPE_LABELS[k].toLowerCase()).join(" or ")}? Tell us — we’ll choose flatter bases and step-free routes where they exist.</p>}
              <p className="mt-3 font-mono text-sm opacity-60">Loved by travelers: {r.overall?.toFixed(1)}/5 · Often picked by {d!.goodFor.slice(0, 2).map((k) => TRAVELER_TYPE_LABELS[k]).join(" + ")}</p>
              {d!.slug === "rome" && <Link href="/concepts/3/rome" className="mt-3 inline-block font-bold text-eaccent underline underline-offset-4">See my Rome plan →</Link>}
            </li> ); })}
        </ul>
      </section>
      <section className="rounded-[2rem] bg-eink p-6 text-white sm:p-7">
        <h2 className="text-2xl font-black">Less walking? Already thought of.</h2>
        <p className="mt-2 max-w-prose leading-relaxed text-white/85">Set walking low on the home page and the plan changes its answers: Prati in Rome, flat central Florence, a vaporetto pass in Venice. Your settings follow you — set them once.</p>
        <div className="mt-4 flex flex-wrap gap-2"><Link href="/concepts/3/rome" className="rounded-full bg-white px-5 py-2.5 font-black text-eink">See my Rome plan →</Link><Link href="/concepts/3/chat" className="rounded-full border border-white/40 px-5 py-2.5 font-bold">Ask the planner</Link></div>
      </section>
      <SampleNote />
    </div>
  );
}
