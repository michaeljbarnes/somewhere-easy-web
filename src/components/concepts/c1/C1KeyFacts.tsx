"use client";

import Link from "next/link";
import { useState } from "react";
import type { Destination } from "@/lib/types";
import { RATING_LABELS } from "@/lib/types";
import type { RatingSummary } from "@/lib/ratings";
import { airportByCode, driveTime, flightTime, formatHours, HOME_AIRPORTS } from "@/lib/geo";
import { CURRENCIES } from "@/lib/currency";
import { usePrefs } from "@/components/Prefs";
import { Money } from "@/components/Money";
import { displayCategories, midDailyTotal } from "../shared";

interface Props {
  d: Destination;
  ratings: RatingSummary;
  bestMonthsLabel: string;
  continent: string;
  reviewsHref: string;
}

export function C1KeyFacts({ d, ratings, bestMonthsLabel, continent, reviewsHref }: Props) {
  const [open, setOpen] = useState(false);
  const { airport, setAirport, currency, setCurrency } = usePrefs();
  const home = airportByCode(airport);
  const flight = flightTime(home, d);
  const drive = driveTime(home, d.coordinates, home.continent === continent);
  const mid = midDailyTotal(d);

  return (
    <section aria-label="Key facts ledger" className="space-y-3">
      {/* Ruled 5-column Almanac strip (2 cols on 320px mobile) */}
      <div className="grid grid-cols-2 border-y border-[var(--c1-rule-strong)] bg-[var(--c1-surface)] sm:grid-cols-5">
        <button
          type="button"
          onClick={() => setOpen((o) => !o)}
          aria-expanded={open}
          className="col-span-2 border-b border-[var(--c1-rule)] p-3.5 text-left transition-colors hover:bg-[var(--c1-well)]/60 sm:col-span-1 sm:border-r sm:border-b-0"
        >
          <div className="c1-mono text-[10px] uppercase tracking-wider text-[var(--c1-muted)]">Overall</div>
          <div className="c1-serif mt-1 flex items-baseline gap-1.5 text-2xl font-medium text-[var(--c1-ink)] tabular-nums">
            <span>{ratings.overall !== null ? ratings.overall.toFixed(1) : "—"}</span>
            <span className="c1-mono text-xs text-[var(--c1-muted)]">/5</span>
          </div>
          <div className="mt-0.5 text-xs font-medium text-[var(--c1-teal)]">
            {ratings.count} reviews · {open ? "Hide" : "Breakdown"}
          </div>
        </button>

        <div className="border-r border-b border-[var(--c1-rule)] p-3.5 sm:border-b-0">
          <div className="c1-mono text-[10px] uppercase tracking-wider text-[var(--c1-muted)]">Best months</div>
          <div className="c1-serif mt-1 text-lg font-medium leading-snug text-[var(--c1-ink)]">{bestMonthsLabel}</div>
          <div className="mt-0.5 text-xs text-[var(--c1-muted)]">Weather + crowds</div>
        </div>

        <div className="border-b border-[var(--c1-rule)] p-3.5 sm:border-r sm:border-b-0">
          <div className="c1-mono text-[10px] uppercase tracking-wider text-[var(--c1-muted)]">Mid budget</div>
          <div className="c1-serif mt-1 text-lg font-medium leading-snug text-[var(--c1-ink)] tabular-nums">
            {mid !== null && d.currency ? <Money amount={mid} currency={d.currency} /> : "—"}
          </div>
          <div className="mt-0.5 text-xs text-[var(--c1-muted)]">Per person / day</div>
        </div>

        <div className="border-r border-[var(--c1-rule)] p-3.5">
          <div className="c1-mono text-[10px] uppercase tracking-wider text-[var(--c1-muted)]">
            From {home.code}
          </div>
          <div className="c1-serif mt-1 text-lg font-medium leading-snug text-[var(--c1-ink)] tabular-nums">
            {flight.hours === 0 ? "Here" : `${flight.known ? "" : "~"}${formatHours(flight.hours)}`}
          </div>
          <div className="mt-0.5 text-xs text-[var(--c1-muted)]">
            {drive !== null
              ? `or ~${formatHours(drive)} drive`
              : flight.known
                ? "Direct flight"
                : "Est., 1 stop"}
          </div>
        </div>

        <div className="p-3.5">
          <div className="c1-mono text-[10px] uppercase tracking-wider text-[var(--c1-muted)]">Days needed</div>
          <div className="c1-serif mt-1 text-lg font-medium leading-snug text-[var(--c1-ink)]">
            {d.daysNeeded ?? "Varies"}
          </div>
          <div className="mt-0.5 text-xs text-[var(--c1-muted)]">Unrushed pace</div>
        </div>
      </div>

      {/* Mobile/tablet controls (desktop puts them in the margin ledger too) */}
      <div className="flex flex-wrap items-center gap-3 text-xs text-[var(--c1-muted)] lg:hidden">
        <label className="inline-flex items-center gap-1.5">
          <span className="c1-mono uppercase">From</span>
          <select
            aria-label="Your home airport"
            value={airport}
            onChange={(e) => setAirport(e.target.value)}
            className="border border-[var(--c1-rule-strong)] bg-[var(--c1-surface)] px-2 py-1 text-xs text-[var(--c1-ink)]"
          >
            {HOME_AIRPORTS.map((a) => (
              <option key={a.code} value={a.code}>
                {a.city} ({a.code})
              </option>
            ))}
          </select>
        </label>
        <label className="inline-flex items-center gap-1.5">
          <span className="c1-mono uppercase">Currency</span>
          <select
            aria-label="Display currency"
            value={currency ?? ""}
            onChange={(e) => setCurrency(e.target.value || null)}
            className="border border-[var(--c1-rule-strong)] bg-[var(--c1-surface)] px-2 py-1 text-xs text-[var(--c1-ink)]"
          >
            <option value="">{d.currency ? `Local (${d.currency})` : "Local"}</option>
            {CURRENCIES.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        </label>
      </div>

      {/* Expandable rating ledger */}
      {open && displayCategories(ratings).length > 0 && (
        <div className="border border-[var(--c1-rule)] bg-[var(--c1-surface)] p-4">
          <div className="mb-3 flex flex-wrap items-baseline justify-between gap-2 border-b border-[var(--c1-rule)] pb-2">
            <h2 className="c1-serif text-lg font-medium">Category ratings</h2>
            <span className="c1-mono text-xs text-[var(--c1-muted)]">
              Experts {ratings.expertOverall?.toFixed(1) ?? "n/a"} · Travelers{" "}
              {ratings.travelerOverall?.toFixed(1) ?? "n/a"} ({ratings.travelerCount})
            </span>
          </div>
          <ul className="grid gap-x-8 gap-y-2 sm:grid-cols-2">
            {displayCategories(ratings).map((c) => (
              <li key={c.key} className="flex items-center gap-3 text-xs">
                <span className="w-28 shrink-0 text-[var(--c1-muted)]">{RATING_LABELS[c.key]}</span>
                <span className="h-1.5 flex-1 bg-[var(--c1-well)]">
                  <span
                    className="block h-full bg-[var(--c1-teal)]"
                    style={{ width: `${(c.value / 5) * 100}%` }}
                  />
                </span>
                <span className="c1-mono w-7 text-right font-medium text-[var(--c1-ink)]">{c.value.toFixed(1)}</span>
              </li>
            ))}
          </ul>
          <Link href={reviewsHref} className="mt-3 inline-block text-xs font-medium text-[var(--c1-accent)] underline">
            Read all expert &amp; traveler reviews →
          </Link>
        </div>
      )}
    </section>
  );
}
