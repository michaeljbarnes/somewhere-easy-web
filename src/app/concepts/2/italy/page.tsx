import type { Metadata } from "next";
import Link from "next/link";
import { getDestination } from "@/lib/content";
import { italy, SampleNote } from "@/components/concepts/shared";

export const metadata: Metadata = { title: "Italy as a route — concept 2", description: "Italy planned as a train route: Rome, Florence, Venice and the Amalfi Coast, day by day.", robots: { index: false } };

export default function C2Italy() {
  const kids = (italy.topDestinations ?? []).map(getDestination).filter(Boolean);
  return (
    <div className="space-y-9 pt-7">
      <nav aria-label="Breadcrumb" className="font-mono text-xs tracking-widest uppercase opacity-60"><Link href="/concepts/2" className="underline">Home</Link> / Italy route</nav>
      <section className="max-w-3xl space-y-3">
        <h1 className="font-serif text-5xl font-bold">Italy is one train line. Ride it in order.</h1>
        <p className="text-lg leading-relaxed opacity-80">{italy.summary} Planned as a route, the country decides itself: sleep in Rome first, roll north, end where the trains end.</p>
      </section>
      <section aria-labelledby="route">
        <h2 id="route" className="sr-only">The Italy route, stop by stop</h2>
        <ol className="relative space-y-4 before:absolute before:top-2 before:bottom-2 before:left-[19px] before:w-px before:bg-daccent/30 sm:before:left-1/2">
          {kids.map((d, i) => (
            <li key={d!.slug} className={`relative flex gap-4 sm:w-1/2 ${i % 2 ? "sm:ml-auto sm:pl-10" : "sm:pr-10 sm:text-right sm:flex-row-reverse"}`}>
              <span className="z-10 flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-dnight font-mono text-sm font-bold text-white">{i + 1}</span>
              <div className="min-w-0 flex-1 rounded-[1.5rem] bg-white p-5 text-left ring-1 ring-dink/10">
                <p className="font-mono text-[11px] tracking-widest uppercase text-daccent">{i === 0 ? "Days 1–4 · Start here" : i === 1 ? "Days 5–6 · 1h 30m by train" : i === 2 ? "Days 7–8 · End here" : "Add 2 days · Beautiful, harder"}</p>
                <h3 className="mt-1 font-serif text-2xl font-bold">{d!.name}</h3>
                <p className="mt-1 leading-relaxed opacity-80">{d!.summary}</p>
                {d!.slug === "rome" && <Link href="/concepts/2/rome" className="mt-2 inline-block font-semibold text-daccent underline underline-offset-4">Open Rome’s three days →</Link>}
              </div>
            </li>
          ))}
        </ol>
      </section>
      <section className="rounded-[1.5rem] bg-dnight p-6 text-white sm:p-7">
        <h2 className="font-serif text-2xl font-bold">A week, without rushing</h2>
        <p className="mt-2 max-w-prose leading-relaxed text-white/85">Four nights Rome, two Florence, two Venice. One base change every few days, every leg under two hours, no car. Want it slower, or with kids? The planner re-times the same route.</p>
        <Link href="/concepts/2/chat" className="mt-4 inline-block rounded-full bg-white px-5 py-2.5 font-bold text-dnight">Re-time this route with the planner →</Link>
      </section>
      <SampleNote />
    </div>
  );
}
