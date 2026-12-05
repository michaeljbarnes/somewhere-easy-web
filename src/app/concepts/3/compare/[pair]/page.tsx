import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { RATING_LABELS, TRAVELER_TYPE_LABELS, TRAVELER_TYPES } from "@/lib/types";
import { bestMonths, MONTH_LONG } from "@/lib/content";
import { resolvePlacePair } from "@/lib/compare";
import { summarize } from "@/lib/ratings";
import { Money } from "@/components/Money";
import { FlightCell } from "@/components/CompareTravel";
import { C3ExperienceProfile } from "@/components/concepts/c3/C3AtlasVisuals";
import { C3ConciergeDock } from "@/components/concepts/c3/C3ConciergeDock";
import {
  bookAheadCount,
  compareStarters,
  conceptGuidePath,
  conceptSummary,
  cToF,
  displayCategories,
  generateConceptCompareParams,
  midDailyTotal,
  midDailyUsd,
  tripLogistics,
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
    title: `${a.name} vs ${b.name} — Atlas Folio`,
    description: `Visual Experience Profile overlay and five-decision comparison of ${a.name} and ${b.name}.`,
  };
}

function better(
  a: number | null | undefined,
  b: number | null | undefined,
  direction: "higher" | "lower" = "higher",
): "a" | "b" | null {
  if (a == null || b == null || a === b) return null;
  return direction === "lower" ? (a < b ? "a" : "b") : a > b ? "a" : "b";
}

function FolioCompareCard({
  step,
  title,
  nameA,
  nameB,
  rows,
}: {
  step: string;
  title: string;
  nameA: string;
  nameB: string;
  rows: { label: string; a: React.ReactNode; b: React.ReactNode; win?: "a" | "b" | null }[];
}) {
  const shown = rows.filter((r) => r.a !== null || r.b !== null);
  if (!shown.length) return null;
  return (
    <section className="space-y-2.5">
      <div className="flex items-baseline gap-2">
        <span className="c3-mono text-xs text-[var(--c3-accent)]">{step}</span>
        <h2 className="c3-serif text-2xl font-medium">{title}</h2>
      </div>
      <div className="overflow-hidden rounded-xl border border-[var(--c3-border)] bg-[var(--c3-surface)]">
        <div className="c3-mono grid grid-cols-2 border-b border-[var(--c3-border)] bg-[var(--c3-well)] text-[11px] uppercase tracking-wider sm:grid-cols-[170px_1fr_1fr]">
          <div className="hidden px-3.5 py-2 sm:block">Decision</div>
          <div className="px-3.5 py-2 text-[var(--c3-brass)]">{nameA}</div>
          <div className="border-l border-[var(--c3-border)] px-3.5 py-2 text-[var(--c3-accent)]">{nameB}</div>
        </div>
        {shown.map((r) => (
          <div
            key={r.label}
            className="grid grid-cols-2 border-t border-[var(--c3-border)] text-sm first:border-t-0 sm:grid-cols-[170px_1fr_1fr]"
          >
            <div className="col-span-2 bg-[var(--c3-bg)]/60 px-3.5 py-1.5 text-xs font-medium text-[var(--c3-muted)] sm:col-span-1 sm:bg-transparent sm:py-2.5">
              {r.label}
            </div>
            <div className={`min-w-0 px-3.5 py-2.5 ${r.win === "a" ? "bg-[var(--c3-brass-soft)]/70 font-medium" : ""}`}>
              {r.a ?? "—"}
            </div>
            <div
              className={`min-w-0 border-l border-[var(--c3-border)] px-3.5 py-2.5 ${
                r.win === "b" ? "bg-[var(--c3-accent-soft)]/60 font-medium" : ""
              }`}
            >
              {r.b ?? "—"}
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}

export default async function Concept3ComparePage({ params }: { params: Promise<Params> }) {
  const r = resolvePlacePair((await params).pair);
  if (!r) notFound();
  const [a, b] = r;
  const ra = summarize(a);
  const rb = summarize(b);

  const basics = [
    {
      label: "Overall rating",
      a: ra.overall !== null ? <span className="c3-mono">{ra.overall.toFixed(1)}/5</span> : null,
      b: rb.overall !== null ? <span className="c3-mono">{rb.overall.toFixed(1)}/5</span> : null,
      win: better(ra.overall, rb.overall),
    },
    { label: "Best months", a: a.months ? bestMonths(a) : null, b: b.months ? bestMonths(b) : null },
    {
      label: "Mid budget / day",
      a: midDailyTotal(a) && a.currency ? <Money amount={midDailyTotal(a)!} currency={a.currency} /> : null,
      b: midDailyTotal(b) && b.currency ? <Money amount={midDailyTotal(b)!} currency={b.currency} /> : null,
      win: better(midDailyUsd(a), midDailyUsd(b), "lower"),
    },
    { label: "Flight from you", a: <FlightCell to={a} />, b: <FlightCell to={b} /> },
    { label: "Days needed", a: a.daysNeeded ?? null, b: b.daysNeeded ?? null },
    {
      label: "Book ahead",
      a: bookAheadCount(a) ? <span className="c3-mono text-xs">{bookAheadCount(a)} timed sights</span> : null,
      b: bookAheadCount(b) ? <span className="c3-mono text-xs">{bookAheadCount(b)} timed sights</span> : null,
    },
  ];

  const logA = tripLogistics(a);
  const logB = tripLogistics(b);
  const logKeys = [...new Set([...logA.map((x) => x.key), ...logB.map((x) => x.key)])];
  const logisticsRows = logKeys.map((k) => {
    const la = logA.find((x) => x.key === k);
    const lb = logB.find((x) => x.key === k);
    return {
      label: la?.label ?? lb?.label ?? k,
      a: la ? <span className="text-xs font-normal text-[var(--c3-muted)]">{la.note}</span> : null,
      b: lb ? <span className="text-xs font-normal text-[var(--c3-muted)]">{lb.note}</span> : null,
    };
  });

  const catsA = displayCategories(ra);
  const catsB = displayCategories(rb);
  const cats = [...new Set([...catsA.map((c) => c.key), ...catsB.map((c) => c.key)])];
  const ratingRows = cats.map((k) => {
    const va = catsA.find((c) => c.key === k)?.value;
    const vb = catsB.find((c) => c.key === k)?.value;
    return {
      label: RATING_LABELS[k],
      a: va != null ? <span className="c3-mono">{va.toFixed(1)}</span> : null,
      b: vb != null ? <span className="c3-mono">{vb.toFixed(1)}</span> : null,
      win: better(va, vb),
    };
  });

  const fitRows = TRAVELER_TYPES.map((t) => ({
    label: TRAVELER_TYPE_LABELS[t],
    a: a.travelerFit?.[t] != null ? <span className="c3-mono">{a.travelerFit[t]}/5</span> : null,
    b: b.travelerFit?.[t] != null ? <span className="c3-mono">{b.travelerFit[t]}/5</span> : null,
    win: better(a.travelerFit?.[t], b.travelerFit?.[t]),
  }));

  const monthRows = MONTH_LONG.map((m, i) => {
    const ma = a.months?.[i];
    const mb = b.months?.[i];
    return {
      label: m,
      a: ma ? <span className="c3-mono text-xs">{ma.rating}/5 · {cToF(ma.highC)}°F</span> : null,
      b: mb ? <span className="c3-mono text-xs">{mb.rating}/5 · {cToF(mb.highC)}°F</span> : null,
      win: better(ma?.rating, mb?.rating),
    };
  });

  return (
    <div className="space-y-8">
      <header className="space-y-3">
        <nav aria-label="Breadcrumb" className="c3-mono text-[11px] uppercase tracking-wider text-[var(--c3-muted)]">
          <Link href="/concepts/3" className="hover:text-[var(--c3-accent)]">
            Atlas
          </Link>{" "}
          / <span className="text-[var(--c3-ink)]">Compare</span>
        </nav>
        <h1 className="c3-serif text-4xl font-normal sm:text-5xl">
          {a.name} <span className="italic text-[var(--c3-muted)]">vs</span> {b.name}
        </h1>
      </header>

      {/* Dual Experience Profile Overlay + Decision Summary */}
      <section className="grid gap-5 lg:grid-cols-[320px_1fr] lg:items-center">
        <C3ExperienceProfile primary={a} secondary={b} />
        <div className="grid gap-3 sm:grid-cols-2">
          <div className="rounded-xl border border-[var(--c3-brass)]/40 bg-[var(--c3-surface)] p-5">
            <div className="c3-mono text-[10px] uppercase tracking-widest text-[var(--c3-brass)]">Pick {a.name}</div>
            <h2 className="c3-serif mt-1 text-2xl font-medium">{a.name}</h2>
            <p className="mt-2 text-sm leading-relaxed text-[var(--c3-muted)]">{conceptSummary(a)}</p>
            <Link
              href={conceptGuidePath(3, a)}
              className="mt-4 inline-block text-xs font-medium text-[var(--c3-accent)] underline"
            >
              Open {a.name} folio →
            </Link>
          </div>
          <div className="rounded-xl border border-[var(--c3-accent)]/40 bg-[var(--c3-surface)] p-5">
            <div className="c3-mono text-[10px] uppercase tracking-widest text-[var(--c3-accent)]">Pick {b.name}</div>
            <h2 className="c3-serif mt-1 text-2xl font-medium">{b.name}</h2>
            <p className="mt-2 text-sm leading-relaxed text-[var(--c3-muted)]">{conceptSummary(b)}</p>
            <Link
              href={conceptGuidePath(3, b)}
              className="mt-4 inline-block text-xs font-medium text-[var(--c3-accent)] underline"
            >
              Open {b.name} folio →
            </Link>
          </div>
        </div>
      </section>

      <FolioCompareCard step="01" title="Core trade-offs" nameA={a.name} nameB={b.name} rows={basics} />
      <FolioCompareCard step="02" title="Practical logistics" nameA={a.name} nameB={b.name} rows={logisticsRows} />
      <FolioCompareCard step="03" title="Category ratings" nameA={a.name} nameB={b.name} rows={ratingRows} />
      <FolioCompareCard step="04" title="Who each city suits" nameA={a.name} nameB={b.name} rows={fitRows} />
      <FolioCompareCard step="05" title="Month by month" nameA={a.name} nameB={b.name} rows={monthRows} />

      <C3ConciergeDock
        destinationSlug={a.slug}
        destinationName={`${a.name} vs ${b.name}`}
        stepTitle="Head-to-head folio"
        visitedSteps={[`${a.name} vs ${b.name}`]}
        starters={compareStarters(a, b)}
      />
    </div>
  );
}
