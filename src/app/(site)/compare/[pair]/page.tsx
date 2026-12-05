import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import type { Destination } from "@/lib/types";
import { RATING_LABELS, TRAVELER_TYPE_LABELS, TRAVELER_TYPES } from "@/lib/types";
import { bestMonths, guidePath, isFullGuide, MONTH_LONG } from "@/lib/content";
import { summarize } from "@/lib/ratings";
import { convert } from "@/lib/currency";
import { comparablePlaces, hoodPairPath, placePairPath, placePairs, resolvePlacePair, slugify } from "@/lib/compare";
import { better, CompareTable, type Row } from "@/components/CompareTable";
import { ComparePicker } from "@/components/ComparePicker";
import { FlightCell } from "@/components/CompareTravel";
import { Money } from "@/components/Money";
import { AirportSelect, CurrencySelect } from "@/components/PrefControls";
import { Dots, Stars } from "@/components/Stars";
import { Pill } from "@/components/Chrome";
import { SITE_URL } from "@/lib/site";

type Params = { pair: string };

export function generateStaticParams(): Params[] {
  return placePairs().map(([a, b]) => ({ pair: `${a}-vs-${b}` }));
}

export async function generateMetadata({ params }: { params: Promise<Params> }): Promise<Metadata> {
  const r = resolvePlacePair((await params).pair);
  if (!r) return {};
  const [a, b] = r;
  const title = `${a.name} vs ${b.name}: which is better for your trip?`;
  return {
    title,
    description: `Compare ${a.name} and ${b.name} side by side: ratings, best months, costs, flight time, ease and who each suits.`,
    // One canonical order per pair, whichever way it was opened.
    alternates: { canonical: canonicalPath(a, b) },
  };
}

function canonicalPath(a: Destination, b: Destination) {
  const pair = placePairs().find(([x, y]) => (x === a.slug && y === b.slug) || (x === b.slug && y === a.slug));
  return pair ? placePairPath(pair[0], pair[1]) : placePairPath(a.slug, b.slug);
}

const midTotal = (d: Destination) => {
  const m = d.budget?.find((x) => x.tier === "Mid");
  return m ? m.stay + m.food + m.transport + m.activities : null;
};
const midUsd = (d: Destination) => {
  const t = midTotal(d);
  return t !== null && d.currency ? convert(t, d.currency, "USD") : null;
};

function score(v: number | null | undefined, max = 5) {
  if (v == null) return null;
  return (
    <span className="inline-flex flex-wrap items-center gap-x-2">
      <span>{Number.isInteger(v) ? v : v.toFixed(1)}</span>
      <Dots value={v} max={max} />
    </span>
  );
}

/** Short "pick X if" lines from the rows each side wins. */
function verdict(rows: Row[], a: Destination, b: Destination) {
  const say: Record<string, string> = {
    "Overall rating": "higher ratings",
    "Mid budget": "lower costs",
    "US advisory": "a lower advisory level",
    "Ease overall": "ease",
  };
  const wins = (side: "a" | "b") => [
    ...new Set(rows.filter((r) => r.better === side).map((r) => say[r.label] ?? r.label.toLowerCase())),
  ];
  const line = (d: Destination, w: string[]) =>
    w.length ? `Pick ${d.name} for ${w.slice(0, 4).join(", ").replace(/, ([^,]*)$/, " and $1")}.` : `${d.name} doesn't clearly win on the basics.`;
  return [line(a, wins("a")), line(b, wins("b"))];
}

export default async function ComparePlaces({ params }: { params: Promise<Params> }) {
  const r = resolvePlacePair((await params).pair);
  if (!r) notFound();
  const [a, b] = r;
  const ra = summarize(a);
  const rb = summarize(b);

  const basics: Row[] = [
    {
      label: "Overall rating",
      a: ra.overall !== null ? <span className="inline-flex items-center gap-1">{ra.overall.toFixed(1)} <Stars value={ra.overall} size="text-sm" /></span> : null,
      b: rb.overall !== null ? <span className="inline-flex items-center gap-1">{rb.overall.toFixed(1)} <Stars value={rb.overall} size="text-sm" /></span> : null,
      better: better(ra.overall, rb.overall),
    },
    { label: "Best months", a: a.months ? bestMonths(a) : null, b: b.months ? bestMonths(b) : null },
    {
      label: "Mid budget",
      note: "per person, per day",
      a: midTotal(a) !== null && a.currency ? <Money amount={midTotal(a)!} currency={a.currency} /> : null,
      b: midTotal(b) !== null && b.currency ? <Money amount={midTotal(b)!} currency={b.currency} /> : null,
      better: better(midUsd(a), midUsd(b), true), // pragma: allowlist secret
    },
    { label: "Flight from you", a: <FlightCell to={a} />, b: <FlightCell to={b} /> },
    { label: "Days needed", a: a.daysNeeded ?? null, b: b.daysNeeded ?? null },
    {
      label: "Ease overall",
      a: score(a.ease?.overall),
      b: score(b.ease?.overall),
      better: better(a.ease?.overall, b.ease?.overall),
    },
    {
      label: "US advisory",
      note: "1 is lowest",
      a: a.advisory ? `Level ${a.advisory.level}` : null,
      b: b.advisory ? `Level ${b.advisory.level}` : null,
      better: better(a.advisory?.level, b.advisory?.level, true), // pragma: allowlist secret
    },
  ];

  const cats = [...new Set([...ra.categories.map((c) => c.key), ...rb.categories.map((c) => c.key)])];
  const ratingRows: Row[] = cats.map((k) => {
    const va = ra.categories.find((c) => c.key === k)?.value;
    const vb = rb.categories.find((c) => c.key === k)?.value;
    return { label: RATING_LABELS[k], a: score(va), b: score(vb), better: better(va, vb) };
  });

  const easeKeys = [
    ["arrival", "Arrival"],
    ["gettingAround", "Getting around"],
    ["language", "Language"],
    ["safety", "Safety"],
    ["accessibility", "Accessibility"],
    ["planning", "Planning"],
  ] as const;
  const easeRows: Row[] = easeKeys.map(([k, label]) => {
    const ea = a.ease?.[k];
    const eb = b.ease?.[k];
    const cell = (e?: [number, string]) =>
      e ? (
        <>
          {score(e[0])}
          <span className="mt-0.5 block text-xs font-normal text-muted">{e[1]}</span>
        </>
      ) : null;
    return { label, a: cell(ea), b: cell(eb), better: better(ea?.[0], eb?.[0]) };
  });

  const fitRows: Row[] = TRAVELER_TYPES.map((t) => ({
    label: TRAVELER_TYPE_LABELS[t],
    a: score(a.travelerFit?.[t]),
    b: score(b.travelerFit?.[t]),
    better: better(a.travelerFit?.[t], b.travelerFit?.[t]),
  }));

  const cToF = (c: number) => Math.round((c * 9) / 5 + 32);
  const monthRows: Row[] = MONTH_LONG.map((m, i) => {
    const ma = a.months?.[i];
    const mb = b.months?.[i];
    const cell = (x?: NonNullable<Destination["months"]>[number]) =>
      x ? (
        <span className="inline-flex flex-wrap items-center gap-x-2">
          <Dots value={x.rating} />
          <span className="text-xs font-normal text-muted">{cToF(x.highC)}°F</span>
        </span>
      ) : null;
    return { label: m, a: cell(ma), b: cell(mb), better: better(ma?.rating, mb?.rating) };
  });

  const practicalRows: Row[] = [
    { label: "Walkability", a: score(a.gettingAround?.walkability), b: score(b.gettingAround?.walkability), better: better(a.gettingAround?.walkability, b.gettingAround?.walkability) },
    { label: "Language", a: a.practical?.languages ?? null, b: b.practical?.languages ?? null },
    { label: "Currency", a: a.currency ?? null, b: b.currency ?? null },
    { label: "Tipping", a: a.practical?.tipping ?? null, b: b.practical?.tipping ?? null },
    { label: "Plugs", a: a.practical?.plugs ?? null, b: b.practical?.plugs ?? null },
    { label: "Tap water", a: a.practical?.tapWater ?? null, b: b.practical?.tapWater ?? null },
  ];

  const [va, vb] = verdict([...basics, ...ratingRows, ...easeRows], a, b);
  const options = comparablePlaces().map((d) => ({ value: d.slug, label: d.name, group: isFullGuide(d) ? "Full guides" : "Coming soon" }));
  const others = comparablePlaces().filter((d) => d.slug !== a.slug && d.slug !== b.slug && isFullGuide(d));

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "WebPage",
    name: `${a.name} vs ${b.name}`,
    about: [a, b].map((d) => ({ "@type": "Place", name: d.name, url: `${SITE_URL}${guidePath(d)}` })),
  };

  return (
    <div className="space-y-8">
      <div className="space-y-3">
        <nav aria-label="Breadcrumb" className="text-sm text-muted">
          <Link href="/compare" className="hover:text-sea">
            Compare
          </Link>{" "}
          / <span className="text-ink">{a.name} vs {b.name}</span>
        </nav>
        <h1 className="text-3xl leading-tight sm:text-4xl md:text-5xl">
          {a.name} <span className="text-muted">vs</span> {b.name}
        </h1>
        <div className="space-y-1 text-lg text-muted">
          <p>{va}</p>
          <p>{vb}</p>
        </div>
        {(!isFullGuide(a) || !isFullGuide(b)) && (
          <p className="text-sm">
            <Pill tone="plain">Partial</Pill>{" "}
            {[a, b].filter((d) => !isFullGuide(d)).map((d) => d.name).join(" and ")} doesn&apos;t have a full guide yet, so
            some rows are empty.
          </p>
        )}
      </div>

      <div className="flex flex-wrap items-center gap-4">
        <AirportSelect />
        <CurrencySelect />
      </div>

      <CompareTable title="At a glance" nameA={a.name} nameB={b.name} rows={basics} />
      <CompareTable title="Ratings" nameA={a.name} nameB={b.name} rows={ratingRows} />
      <CompareTable title="How easy is it?" nameA={a.name} nameB={b.name} rows={easeRows} />
      <CompareTable title="Who it suits" nameA={a.name} nameB={b.name} rows={fitRows} />
      <CompareTable title="Month by month" nameA={a.name} nameB={b.name} rows={monthRows} />
      <CompareTable title="Practical" nameA={a.name} nameB={b.name} rows={practicalRows} />

      <div className="grid gap-3 sm:grid-cols-2">
        {[a, b].map((d) => (
          <Link key={d.slug} href={guidePath(d)} className="rounded-xl border border-line bg-card p-4 hover:border-sea">
            <span className="font-serif text-xl">Read the {d.name} guide</span>
            <span className="mt-1 block text-sm text-muted">{d.summary}</span>
          </Link>
        ))}
      </div>

      {a.neighborhoods?.length && b.neighborhoods?.length ? (
        <p>
          <Link
            href={hoodPairPath(`${a.slug}-${slugify(a.neighborhoods[0].name)}`, `${b.slug}-${slugify(b.neighborhoods[0].name)}`)}
            className="text-sea underline"
          >
            Compare neighborhoods in {a.name} and {b.name}
          </Link>
        </p>
      ) : null}

      <section className="space-y-3">
        <h2 className="text-2xl">Compare something else</h2>
        <ComparePicker options={options} base="/compare" initialA={a.slug} initialB={b.slug} noun="place" />
        {others.length > 0 && (
          <ul className="flex flex-wrap gap-2 text-sm">
            {others.map((o) => (
              <li key={o.slug}>
                <Link href={placePairPath(a.slug, o.slug)} className="block rounded-full border border-line bg-card px-3 py-1 hover:border-sea">
                  {a.name} vs {o.name}
                </Link>
              </li>
            ))}
          </ul>
        )}
      </section>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
    </div>
  );
}
