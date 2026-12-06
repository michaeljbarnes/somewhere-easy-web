import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { guidePath } from "@/lib/content";
import { allNeighborhoods, hoodPairPath, pairLink, hoodPairs, resolveHoodPair, type HoodRef } from "@/lib/compare";
import { hoodCost, joinList, travelerLabel } from "@/lib/editorial";
import { hoodPhoto } from "@/lib/photos";
import { Trail } from "@/components/Chrome";
import { ComparePicker } from "@/components/ComparePicker";
import { Facts, label, Part, Photo, RowLink, Rows, Sheet, title } from "@/components/kit";

type Params = { pair: string };

export function generateStaticParams(): Params[] {
  return hoodPairs().map(([a, b]) => ({ pair: `${a}-vs-${b}` }));
}

const name = (h: HoodRef, other: HoodRef) => (h.city.slug === other.city.slug ? h.hood.name : `${h.hood.name}, ${h.city.name}`);

export async function generateMetadata({ params }: { params: Promise<Params> }): Promise<Metadata> {
  const r = resolveHoodPair((await params).pair);
  if (!r) return {};
  const [a, b] = r;
  const title = `${name(a, b)} vs ${name(b, a)}: where to stay`;
  const pair = hoodPairs().find(([x, y]) => (x === a.key && y === b.key) || (x === b.key && y === a.key));
  return {
    title,
    description: `Compare ${name(a, b)} and ${name(b, a)} side by side: vibe, prices, who each suits and what to watch for.`,
    alternates: { canonical: pair ? hoodPairPath(pair[0], pair[1]) : hoodPairPath(a.key, b.key) },
  };
}

export default async function CompareHoods({ params }: { params: Promise<Params> }) {
  const r = resolveHoodPair((await params).pair);
  if (!r) notFound();
  const [a, b] = r;
  const sameCity = a.city.slug === b.city.slug;

  // Who should pick which: the travelers only one side lists.
  const onlyA = a.hood.bestFor.filter((t) => !b.hood.bestFor.includes(t));
  const onlyB = b.hood.bestFor.filter((t) => !a.hood.bestFor.includes(t));
  const list = (ts: typeof onlyA) => joinList(ts.map((t) => travelerLabel(t).toLowerCase()), "and");
  const options = allNeighborhoods().map((h) => ({ value: h.key, label: h.hood.name, group: h.city.name }));

  return (
    <>
      <Trail
        links={[
          { name: "Compare", href: "/compare" },
          { name: "Neighborhoods", href: "/compare/neighborhoods" },
        ]}
        here={`${a.hood.name} or ${b.hood.name}`}
      />
      <header className="pt-6 pb-10 sm:pt-9 sm:pb-14">
        <h1 className={title}>
          {name(a, b)} or {name(b, a)}?
        </h1>
        <div className="mt-4 max-w-[38rem] space-y-1 text-[1.25rem] leading-[1.45] text-pretty sm:text-[1.375rem]">
          {onlyA.length > 0 && (
            <p>
              {a.hood.name} is the better fit for {list(onlyA)}.
            </p>
          )}
          {onlyB.length > 0 && (
            <p>
              {b.hood.name} is the better fit for {list(onlyB)}.
            </p>
          )}
          {!onlyA.length && !onlyB.length && <p>Both suit the same travelers. The feel and the price are the difference.</p>}
        </div>
      </header>

      <Sheet>
        <Part id="side-by-side" title="Side by side">
          <div className="grid gap-x-12 gap-y-12 md:grid-cols-2">
            {[a, b].map((h) => {
              const photo = hoodPhoto(h.hood.name);
              return (
                <div key={h.key}>
                  <h3 className="text-[1.5rem] leading-tight font-bold">{h.hood.name}</h3>
                  {!sameCity && <p className={`${label} mt-1 text-soft`}>{h.city.name}</p>}
                  <p className="mt-2 text-[1.0625rem] leading-relaxed text-soft">{h.hood.vibe}</p>
                  <Facts
                    className="mt-4"
                    facts={[
                      { label: "The good", value: h.hood.pros },
                      { label: "The catch", value: h.hood.cons },
                      { label: "Suits", value: h.hood.bestFor.map(travelerLabel).join(", ") },
                      { label: "Prices", value: sameCity ? hoodCost(h.hood) : `${hoodCost(h.hood)}, for ${h.city.name}` },
                    ]}
                  />
                  {photo && <Photo photo={photo} sizes="(min-width: 768px) 28rem, 100vw" shape="aspect-[3/2]" className="mt-6" />}
                </div>
              );
            })}
          </div>
        </Part>

        <Part id="more" title="Read more">
          <Rows className="max-w-[46rem]">
            <RowLink href={guidePath(a.city, "where-to-stay")} title={`Where to stay in ${a.city.name}`} />
            {!sameCity && <RowLink href={guidePath(b.city, "where-to-stay")} title={`Where to stay in ${b.city.name}`} />}
            {!sameCity && <RowLink {...pairLink(a.city.slug, b.city.slug)} />}
          </Rows>
        </Part>

        <Part id="other" title="Compare two others">
          <ComparePicker options={options} base="/compare/neighborhoods" initialA={a.key} initialB={b.key} noun="neighborhood" />
        </Part>
      </Sheet>
    </>
  );
}
