import type { Metadata } from "next";
import { allNeighborhoods, hoodPairPath } from "@/lib/compare";
import { destinations } from "@/lib/content";
import { Trail } from "@/components/Chrome";
import { ComparePicker } from "@/components/ComparePicker";
import { Part, RowLink, Rows, Sheet, title } from "@/components/kit";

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
    <>
      <Trail links={[{ name: "Compare", href: "/compare" }]} here="Neighborhoods" />
      <header className="pt-6 pb-10 sm:pt-9 sm:pb-14">
        <h1 className={title}>Compare neighborhoods</h1>
        <p className="mt-4 max-w-[38rem] text-[1.25rem] leading-[1.45] text-pretty sm:text-[1.375rem]">Pick two places to stay, in one city or two, and see how they differ.</p>
      </header>
      <Sheet>
        <Part id="pick" title="Pick two">
          <ComparePicker options={options} base="/compare/neighborhoods" noun="neighborhood" />
        </Part>
        {cities.map((c) => {
          const list = hoods.filter((h) => h.city.slug === c.slug);
          const pairs = list.flatMap((x, i) => list.slice(i + 1).map((y) => [x, y] as const)).slice(0, 6);
          return (
            <Part key={c.slug} id={c.slug} title={`In ${c.name}`}>
              <Rows className="max-w-[46rem]">
                {pairs.map(([x, y]) => (
                  <RowLink key={x.key + y.key} href={hoodPairPath(x.key, y.key)} title={`${x.hood.name} or ${y.hood.name}?`} />
                ))}
              </Rows>
            </Part>
          );
        })}
      </Sheet>
    </>
  );
}
