import type { Metadata } from "next";
import Link from "next/link";
import { getDestination } from "@/lib/content";
import { placeById } from "@/lib/content";
import { rome, london, SampleNote } from "@/components/concepts/shared";

export const metadata: Metadata = { title: "Rome vs London as trips — concept 2", description: "Rome and London compared as lived trips: day one to last evening, days needed, pace and cost.", robots: { index: false } };

function Trip({ d, accent }: { d: typeof rome; accent: boolean }) {
  const plan = d.itineraries?.[0];
  return (
    <article className={`rounded-[1.75rem] p-6 ${accent ? "bg-dnight text-white" : "bg-white ring-1 ring-dink/10"}`}>
      <p className="font-mono text-[11px] tracking-widest uppercase opacity-60">{d.daysNeeded} days · {d.currency === "EUR" ? "Euro" : "Pound"}</p>
      <h2 className="mt-1 font-serif text-3xl font-bold">{d.name} as a trip</h2>
      <p className={`mt-2 leading-relaxed ${accent ? "text-white/85" : "opacity-85"}`}>{d.summary}</p>
      <ol className={`mt-4 space-y-3 border-t pt-4 ${accent ? "border-white/15" : "border-dink/10"}`}>
        {plan?.plan.map((day, i) => (
          <li key={day.title}><p className="font-mono text-xs font-bold tracking-widest uppercase opacity-60">Day {i + 1}</p>
            <h3 className="font-bold">{day.title}</h3>
            <p className={`text-sm leading-relaxed ${accent ? "text-white/70" : "opacity-75"}`}>{day.placeIds.map((id) => placeById(id)?.name).filter(Boolean).join(" → ")}</p></li>
        ))}
      </ol>
    </article>
  );
}

export default function C2Compare() {
  void getDestination;
  return (
    <div className="space-y-8 pt-7">
      <nav aria-label="Breadcrumb" className="font-mono text-xs tracking-widest uppercase opacity-60"><Link href="/concepts/2" className="underline">Home</Link> / Compare trips</nav>
      <h1 className="font-serif text-5xl font-bold">Don’t compare cities. Compare trips.</h1>
      <p className="max-w-3xl text-lg leading-relaxed opacity-80">A feature list will not tell you how Tuesday feels. These will: the shape of the days, what we sort out for you in each, and what the last evening looks like.</p>
      <div className="grid gap-4 lg:grid-cols-2"><Trip d={rome} accent /><Trip d={london} accent={false} /></div>
      <section className="grid gap-4 md:grid-cols-3">
        {[["What we sort first", "Tickets vs budget", "In Rome we lock the two timed tickets and choose routes around cobbles. In London we watch the hotel bill and book the show. Either way, that list is handled before you fly."], ["The last evening", "Trastevere vs the South Bank", "Rome ends outside, at a trattoria table. London ends at a show, then a river walk. Pick the evening you want to remember."], ["If you have 4 days", "London, probably", "Rome fits 3 to 4 days neatly. London’s 4 to 5 rewards the extra day — and Paris is 2h 20m away when you want a sequel."]].map(([h, s, b]) => (
          <article key={h} className="rounded-[1.5rem] bg-white p-5 ring-1 ring-dink/10"><h2 className="font-serif text-xl font-bold">{h}</h2><p className="mt-1 font-mono text-xs tracking-wide text-daccent uppercase">{s}</p><p className="mt-2 leading-relaxed opacity-85">{b}</p></article>
        ))}
      </section>
      <section className="rounded-[1.5rem] bg-daccent p-6 text-white"><h2 className="font-serif text-2xl font-bold">Describe your trip. We’ll pick the city.</h2><p className="mt-1 text-white/90">Dates, who is coming, how you like a day to feel — the planner chooses and builds the days. First chat free.</p><Link href="/concepts/2/chat" className="mt-4 inline-block rounded-full bg-white px-5 py-2.5 font-bold text-daccent">Start with the planner →</Link></section>
      <SampleNote />
    </div>
  );
}
