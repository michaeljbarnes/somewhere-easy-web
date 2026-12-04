import type { Metadata } from "next";
import Link from "next/link";
import { allRankings } from "@/lib/rankings";

export const metadata: Metadata = {
  title: "Best places to go",
  description: "Rankings of the best places to visit by region, month and kind of traveler.",
  alternates: { canonical: "/best" },
};

export default function BestIndex() {
  const all = allRankings();
  const groups = [
    ["By place", all.filter((r) => r.slug.startsWith("places-to-visit-in-"))],
    ["By traveler", all.filter((r) => r.slug.startsWith("for-"))],
    ["By month", all.filter((r) => r.slug.startsWith("in-"))],
  ] as const;
  return (
    <div className="space-y-10">
      <div className="space-y-2">
        <h1 className="text-4xl">Best places to go</h1>
        <p className="text-muted">Rankings blend expert and traveler reviews with how well each place fits the trip.</p>
      </div>
      {groups.map(([title, list]) => (
        <section key={title} className="space-y-3">
          <h2 className="text-2xl">{title}</h2>
          <ul className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
            {list.map((r) => (
              <li key={r.slug}>
                <Link href={`/best/${r.slug}`} className="block rounded-lg border border-line bg-card px-4 py-3 hover:border-sea">
                  {r.title}
                </Link>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </div>
  );
}
