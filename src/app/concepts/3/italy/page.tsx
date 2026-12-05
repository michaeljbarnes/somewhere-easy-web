import type { Metadata } from "next";
import Link from "next/link";
import { getDestination } from "@/lib/content";
import { summarize } from "@/lib/ratings";
import { italy, SampleNote } from "@/components/concepts/shared";
import { TRAVELER_TYPE_LABELS } from "@/lib/types";

export const metadata: Metadata = { title: "Italy on your dials — concept 3", description: "Italy re-ranked by ease: which cities stay easy, which ask more, and for whom.", robots: { index: false } };

export default function C3Italy() {
  const kids = (italy.topDestinations ?? []).map(getDestination).filter(Boolean);
  return (
    <div className="space-y-9 pt-6">
      <nav aria-label="Breadcrumb" className="font-mono text-xs tracking-widest uppercase opacity-60"><Link href="/concepts/3" className="underline">Home</Link> / Italy</nav>
      <section className="max-w-3xl space-y-3">
        <h1 className="text-5xl font-black tracking-tight">Italy, sorted by how easy it feels.</h1>
        <p className="text-lg leading-relaxed opacity-80">{italy.summary}</p>
        <p className="rounded-[1.5rem] bg-esoft p-5 text-lg leading-relaxed"><strong>At most people’s dials:</strong> Rome and Florence stay easy. Venice asks for steps and patience. The Amalfi Coast is gorgeous — and honest work.</p>
      </section>
      <section aria-labelledby="cities"><h2 id="cities" className="sr-only">Italian places by ease</h2>
        <ul className="grid gap-4 sm:grid-cols-2">
          {kids.map((d) => { const r = summarize(d!); const hard = d!.notFor.length > 0; return (
            <li key={d!.slug} className="rounded-[2rem] bg-white p-6 shadow-sm">
              <div className="flex items-start justify-between gap-3"><h3 className="text-2xl font-black">{d!.name}</h3><span className={`rounded-full px-3 py-1 font-mono text-xs font-bold ${hard ? "bg-epaper text-dsun" : "bg-emint-soft text-emint"}`}>{hard ? `Harder for: ${d!.notFor.map((k) => TRAVELER_TYPE_LABELS[k]).join(", ")}` : "Easy for most"}</span></div>
              <p className="mt-2 leading-relaxed opacity-80">{d!.summary}</p>
              <p className="mt-3 font-mono text-sm opacity-60">Overall {r.overall?.toFixed(1)}/5 · Best for {d!.goodFor.slice(0, 2).map((k) => TRAVELER_TYPE_LABELS[k]).join(" + ")}</p>
              {d!.slug === "rome" && <Link href="/concepts/3/rome" className="mt-3 inline-block font-bold text-eaccent underline underline-offset-4">Open Rome’s dial →</Link>}
            </li> ); })}
        </ul>
      </section>
      <section className="rounded-[2rem] bg-eink p-6 text-white sm:p-7">
        <h2 className="text-2xl font-black">Your knees, your call.</h2>
        <p className="mt-2 max-w-prose leading-relaxed text-white/85">Set the walking dial low and Italy re-sorts itself: Prati in Rome, flat Florence, Venice with a vaporetto pass. Try it on the Rome dial, then ask the planner to build to it.</p>
        <div className="mt-4 flex flex-wrap gap-2"><Link href="/concepts/3/rome" className="rounded-full bg-white px-5 py-2.5 font-black text-eink">Tune Rome →</Link><Link href="/concepts/3/chat" className="rounded-full border border-white/40 px-5 py-2.5 font-bold">Ask the planner</Link></div>
      </section>
      <SampleNote />
    </div>
  );
}
