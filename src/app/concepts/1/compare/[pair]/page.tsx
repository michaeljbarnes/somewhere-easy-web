import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import type { Destination } from "@/lib/types";
import { RATING_LABELS, TRAVELER_TYPE_LABELS, TRAVELER_TYPES } from "@/lib/types";
import { bestMonths, isFullGuide, MONTH_LONG } from "@/lib/content";
import { summarize } from "@/lib/ratings";
import { comparablePlaces, resolvePlacePair } from "@/lib/compare";
import { Money } from "@/components/Money";
import { FlightCell } from "@/components/CompareTravel";
import { C1DeskLayout } from "@/components/concepts/c1/C1Desk";
import { C1PairSwitcher } from "@/components/concepts/c1/C1CompareView";
import { C1Pips } from "@/components/concepts/c1/C1Visuals";
import {
  compareStarters,
  conceptGuidePath,
  cToF,
  generateConceptCompareParams,
  midDailyTotal,
  midDailyUsd,
} from "@/components/concepts/shared";

type Params = { pair: string };

export function generateStaticParams(): Params[] {
  return generateConceptCompareParams();
}

export async function generateMetadata({ params }: { params: Promise<Params> }): Promise<Metadata> {
  const r = resolvePlacePair((await params).pair);
  if (!r) return {};
  const [a, b] = r;
  return {
    title: `${a.name} vs ${b.name} — The Dispatch`,
    description: `Side-by-side broadsheet scorecard comparing ${a.name} and ${b.name}.`,
  };
}

interface LedgerRow {
  label: string;
  a: React.ReactNode;
  b: React.ReactNode;
  win?: "a" | "b" | null;
  note?: string;
}

function better(
  a: number | null | undefined,
  b: number | null | undefined,
  direction: "higher" | "lower" = "higher",
): "a" | "b" | null {
  if (a == null || b == null || a === b) return null;
  return direction === "lower" ? (a < b ? "a" : "b") : a > b ? "a" : "b";
}

function BroadsheetScorecard({
  index,
  title,
  nameA,
  nameB,
  rows,
}: {
  index: string;
  title: string;
  nameA: string;
  nameB: string;
  rows: LedgerRow[];
}) {
  const shown = rows.filter((r) => r.a !== null || r.b !== null);
  if (!shown.length) return null;
  return (
    <section className="space-y-3 border-t border-[var(--c1-rule-strong)] pt-5">
      <div className="flex items-baseline gap-2.5">
        <span className="c1-mono text-xs text-[var(--c1-accent)]">{index}</span>
        <h2 className="c1-serif text-2xl font-medium">{title}</h2>
      </div>
      <div className="border border-[var(--c1-rule)] bg-[var(--c1-surface)]">
        <div className="c1-mono grid grid-cols-2 border-b border-[var(--c1-rule-strong)] bg-[var(--c1-well)]/70 text-[11px] font-medium uppercase tracking-wider text-[var(--c1-ink)] sm:grid-cols-[150px_1fr_1fr]">
          <div className="hidden px-3 py-2 sm:block">Measure</div>
          <div className="px-3 py-2">{nameA}</div>
          <div className="border-l border-[var(--c1-rule)] px-3 py-2">{nameB}</div>
        </div>
        {shown.map((r) => (
          <div
            key={r.label}
            className="grid grid-cols-2 border-t border-[var(--c1-rule)] text-sm first:border-t-0 sm:grid-cols-[150px_1fr_1fr]"
          >
            <div className="col-span-2 bg-[var(--c1-bg)]/50 px-3 py-1.5 text-xs font-medium text-[var(--c1-muted)] sm:col-span-1 sm:bg-transparent sm:py-2.5">
              <span>{r.label}</span>
              {r.note && <span className="block text-[11px] font-normal text-[var(--c1-muted)]">{r.note}</span>}
            </div>
            <div
              className={`min-w-0 px-3 py-2.5 ${
                r.win === "a" ? "bg-[var(--c1-teal-soft)]/50 font-medium text-[var(--c1-ink)]" : ""
              }`}
            >
              {r.win === "a" && (
                <span aria-hidden className="mr-1.5 text-[var(--c1-teal)]">
                  ●
                </span>
              )}
              {r.a ?? "—"}
            </div>
            <div
              className={`min-w-0 border-l border-[var(--c1-rule)] px-3 py-2.5 ${
                r.win === "b" ? "bg-[var(--c1-teal-soft)]/50 font-medium text-[var(--c1-ink)]" : ""
              }`}
            >
              {r.win === "b" && (
                <span aria-hidden className="mr-1.5 text-[var(--c1-teal)]">
                  ●
                </span>
              )}
              {r.b ?? "—"}
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}

function shortVerdict(rows: LedgerRow[], a: Destination, b: Destination) {
  const normalize = (label: string) => {
    const l = label.toLowerCase();
    if (l === "ease overall") return "ease";
    if (l === "mid budget") return "lower daily cost";
    return l;
  };
  const wins = (side: "a" | "b") =>
    [...new Set(rows.filter((r) => r.win === side).map((r) => normalize(r.label)))].slice(0, 4);
  const fmt = (list: string[]) => list.join(", ").replace(/, ([^,]*)$/, " and $1");
  return {
    a: wins("a").length ? `Leads on ${fmt(wins("a"))}.` : "Tied across core basics.",
    b: wins("b").length ? `Leads on ${fmt(wins("b"))}.` : "Tied across core basics.",
  };
}

export default async function Concept1ComparePage({ params }: { params: Promise<Params> }) {
  const r = resolvePlacePair((await params).pair);
  if (!r) notFound();
  const [a, b] = r;
  const ra = summarize(a);
  const rb = summarize(b);

  const basics: LedgerRow[] = [
    {
      label: "Overall rating",
      a: ra.overall !== null ? <span className="c1-mono">{ra.overall.toFixed(1)}/5</span> : null,
      b: rb.overall !== null ? <span className="c1-mono">{rb.overall.toFixed(1)}/5</span> : null,
      win: better(ra.overall, rb.overall),
    },
    {
      label: "Ease overall",
      a: a.ease ? (
        <span className="inline-flex items-center gap-2">
          <C1Pips value={a.ease.overall} />
          <span className="c1-mono text-xs">{a.ease.overall}/5</span>
        </span>
      ) : null,
      b: b.ease ? (
        <span className="inline-flex items-center gap-2">
          <C1Pips value={b.ease.overall} />
          <span className="c1-mono text-xs">{b.ease.overall}/5</span>
        </span>
      ) : null,
      win: better(a.ease?.overall, b.ease?.overall),
    },
    { label: "Best months", a: a.months ? bestMonths(a) : null, b: b.months ? bestMonths(b) : null },
    {
      label: "Mid budget",
      note: "per person / day",
      a: midDailyTotal(a) !== null && a.currency ? <Money amount={midDailyTotal(a)!} currency={a.currency} /> : null,
      b: midDailyTotal(b) !== null && b.currency ? <Money amount={midDailyTotal(b)!} currency={b.currency} /> : null,
      win: better(midDailyUsd(a), midDailyUsd(b), "lower"),
    },
    { label: "Flight from you", a: <FlightCell to={a} />, b: <FlightCell to={b} /> },
    { label: "Days needed", a: a.daysNeeded ?? null, b: b.daysNeeded ?? null },
  ];

  const easeKeys = [
    ["arrival", "Arrival"],
    ["gettingAround", "Getting around"],
    ["language", "Language"],
    ["safety", "Safety"],
    ["accessibility", "Accessibility"],
    ["planning", "Planning"],
  ] as const;
  const easeRows: LedgerRow[] = easeKeys.map(([k, label]) => {
    const ea = a.ease?.[k];
    const eb = b.ease?.[k];
    return {
      label,
      a: ea ? (
        <div>
          <span className="c1-mono text-xs">{ea[0]}/5</span>
          <span className="mt-0.5 block text-xs font-normal text-[var(--c1-muted)]">{ea[1]}</span>
        </div>
      ) : null,
      b: eb ? (
        <div>
          <span className="c1-mono text-xs">{eb[0]}/5</span>
          <span className="mt-0.5 block text-xs font-normal text-[var(--c1-muted)]">{eb[1]}</span>
        </div>
      ) : null,
      win: better(ea?.[0], eb?.[0]),
    };
  });

  const cats = [...new Set([...ra.categories.map((c) => c.key), ...rb.categories.map((c) => c.key)])];
  const ratingRows: LedgerRow[] = cats.map((k) => {
    const va = ra.categories.find((c) => c.key === k)?.value;
    const vb = rb.categories.find((c) => c.key === k)?.value;
    return {
      label: RATING_LABELS[k],
      a: va != null ? <span className="c1-mono">{va.toFixed(1)}</span> : null,
      b: vb != null ? <span className="c1-mono">{vb.toFixed(1)}</span> : null,
      win: better(va, vb),
    };
  });

  const fitRows: LedgerRow[] = TRAVELER_TYPES.map((t) => ({
    label: TRAVELER_TYPE_LABELS[t],
    a: a.travelerFit?.[t] != null ? <span className="c1-mono">{a.travelerFit[t]}/5</span> : null,
    b: b.travelerFit?.[t] != null ? <span className="c1-mono">{b.travelerFit[t]}/5</span> : null,
    win: better(a.travelerFit?.[t], b.travelerFit?.[t]),
  }));

  const monthRows: LedgerRow[] = MONTH_LONG.map((m, i) => {
    const ma = a.months?.[i];
    const mb = b.months?.[i];
    return {
      label: m,
      a: ma ? (
        <span className="c1-mono text-xs">
          {ma.rating}/5 · {cToF(ma.highC)}°F
        </span>
      ) : null,
      b: mb ? (
        <span className="c1-mono text-xs">
          {mb.rating}/5 · {cToF(mb.highC)}°F
        </span>
      ) : null,
      win: better(ma?.rating, mb?.rating),
    };
  });

  const verdict = shortVerdict([...basics, ...ratingRows, ...easeRows], a, b);
  const options = comparablePlaces().map((d) => ({ slug: d.slug, name: d.name }));

  return (
    <C1DeskLayout
      destinationSlug={a.slug}
      destinationName={`${a.name} vs ${b.name}`}
      sectionLabel="Comparison scorecard"
      localCurrency={a.currency}
      starters={compareStarters(a, b)}
    >
      <header className="space-y-4">
        <nav aria-label="Breadcrumb" className="c1-mono text-[11px] uppercase tracking-wider text-[var(--c1-muted)]">
          <Link href="/concepts/1" className="hover:text-[var(--c1-accent)]">
            Almanac
          </Link>{" "}
          / <span className="text-[var(--c1-ink)]">Compare</span>
        </nav>

        <h1 className="c1-serif text-4xl font-normal leading-tight sm:text-5xl">
          {a.name} <span className="italic text-[var(--c1-muted)]">vs</span> {b.name}
        </h1>

        {/* Split Bottom Line Verdict */}
        <div className="grid gap-3 border-y border-[var(--c1-rule-strong)] bg-[var(--c1-surface)] p-4 sm:grid-cols-2">
          <div>
            <div className="c1-mono text-[10px] uppercase tracking-widest text-[var(--c1-accent)]">
              Choose {a.name}
            </div>
            <p className="mt-1 text-sm leading-relaxed text-[var(--c1-ink)]">{verdict.a}</p>
            <p className="mt-1 text-xs text-[var(--c1-muted)]">{a.summary}</p>
          </div>
          <div className="border-t border-[var(--c1-rule)] pt-3 sm:border-t-0 sm:border-l sm:pt-0 sm:pl-4">
            <div className="c1-mono text-[10px] uppercase tracking-widest text-[var(--c1-teal-ink)]">
              Choose {b.name}
            </div>
            <p className="mt-1 text-sm leading-relaxed text-[var(--c1-ink)]">{verdict.b}</p>
            <p className="mt-1 text-xs text-[var(--c1-muted)]">{b.summary}</p>
          </div>
        </div>

        {(!isFullGuide(a) || !isFullGuide(b)) && (
          <p className="text-xs text-[var(--c1-muted)]">
            Note: one destination is still in preview, so partial rows show &ldquo;—&rdquo;.
          </p>
        )}
      </header>

      <BroadsheetScorecard index="01" title="At a glance" nameA={a.name} nameB={b.name} rows={basics} />
      <BroadsheetScorecard index="02" title="How easy is each trip?" nameA={a.name} nameB={b.name} rows={easeRows} />
      <BroadsheetScorecard index="03" title="Category ratings" nameA={a.name} nameB={b.name} rows={ratingRows} />
      <BroadsheetScorecard index="04" title="Who each city fits" nameA={a.name} nameB={b.name} rows={fitRows} />
      <BroadsheetScorecard index="05" title="Month by month" nameA={a.name} nameB={b.name} rows={monthRows} />

      {/* Next step: dive into either full guide or swap pair */}
      <section className="space-y-4 border-t border-[var(--c1-rule-strong)] pt-6">
        <h2 className="c1-serif text-2xl font-medium">Read the full guides</h2>
        <div className="grid gap-3 sm:grid-cols-2">
          {[a, b].map((d) => (
            <Link
              key={d.slug}
              href={conceptGuidePath(1, d)}
              className="border border-[var(--c1-rule)] bg-[var(--c1-surface)] p-4 hover:border-[var(--c1-accent)]"
            >
              <span className="c1-serif text-xl font-medium">{d.name} guide →</span>
              <span className="mt-1 block text-xs text-[var(--c1-muted)]">{d.summary}</span>
            </Link>
          ))}
        </div>
        <C1PairSwitcher options={options} initialA={a.slug} initialB={b.slug} />
      </section>
    </C1DeskLayout>
  );
}
