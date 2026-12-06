import type { Metadata } from "next";
import { isFullGuide } from "@/lib/content";
import { allNeighborhoods, comparablePlaces, pairLink } from "@/lib/compare";
import { ComparePicker } from "@/components/ComparePicker";
import { Part, RowLink, Rows, Sheet, title } from "@/components/kit";

export const metadata: Metadata = {
  title: "Compare destinations",
  description: "Compare cities and neighborhoods side by side: ratings, costs, best months, ease and who each suits.",
  alternates: { canonical: "/compare" },
};

export default function CompareIndex() {
  const places = comparablePlaces();
  const full = places.filter(isFullGuide);
  const placeOptions = places.map((d) => ({ value: d.slug, label: d.name, group: isFullGuide(d) ? "Full guides" : "In brief" }));
  const hoodOptions = allNeighborhoods().map((h) => ({ value: h.key, label: h.hood.name, group: h.city.name }));

  const popular = [
    ...full.flatMap((x, i) => full.slice(i + 1).map((y) => [x, y] as const)),
    ...full.flatMap((x) => places.filter((y) => !isFullGuide(y) && y.parent === x.parent).map((y) => [x, y] as const)),
  ].slice(0, 5);

  return (
    <>
      <header className="pt-8 pb-10 sm:pt-12 sm:pb-14">
        <h1 className={title}>Compare</h1>
        <p className="mt-4 max-w-[38rem] text-[1.25rem] leading-[1.45] text-pretty sm:text-[1.375rem]">
          Torn between two places? Pick them, and we&apos;ll set them side by side: when to go, what it costs, what you&apos;ll do and who each one suits.
        </p>
      </header>
      <Sheet>
        <Part id="places" title="Two cities or regions">
          <ComparePicker options={placeOptions} base="/compare" initialA={full[0]?.slug} initialB={full[1]?.slug} noun="place" />
          <Rows className="mt-9 max-w-[46rem]">
            {popular.map(([x, y]) => (
              <RowLink key={x.slug + y.slug} {...pairLink(x.slug, y.slug)} />
            ))}
          </Rows>
        </Part>
        <Part id="neighborhoods" title="Two neighborhoods" intro="Compare two places to stay, in the same city or across cities.">
          <ComparePicker options={hoodOptions} base="/compare/neighborhoods" noun="neighborhood" />
          <Rows className="mt-9 max-w-[46rem]">
            <RowLink href="/compare/neighborhoods" title="All neighborhood comparisons" />
          </Rows>
        </Part>
      </Sheet>
    </>
  );
}
