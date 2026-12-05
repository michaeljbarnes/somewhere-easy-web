import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { TRAVELER_TYPE_LABELS } from "@/lib/types";
import { guidePath } from "@/lib/content";
import { summarize } from "@/lib/ratings";
import { allNeighborhoods, hoodPairPath, hoodPairs, placePairPath, resolveHoodPair, type HoodRef } from "@/lib/compare";
import { better, CompareTable, type Row } from "@/components/CompareTable";
import { ComparePicker } from "@/components/ComparePicker";
import { Dots, Stars } from "@/components/Stars";
import { Pill } from "@/components/Chrome";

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

const priceSymbol = (h: HoodRef) => ({ EUR: "€", GBP: "£", USD: "$", JPY: "¥" })[h.city.currency ?? "USD"] ?? "$";

export default async function CompareHoods({ params }: { params: Promise<Params> }) {
  const r = resolveHoodPair((await params).pair);
  if (!r) notFound();
  const [a, b] = r;
  const sameCity = a.city.slug === b.city.slug;
  const na = name(a, b);
  const nb = name(b, a);

  const pills = (h: HoodRef) => (
    <span className="flex flex-wrap gap-1">
      {h.hood.bestFor.map((t) => (
        <Pill key={t}>{TRAVELER_TYPE_LABELS[t]}</Pill>
      ))}
    </span>
  );

  const rows: Row[] = [
    ...(sameCity ? [] : [{ label: "City", a: <Link href={guidePath(a.city)} className="text-sea underline">{a.city.name}</Link>, b: <Link href={guidePath(b.city)} className="text-sea underline">{b.city.name}</Link> }]),
    { label: "Vibe", a: a.hood.vibe, b: b.hood.vibe },
    {
      label: "Hotel prices",
      note: "fewer symbols is cheaper",
      a: priceSymbol(a).repeat(a.hood.priceLevel),
      b: priceSymbol(b).repeat(b.hood.priceLevel),
      // Only call a winner on price inside one city; across cities the scales differ.
      better: sameCity ? better(a.hood.priceLevel, b.hood.priceLevel, true) : null, // pragma: allowlist secret
    },
    { label: "Best for", a: pills(a), b: pills(b) },
    { label: "Good", a: a.hood.pros, b: b.hood.pros },
    { label: "Watch for", a: a.hood.cons, b: b.hood.cons },
  ];

  const cityRows: Row[] = sameCity
    ? []
    : (() => {
        const ra = summarize(a.city);
        const rb = summarize(b.city);
        return [
          {
            label: "City rating",
            a: ra.overall !== null ? <span className="inline-flex items-center gap-1">{ra.overall.toFixed(1)} <Stars value={ra.overall} size="text-sm" /></span> : null,
            b: rb.overall !== null ? <span className="inline-flex items-center gap-1">{rb.overall.toFixed(1)} <Stars value={rb.overall} size="text-sm" /></span> : null,
            better: better(ra.overall, rb.overall),
          },
          {
            label: "City walkability",
            a: a.city.gettingAround ? <Dots value={a.city.gettingAround.walkability} /> : null,
            b: b.city.gettingAround ? <Dots value={b.city.gettingAround.walkability} /> : null,
            better: better(a.city.gettingAround?.walkability, b.city.gettingAround?.walkability),
          },
        ];
      })();

  // Who should pick which: traveler types only one side lists.
  const onlyA = a.hood.bestFor.filter((t) => !b.hood.bestFor.includes(t));
  const onlyB = b.hood.bestFor.filter((t) => !a.hood.bestFor.includes(t));
  const list = (ts: typeof onlyA) => ts.map((t) => TRAVELER_TYPE_LABELS[t].toLowerCase()).join(", ");

  const options = allNeighborhoods().map((h) => ({ value: h.key, label: h.hood.name, group: h.city.name }));

  return (
    <div className="space-y-8">
      <div className="space-y-3">
        <nav aria-label="Breadcrumb" className="text-sm text-muted">
          <Link href="/compare" className="hover:text-sea">
            Compare
          </Link>{" "}
          /{" "}
          <Link href="/compare/neighborhoods" className="hover:text-sea">
            Neighborhoods
          </Link>
        </nav>
        <h1 className="text-3xl leading-tight sm:text-4xl md:text-5xl">
          {na} <span className="text-muted">vs</span> {nb}
        </h1>
        <div className="space-y-1 text-lg text-muted">
          {onlyA.length > 0 && <p>{a.hood.name} suits {list(onlyA)} better.</p>}
          {onlyB.length > 0 && <p>{b.hood.name} suits {list(onlyB)} better.</p>}
          {!onlyA.length && !onlyB.length && <p>Both suit the same travelers; the vibe and price are the difference.</p>}
        </div>
      </div>

      <CompareTable title="Side by side" nameA={a.hood.name} nameB={b.hood.name} rows={rows} />
      {cityRows.length > 0 && <CompareTable title="The cities" nameA={a.city.name} nameB={b.city.name} rows={cityRows} />}

      <div className="flex flex-wrap gap-3 text-sm">
        <Link href={guidePath(a.city, "where-to-stay")} className="text-sea underline">
          Where to stay in {a.city.name}
        </Link>
        {!sameCity && (
          <>
            <Link href={guidePath(b.city, "where-to-stay")} className="text-sea underline">
              Where to stay in {b.city.name}
            </Link>
            <Link href={placePairPath(a.city.slug, b.city.slug)} className="text-sea underline">
              Compare {a.city.name} and {b.city.name}
            </Link>
          </>
        )}
      </div>

      <section className="space-y-3">
        <h2 className="text-2xl">Compare other neighborhoods</h2>
        <ComparePicker options={options} base="/compare/neighborhoods" initialA={a.key} initialB={b.key} noun="neighborhood" />
      </section>
    </div>
  );
}
