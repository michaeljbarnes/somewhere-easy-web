import type { Metadata } from "next";
import Link from "next/link";
import { isFullGuide } from "@/lib/content";
import { allNeighborhoods, comparablePlaces, placePairPath } from "@/lib/compare";
import { ComparePicker } from "@/components/ComparePicker";

export const metadata: Metadata = {
  title: "Compare destinations",
  description: "Compare cities and neighborhoods side by side: ratings, costs, best months, ease and who each suits.",
  alternates: { canonical: "/compare" },
};

export default function CompareIndex() {
  const places = comparablePlaces();
  const full = places.filter(isFullGuide);
  const placeOptions = places.map((d) => ({ value: d.slug, label: d.name, group: isFullGuide(d) ? "Full guides" : "Coming soon" }));
  const hoods = allNeighborhoods();
  const hoodOptions = hoods.map((h) => ({ value: h.key, label: h.hood.name, group: h.city.name }));

  const popular = [
    ...full.flatMap((x, i) => full.slice(i + 1).map((y) => [x, y] as const)),
    ...full.flatMap((x) => places.filter((y) => !isFullGuide(y) && y.parent === x.parent).map((y) => [x, y] as const)),
  ].slice(0, 8);

  return (
    <div className="space-y-10">
      <div className="space-y-2">
        <h1 className="text-4xl">Compare</h1>
        <p className="max-w-2xl text-muted">
          Torn between two places? See them side by side: ratings, costs, best months, how easy they are and who each one
          suits.
        </p>
      </div>

      <section className="space-y-3">
        <h2 className="text-2xl">Cities and regions</h2>
        <ComparePicker
          options={placeOptions}
          base="/compare"
          initialA={full[0]?.slug}
          initialB={full[1]?.slug}
          noun="place"
        />
        <ul className="flex flex-wrap gap-2 text-sm">
          {popular.map(([x, y]) => (
            <li key={x.slug + y.slug}>
              <Link href={placePairPath(x.slug, y.slug)} className="block rounded-full border border-line bg-card px-3 py-1 hover:border-sea">
                {x.name} vs {y.name}
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <section id="neighborhoods" className="space-y-3">
        <h2 className="text-2xl">Neighborhoods</h2>
        <p className="text-sm text-muted">Compare two places to stay in the same city, or across cities.</p>
        <ComparePicker options={hoodOptions} base="/compare/neighborhoods" noun="neighborhood" />
        <Link href="/compare/neighborhoods" className="text-sm text-sea underline">
          Popular neighborhood comparisons
        </Link>
      </section>
    </div>
  );
}
