import Link from "next/link";
import { destinations, isFullGuide } from "@/lib/content";
import { allRankings } from "@/lib/rankings";
import { DestinationCard } from "@/components/DestinationCard";

export default function Home() {
  const full = destinations.filter(isFullGuide);
  const rankings = allRankings().slice(0, 6);
  return (
    <div className="space-y-14 py-6">
      <section className="max-w-2xl space-y-4">
        <h1 className="text-4xl leading-tight md:text-5xl">Somewhere easy to start.</h1>
        <p className="text-lg text-muted">
          Calm, clear guides for deciding where to go, when to go and how to make the trip easy. Everything you need on one
          page, and a planner to chat with when you want help.
        </p>
        <div className="flex flex-wrap gap-3">
          <Link href="/guides" className="rounded-full bg-sea px-5 py-2.5 font-medium text-white">
            Browse guides
          </Link>
          <Link href="/best" className="rounded-full border border-line bg-card px-5 py-2.5 font-medium text-ink">
            See the rankings
          </Link>
          <Link href="/compare" className="rounded-full border border-line bg-card px-5 py-2.5 font-medium text-ink">
            Compare places
          </Link>
        </div>
      </section>

      <section className="space-y-4">
        <h2 className="text-2xl">Full guides</h2>
        <div className="grid gap-3 md:grid-cols-2">
          {full.map((d) => (
            <DestinationCard key={d.slug} d={d} />
          ))}
        </div>
      </section>

      <section className="space-y-4">
        <h2 className="text-2xl">Best of</h2>
        <ul className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
          {rankings.map((r) => (
            <li key={r.slug}>
              <Link href={`/best/${r.slug}`} className="block rounded-lg border border-line bg-card px-4 py-3 hover:border-sea">
                {r.title}
              </Link>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
