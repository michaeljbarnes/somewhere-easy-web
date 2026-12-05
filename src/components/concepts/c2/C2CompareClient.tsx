"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import type { Destination } from "@/lib/types";
import { RATING_LABELS, TRAVELER_TYPE_LABELS, TRAVELER_TYPES } from "@/lib/types";
import { bestMonths, MONTH_LONG } from "@/lib/content";
import type { RatingSummary } from "@/lib/ratings";
import { Money } from "@/components/Money";
import { FlightCell } from "@/components/CompareTravel";
import { C2LensBar } from "./C2Shell";
import { useC2Brief } from "./C2BriefContext";
import { C2Meter } from "./C2GuideViews";
import {
  bookAheadCount,
  conceptComparePath,
  conceptGuidePath,
  conceptSummary,
  cToF,
  displayCategories,
  midDailyTotal,
  midDailyUsd,
  tripLogistics,
} from "../shared";

function better(
  a: number | null | undefined,
  b: number | null | undefined,
  direction: "higher" | "lower" = "higher",
): "a" | "b" | null {
  if (a == null || b == null || a === b) return null;
  return direction === "lower" ? (a < b ? "a" : "b") : a > b ? "a" : "b";
}

function CompareBlock({
  title,
  nameA,
  nameB,
  rows,
}: {
  title: string;
  nameA: string;
  nameB: string;
  rows: { label: string; a: React.ReactNode; b: React.ReactNode; win?: "a" | "b" | null; emphasis?: "lens" }[];
}) {
  const shown = rows.filter((r) => r.a !== null || r.b !== null);
  if (!shown.length) return null;
  return (
    <section className="space-y-2.5">
      <h2 className="text-xl font-semibold">{title}</h2>
      <div className="overflow-hidden rounded-2xl border border-[var(--c2-border)] bg-[var(--c2-surface)]">
        <div className="grid grid-cols-2 border-b border-[var(--c2-border)] bg-[var(--c2-well)] text-xs font-semibold sm:grid-cols-[180px_1fr_1fr]">
          <div className="hidden px-4 py-2.5 sm:block">Factor</div>
          <div className="px-4 py-2.5">{nameA}</div>
          <div className="border-l border-[var(--c2-border)] px-4 py-2.5">{nameB}</div>
        </div>
        {shown.map((r) => (
          <div
            key={r.label}
            className={`grid grid-cols-2 border-t border-[var(--c2-border)] text-sm first:border-t-0 sm:grid-cols-[180px_1fr_1fr] ${
              r.emphasis === "lens" ? "ring-1 ring-inset ring-[var(--c2-accent)]/40" : ""
            }`}
          >
            <div className="col-span-2 bg-[var(--c2-bg)]/60 px-4 py-1.5 text-xs font-semibold text-[var(--c2-muted)] sm:col-span-1 sm:bg-transparent sm:py-3">
              {r.label}
              {r.emphasis === "lens" && (
                <span className="ml-1.5 rounded-full bg-[var(--c2-accent)] px-1.5 py-0.5 text-[10px] text-white">
                  Your lens
                </span>
              )}
            </div>
            <div className={`min-w-0 px-4 py-2.5 ${r.win === "a" ? "bg-[var(--c2-accent-soft)]/55 font-semibold" : ""}`}>
              {r.a ?? "—"}
            </div>
            <div
              className={`min-w-0 border-l border-[var(--c2-border)] px-4 py-2.5 ${
                r.win === "b" ? "bg-[var(--c2-accent-soft)]/55 font-semibold" : ""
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

export function C2CompareClient({
  a,
  b,
  ra,
  rb,
  options,
}: {
  a: Destination;
  b: Destination;
  ra: RatingSummary;
  rb: RatingSummary;
  options: { slug: string; name: string }[];
}) {
  const { traveler, month, openDrawer, setPageDestination } = useC2Brief();
  const router = useRouter();
  const [pickA, setPickA] = useState(a.slug);
  const [pickB, setPickB] = useState(b.slug);

  useEffect(() => {
    setPageDestination({ slug: a.slug, name: `${a.name} vs ${b.name}` });
  }, [a.slug, a.name, b.name, setPageDestination]);

  const fitA = a.travelerFit?.[traveler] ?? 3;
  const fitB = b.travelerFit?.[traveler] ?? 3;
  const monthA = month !== null && a.months ? a.months[month] : null;
  const monthB = month !== null && b.months ? b.months[month] : null;

  const scoreA = fitA * 2 + (monthA?.rating ?? 3) + (ra.overall ?? 4);
  const scoreB = fitB * 2 + (monthB?.rating ?? 3) + (rb.overall ?? 4);
  const leader = scoreA > scoreB ? a : scoreB > scoreA ? b : null;

  const headline = leader
    ? `For ${TRAVELER_TYPE_LABELS[traveler].toLowerCase()}${month !== null ? ` in ${MONTH_LONG[month]}` : ""}, ${leader.name} edges ahead.`
    : `${a.name} and ${b.name} are evenly matched for ${TRAVELER_TYPE_LABELS[traveler].toLowerCase()}.`;

  const subline =
    leader === b
      ? `${b.name} leads on ${fitB > fitA ? `${TRAVELER_TYPE_LABELS[traveler].toLowerCase()} fit (${fitB} vs ${fitA})` : "overall rating"}${monthA && monthB && monthB.rating > monthA.rating ? ` and ${MONTH_LONG[month!]} weather (${monthB.rating}/5 vs ${monthA.rating}/5)` : ""}. ${a.name} wins on lower daily budget and food — ask the planner to map either itinerary.`
      : leader === a
        ? `${a.name} leads on ${monthA && monthB && monthA.rating > monthB.rating ? `${MONTH_LONG[month!]} weather (${monthA.rating}/5 vs ${monthB.rating}/5)` : "traveler fit and daily value"}. ${b.name} still wins on shorter East Coast flights and free major museums.`
        : `Choose ${a.name} for lower daily budget and food; choose ${b.name} for free major museums and shorter East Coast flights.`;

  const basics = [
    {
      label: `${TRAVELER_TYPE_LABELS[traveler]} fit`,
      a: <span className="inline-flex items-center gap-2"><C2Meter value={fitA} /><span className="c2-mono text-xs">{fitA}/5</span></span>,
      b: <span className="inline-flex items-center gap-2"><C2Meter value={fitB} /><span className="c2-mono text-xs">{fitB}/5</span></span>,
      win: better(fitA, fitB),
      emphasis: "lens" as const,
    },
    ...(month !== null && (monthA || monthB)
      ? [
          {
            label: `${MONTH_LONG[month]} weather & crowds`,
            a: monthA ? <span className="c2-mono text-xs">{monthA.rating}/5 · {cToF(monthA.highC)}°F · Crowds {monthA.crowds}/5</span> : null,
            b: monthB ? <span className="c2-mono text-xs">{monthB.rating}/5 · {cToF(monthB.highC)}°F · Crowds {monthB.crowds}/5</span> : null,
            win: better(monthA?.rating, monthB?.rating),
            emphasis: "lens" as const,
          },
        ]
      : []),
    {
      label: "Overall rating",
      a: ra.overall !== null ? <span className="c2-mono">{ra.overall.toFixed(1)}/5</span> : null,
      b: rb.overall !== null ? <span className="c2-mono">{rb.overall.toFixed(1)}/5</span> : null,
      win: better(ra.overall, rb.overall),
    },
    {
      label: "Mid budget (per day)",
      a: midDailyTotal(a) && a.currency ? <Money amount={midDailyTotal(a)!} currency={a.currency} /> : null,
      b: midDailyTotal(b) && b.currency ? <Money amount={midDailyTotal(b)!} currency={b.currency} /> : null,
      win: better(midDailyUsd(a), midDailyUsd(b), "lower"),
    },
    { label: "Flight from you", a: <FlightCell to={a} />, b: <FlightCell to={b} /> },
    { label: "Best months", a: a.months ? bestMonths(a) : null, b: b.months ? bestMonths(b) : null },
    { label: "Days needed", a: a.daysNeeded ?? null, b: b.daysNeeded ?? null },
    {
      label: "Book ahead",
      a: bookAheadCount(a) ? <span className="c2-mono text-xs">{bookAheadCount(a)} timed sights</span> : null,
      b: bookAheadCount(b) ? <span className="c2-mono text-xs">{bookAheadCount(b)} timed sights</span> : null,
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
      a: la ? <span className="text-xs font-normal text-[var(--c2-muted)]">{la.note}</span> : null,
      b: lb ? <span className="text-xs font-normal text-[var(--c2-muted)]">{lb.note}</span> : null,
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
      a: va != null ? <span className="c2-mono">{va.toFixed(1)}</span> : null,
      b: vb != null ? <span className="c2-mono">{vb.toFixed(1)}</span> : null,
      win: better(va, vb),
    };
  });

  const fitRows = TRAVELER_TYPES.map((t) => ({
    label: TRAVELER_TYPE_LABELS[t],
    a: a.travelerFit?.[t] != null ? <span className="c2-mono">{a.travelerFit[t]}/5</span> : null,
    b: b.travelerFit?.[t] != null ? <span className="c2-mono">{b.travelerFit[t]}/5</span> : null,
    win: better(a.travelerFit?.[t], b.travelerFit?.[t]),
    emphasis: t === traveler ? ("lens" as const) : undefined,
  }));

  return (
    <div className="space-y-6">
      <C2LensBar />

      {/* Live Trip-Brief Recommendation */}
      <div className="rounded-2xl border border-[var(--c2-accent)]/35 bg-[var(--c2-accent-soft)]/70 p-5">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="max-w-2xl space-y-1.5">
            <span className="inline-block rounded-full bg-[var(--c2-accent)] px-2.5 py-0.5 text-[11px] font-semibold text-white">
              Matched to your brief
            </span>
            <p className="c2-editorial text-2xl text-[var(--c2-ink)] sm:text-3xl">{headline}</p>
            <p className="text-sm leading-relaxed text-[var(--c2-ink)]/85">{subline}</p>
          </div>
          <button
            type="button"
            onClick={() =>
              openDrawer(
                { slug: a.slug, name: `${a.name} vs ${b.name}` },
                `Help me decide between ${a.name} and ${b.name} for ${TRAVELER_TYPE_LABELS[traveler].toLowerCase()}${month !== null ? ` in ${MONTH_LONG[month]}` : ""}.`,
              )
            }
            className="rounded-xl bg-[var(--c2-ink)] px-4 py-2.5 text-xs font-semibold text-white hover:bg-[var(--c2-accent)]"
          >
            Ask planner to break the tie →
          </button>
        </div>
      </div>

      <CompareBlock title="Your profile & essentials" nameA={a.name} nameB={b.name} rows={basics} />
      <CompareBlock title="Logistics side by side" nameA={a.name} nameB={b.name} rows={logisticsRows} />
      <CompareBlock title="Ratings" nameA={a.name} nameB={b.name} rows={ratingRows} />
      <CompareBlock title="All traveler profiles" nameA={a.name} nameB={b.name} rows={fitRows} />

      {/* Switch pair + jump to full guides */}
      <div className="grid gap-3 sm:grid-cols-2">
        {[a, b].map((d) => (
          <Link
            key={d.slug}
            href={conceptGuidePath(2, d)}
            className="rounded-2xl border border-[var(--c2-border)] bg-[var(--c2-surface)] p-4 hover:border-[var(--c2-accent)]"
          >
            <span className="text-base font-bold text-[var(--c2-ink)]">Open {d.name} guide →</span>
            <span className="mt-1 block text-xs text-[var(--c2-muted)]">{conceptSummary(d)}</span>
          </Link>
        ))}
      </div>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          if (pickA !== pickB) router.push(conceptComparePath(2, pickA, pickB));
        }}
        className="flex flex-wrap items-end gap-2 rounded-2xl border border-[var(--c2-border)] bg-[var(--c2-surface)] p-4"
      >
        <label className="min-w-0 flex-1 space-y-1 text-xs">
          <span className="text-[var(--c2-muted)]">Compare</span>
          <select
            value={pickA}
            onChange={(e) => setPickA(e.target.value)}
            className="w-full rounded-lg border border-[var(--c2-border)] bg-[var(--c2-bg)] px-2.5 py-2 text-sm"
          >
            {options.map((o) => (
              <option key={o.slug} value={o.slug}>
                {o.name}
              </option>
            ))}
          </select>
        </label>
        <span className="pb-2 text-xs text-[var(--c2-muted)]">vs</span>
        <label className="min-w-0 flex-1 space-y-1 text-xs">
          <span className="text-[var(--c2-muted)]">With</span>
          <select
            value={pickB}
            onChange={(e) => setPickB(e.target.value)}
            className="w-full rounded-lg border border-[var(--c2-border)] bg-[var(--c2-bg)] px-2.5 py-2 text-sm"
          >
            {options.map((o) => (
              <option key={o.slug} value={o.slug}>
                {o.name}
              </option>
            ))}
          </select>
        </label>
        <button
          type="submit"
          disabled={pickA === pickB}
          className="rounded-xl bg-[var(--c2-accent)] px-4 py-2 text-sm font-semibold text-white disabled:opacity-40"
        >
          Go
        </button>
      </form>
    </div>
  );
}
