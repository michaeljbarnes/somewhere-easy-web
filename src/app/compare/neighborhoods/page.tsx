import type { Metadata } from "next";
import Link from "next/link";
import { allNeighborhoods, hoodPairPath } from "@/lib/compare";
import { destinations } from "@/lib/content";
import { ComparePicker } from "@/components/ComparePicker";

export const metadata: Metadata = {
  title: "Compare neighborhoods",
  description: "Compare neighborhoods side by side, in the same city or across cities, to choose where to stay.",
  alternates: { canonical: "/compare/neighborhoods" },
};

export default function NeighborhoodsIndex() {
  const hoods = allNeighborhoods();
  const options = hoods.map((h) => ({ value: h.key, label: h.hood.name, group: h.city.name }));
  const cities = destinations.filter((d) => d.neighborhoods?.length);
  return (
    <div className="space-y-8">
      <div className="space-y-2">
        <nav aria-label="Breadcrumb" className="text-sm text-muted">
          <Link href="/compare" className="hover:text-sea">
            Compare
          </Link>{" "}
          / <span className="text-ink">Neighborhoods</span>
        </nav>
        <h1 className="text-4xl">Compare neighborhoods</h1>
        <p className="text-muted">Pick two places to stay, in one city or two, and see how they differ.</p>
      </div>
      <ComparePicker options={options} base="/compare/neighborhoods" noun="neighborhood" />
      {cities.map((c) => {
        const list = hoods.filter((h) => h.city.slug === c.slug);
        const pairs = list.flatMap((x, i) => list.slice(i + 1).map((y) => [x, y] as const)).slice(0, 6);
        return (
          <section key={c.slug} className="space-y-2">
            <h2 className="text-2xl">In {c.name}</h2>
            <ul className="flex flex-wrap gap-2 text-sm">
              {pairs.map(([x, y]) => (
                <li key={x.key + y.key}>
                  <Link href={hoodPairPath(x.key, y.key)} className="block rounded-full border border-line bg-card px-3 py-1 hover:border-sea">
                    {x.hood.name} vs {y.hood.name}
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        );
      })}
    </div>
  );
}
