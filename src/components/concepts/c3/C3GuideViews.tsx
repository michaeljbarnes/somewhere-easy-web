"use client";

import Link from "next/link";
import { useState } from "react";
import type { Destination, TabKey } from "@/lib/types";
import { RATING_LABELS, TRAVELER_TYPE_LABELS } from "@/lib/types";
import { bestMonths, getDestination, MONTH_LONG, MONTH_NAMES, placeById, placesFor } from "@/lib/content";
import type { RatingSummary } from "@/lib/ratings";
import { airportByCode, driveTime, flightTime, formatHours, HOME_AIRPORTS } from "@/lib/geo";
import { CURRENCIES } from "@/lib/currency";
import { usePrefs } from "@/components/Prefs";
import { Money } from "@/components/Money";
import { C3EaseCompass, C3NeighborhoodMap } from "./C3AtlasVisuals";
import { conceptComparePath, conceptGuidePath, conceptSignupPath, cToF, currencySym, easeItems, midDailyTotal } from "../shared";

export function C3FolioMetrics({
  d,
  ratings,
  continent,
  reviewsHref,
}: {
  d: Destination;
  ratings: RatingSummary;
  continent: string;
  reviewsHref: string;
}) {
  const { airport, setAirport, currency, setCurrency } = usePrefs();
  const [open, setOpen] = useState(false);
  const home = airportByCode(airport);
  const flight = flightTime(home, d);
  const drive = driveTime(home, d.coordinates, home.continent === continent);
  const mid = midDailyTotal(d);

  return (
    <section aria-label="Decision metrics" className="space-y-3">
      <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-5">
        <button
          type="button"
          onClick={() => setOpen((o) => !o)}
          aria-expanded={open}
          className="col-span-2 rounded-xl border border-[var(--c3-border)] bg-[var(--c3-surface)] p-3.5 text-left hover:border-[var(--c3-accent)] sm:col-span-1"
        >
          <div className="c3-mono text-[10px] uppercase tracking-wider text-[var(--c3-muted)]">Overall</div>
          <div className="c3-serif mt-1 text-2xl font-medium tabular-nums">
            {ratings.overall?.toFixed(1) ?? "—"} <span className="c3-mono text-xs text-[var(--c3-muted)]">/5</span>
          </div>
          <div className="mt-0.5 text-xs text-[var(--c3-accent)]">
            {ratings.count} reviews · {open ? "Hide" : "Detail"}
          </div>
        </button>

        <div className="rounded-xl border border-[var(--c3-border)] bg-[var(--c3-surface)] p-3.5">
          <div className="c3-mono text-[10px] uppercase tracking-wider text-[var(--c3-muted)]">Best window</div>
          <div className="c3-serif mt-1 text-lg font-medium leading-snug">{bestMonths(d)}</div>
          <div className="mt-0.5 text-xs text-[var(--c3-muted)]">{d.daysNeeded ?? "3 to 4"} days</div>
        </div>

        <div className="rounded-xl border border-[var(--c3-border)] bg-[var(--c3-surface)] p-3.5">
          <div className="c3-mono text-[10px] uppercase tracking-wider text-[var(--c3-muted)]">Mid daily cost</div>
          <div className="c3-serif mt-1 text-lg font-medium tabular-nums">
            {mid && d.currency ? <Money amount={mid} currency={d.currency} /> : "—"}
          </div>
          <div className="mt-0.5 text-xs text-[var(--c3-muted)]">Per person</div>
        </div>

        <div className="rounded-xl border border-[var(--c3-border)] bg-[var(--c3-surface)] p-3.5">
          <div className="c3-mono text-[10px] uppercase tracking-wider text-[var(--c3-muted)]">From {home.code}</div>
          <div className="c3-serif mt-1 text-lg font-medium tabular-nums">
            {flight.hours === 0 ? "Local" : `${flight.known ? "" : "~"}${formatHours(flight.hours)}`}
          </div>
          <div className="mt-0.5 text-xs text-[var(--c3-muted)]">
            {drive !== null ? `~${formatHours(drive)} drive` : flight.known ? "Direct" : "1 stop est."}
          </div>
        </div>

        <div className="rounded-xl border border-[var(--c3-border)] bg-[var(--c3-surface)] p-3.5">
          <div className="c3-mono text-[10px] uppercase tracking-wider text-[var(--c3-muted)]">Ease score</div>
          <div className="c3-serif mt-1 text-lg font-medium tabular-nums">{d.ease?.overall ?? "—"}/5</div>
          <div className="mt-0.5 text-xs text-[var(--c3-muted)]">Walkability {d.gettingAround?.walkability ?? "—"}/5</div>
        </div>
      </div>

      {/* Inline Origin + Currency strip */}
      <div className="flex flex-wrap items-center gap-3 text-xs text-[var(--c3-muted)]">
        <label className="inline-flex items-center gap-1.5">
          <span className="c3-mono uppercase">Origin</span>
          <select
            aria-label="Your home airport"
            value={airport}
            onChange={(e) => setAirport(e.target.value)}
            className="rounded-lg border border-[var(--c3-border)] bg-[var(--c3-surface)] px-2 py-1 text-xs text-[var(--c3-ink)]"
          >
            {HOME_AIRPORTS.map((a) => (
              <option key={a.code} value={a.code}>
                {a.city} ({a.code})
              </option>
            ))}
          </select>
        </label>
        <label className="inline-flex items-center gap-1.5">
          <span className="c3-mono uppercase">Currency</span>
          <select
            aria-label="Display currency"
            value={currency ?? ""}
            onChange={(e) => setCurrency(e.target.value || null)}
            className="rounded-lg border border-[var(--c3-border)] bg-[var(--c3-surface)] px-2 py-1 text-xs text-[var(--c3-ink)]"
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

      {open && ratings.categories.length > 0 && (
        <div className="rounded-xl border border-[var(--c3-border)] bg-[var(--c3-surface)] p-4">
          <div className="mb-3 flex flex-wrap items-baseline justify-between gap-2">
            <h2 className="c3-serif text-lg font-medium">Category ratings</h2>
            <span className="c3-mono text-xs text-[var(--c3-muted)]">
              Experts {ratings.expertOverall?.toFixed(1) ?? "n/a"} · Travelers {ratings.travelerOverall?.toFixed(1) ?? "n/a"}
            </span>
          </div>
          <ul className="grid gap-x-8 gap-y-2 sm:grid-cols-2">
            {ratings.categories.map((c) => (
              <li key={c.key} className="flex items-center gap-3 text-xs">
                <span className="w-28 shrink-0 text-[var(--c3-muted)]">{RATING_LABELS[c.key]}</span>
                <span className="h-1.5 flex-1 overflow-hidden rounded-full bg-[var(--c3-well)]">
                  <span className="block h-full bg-[var(--c3-accent)]" style={{ width: `${(c.value / 5) * 100}%` }} />
                </span>
                <span className="c3-mono w-7 text-right font-medium">{c.value.toFixed(1)}</span>
              </li>
            ))}
          </ul>
          <Link href={reviewsHref} className="mt-3 inline-block text-xs font-medium text-[var(--c3-accent)] underline">
            Read reviews →
          </Link>
        </div>
      )}
    </section>
  );
}

export function C3TabBody({ tab, d, ratings }: { tab: TabKey; d: Destination; ratings: RatingSummary }) {
  const sym = currencySym(d.currency);

  if (tab === "") {
    const items = easeItems(d);
    const musts = placesFor(d.slug).filter((p) => p.tier === "must-see").slice(0, 6);
    const bookNow = placesFor(d.slug).filter((p) => p.bookAhead);

    return (
      <div className="space-y-8">
        {d.advisory && d.advisory.level >= 3 && (
          <div className="rounded-xl border border-[var(--c3-alert)]/30 bg-[var(--c3-alert-soft)] p-4 text-sm">
            <strong className="text-[var(--c3-alert)]">US Advisory Level {d.advisory.level}:</strong> {d.advisory.summary}
          </div>
        )}

        {/* Spatial Ease Compass + 6 Dimensions */}
        <section className="grid gap-5 lg:grid-cols-[310px_1fr] lg:items-start">
          <C3EaseCompass primary={d} />
          <div className="space-y-4">
            <div className="rounded-xl border border-[var(--c3-border)] bg-[var(--c3-surface)] p-5">
              <h2 className="c3-serif text-xl font-medium">Why {d.name} earns the flight</h2>
              <ul className="mt-3 space-y-2 text-sm">
                {d.whyGo.map((w) => (
                  <li key={w} className="flex gap-2.5">
                    <span className="text-[var(--c3-accent)]">—</span>
                    <span>{w}</span>
                  </li>
                ))}
              </ul>
              <div className="mt-4 flex flex-wrap gap-1.5 border-t border-[var(--c3-border)] pt-3">
                {d.goodFor.map((t) => (
                  <span key={t} className="rounded-full bg-[var(--c3-sage-soft)] px-2.5 py-0.5 text-xs text-[var(--c3-sage)]">
                    Great for: {TRAVELER_TYPE_LABELS[t]}
                  </span>
                ))}
                {d.notFor.map((t) => (
                  <span key={t} className="rounded-full bg-[var(--c3-brass-soft)] px-2.5 py-0.5 text-xs text-[var(--c3-brass)]">
                    Harder: {TRAVELER_TYPE_LABELS[t]}
                  </span>
                ))}
              </div>
              {d.notForNote && <p className="mt-2 text-xs text-[var(--c3-muted)]">{d.notForNote}</p>}
            </div>

            <div className="grid gap-2.5 sm:grid-cols-2">
              {items.map((item) => (
                <div key={item.key} className="rounded-xl border border-[var(--c3-border)] bg-[var(--c3-surface)] p-3.5">
                  <div className="flex items-baseline justify-between gap-2">
                    <span className="text-xs font-semibold text-[var(--c3-ink)]">{item.label}</span>
                    <span
                      className={`c3-mono text-xs font-semibold ${
                        item.score <= 2 ? "text-[var(--c3-brass)]" : "text-[var(--c3-accent)]"
                      }`}
                    >
                      {item.score}/5
                    </span>
                  </div>
                  <p className="mt-1 text-xs leading-relaxed text-[var(--c3-muted)]">{item.note}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Booking countdown strip right on Overview */}
        {bookNow.length > 0 && (
          <section className="rounded-xl border border-[var(--c3-brass)]/35 bg-[var(--c3-brass-soft)]/70 p-4">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <h2 className="c3-serif text-lg font-medium text-[var(--c3-ink)]">Book ahead before you go</h2>
              <Link href={conceptGuidePath(3, d, "things-to-do")} className="c3-mono text-xs text-[var(--c3-accent)] underline">
                Full booking timeline →
              </Link>
            </div>
            <div className="mt-3 grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
              {bookNow.map((p) => (
                <div key={p.id} className="rounded-lg bg-[var(--c3-surface)] p-3 text-xs">
                  <div className="c3-mono font-medium text-[var(--c3-brass)]">{p.bookAhead}</div>
                  <div className="mt-0.5 font-semibold text-[var(--c3-ink)]">{p.name}</div>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Must-see highlights */}
        <section className="space-y-3">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <h2 className="c3-serif text-2xl font-medium">Core places</h2>
            <Link href={conceptGuidePath(3, d, "things-to-do")} className="c3-mono text-xs text-[var(--c3-accent)] underline">
              All {placesFor(d.slug).length} places →
            </Link>
          </div>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {musts.map((p) => (
              <article key={p.id} className="rounded-xl border border-[var(--c3-border)] bg-[var(--c3-surface)] p-4 space-y-1.5">
                <div className="flex items-start justify-between gap-2">
                  <h3 className="c3-serif text-lg font-medium leading-snug">{p.name}</h3>
                  <span className="c3-mono text-xs text-[var(--c3-muted)]">
                    {p.priceLevel === 0 ? "Free" : sym.repeat(p.priceLevel)}
                  </span>
                </div>
                <p className="text-xs text-[var(--c3-muted)]">{p.neighborhood} · {p.timeNeeded}</p>
                <p className="text-sm leading-relaxed">{p.description}</p>
              </article>
            ))}
          </div>
        </section>

        {/* Next decision wayfinding footer */}
        <div className="grid gap-3 sm:grid-cols-2">
          <Link
            href={conceptGuidePath(3, d, "when-to-go")}
            className="flex items-center justify-between rounded-xl border border-[var(--c3-accent)]/40 bg-[var(--c3-accent-soft)]/50 p-4 hover:border-[var(--c3-accent)]"
          >
            <div>
              <div className="c3-mono text-[10px] uppercase tracking-wider text-[var(--c3-accent)]">Next decision · 02</div>
              <div className="c3-serif text-xl font-medium">Pick your month →</div>
            </div>
            <span className="c3-mono text-xs text-[var(--c3-muted)]">{bestMonths(d)}</span>
          </Link>
          <Link
            href={conceptComparePath(3, "rome", "london")}
            className="flex items-center justify-between rounded-xl border border-[var(--c3-border)] bg-[var(--c3-surface)] p-4 hover:border-[var(--c3-accent)]"
          >
            <div>
              <div className="c3-mono text-[10px] uppercase tracking-wider text-[var(--c3-muted)]">Backup check</div>
              <div className="c3-serif text-xl font-medium">Compare Rome vs London →</div>
            </div>
          </Link>
        </div>
      </div>
    );
  }

  if (tab === "when-to-go" && d.months) {
    return (
      <div className="space-y-6">
        {/* Dual-Band Visual Year Timeline */}
        <section className="rounded-2xl border border-[var(--c3-border)] bg-[var(--c3-surface)] p-5">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <h2 className="c3-serif text-xl font-medium">Sweet-spot calendar</h2>
            <div className="c3-mono flex flex-wrap gap-3 text-[10px] text-[var(--c3-muted)]">
              <span className="inline-flex items-center gap-1">
                <span className="h-2 w-2 rounded-full bg-[var(--c3-sage)]" /> Best (5/5)
              </span>
              <span className="inline-flex items-center gap-1">
                <span className="h-2 w-2 rounded-full bg-[var(--c3-accent)]" /> Good (3–4)
              </span>
              <span className="inline-flex items-center gap-1">
                <span className="h-2 w-2 rounded-full bg-[var(--c3-brass)]" /> Hard (≤2)
              </span>
            </div>
          </div>

          <div className="mt-4 grid grid-cols-3 gap-2 sm:grid-cols-6 lg:grid-cols-12">
            {d.months.map((m, i) => {
              const barColor =
                m.rating === 5
                  ? "bg-[var(--c3-sage)]"
                  : m.rating <= 2
                    ? "bg-[var(--c3-brass)]"
                    : "bg-[var(--c3-accent)]";
              return (
                <div
                  key={i}
                  className={`rounded-xl border p-2.5 text-center ${
                    m.rating === 5
                      ? "border-[var(--c3-sage)]/40 bg-[var(--c3-sage-soft)]/60"
                      : m.rating <= 2
                        ? "border-[var(--c3-brass)]/40 bg-[var(--c3-brass-soft)]/70"
                        : "border-[var(--c3-border)] bg-[var(--c3-bg)]"
                  }`}
                >
                  <div className="c3-mono text-[11px] font-medium">{MONTH_NAMES[i]}</div>
                  <div className="mx-auto my-2 flex h-10 w-3 items-end rounded-full bg-white/80">
                    <div className={`w-full rounded-full ${barColor}`} style={{ height: `${(m.rating / 5) * 100}%` }} />
                  </div>
                  <div className="c3-mono text-xs font-semibold">{cToF(m.highC)}°</div>
                  <div className="c3-mono text-[10px] text-[var(--c3-muted)]">C:{m.crowds}</div>
                </div>
              );
            })}
          </div>
        </section>

        {/* Detailed month ledger */}
        <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
          {d.months.map((m, i) => (
            <div key={i} className="rounded-xl border border-[var(--c3-border)] bg-[var(--c3-surface)] p-4 text-xs">
              <div className="flex items-baseline justify-between gap-2">
                <h3 className="c3-serif text-lg font-medium">{MONTH_LONG[i]}</h3>
                <span
                  className={`c3-mono rounded-full px-2 py-0.5 text-[11px] font-medium ${
                    m.rating === 5
                      ? "bg-[var(--c3-sage-soft)] text-[var(--c3-sage)]"
                      : m.rating <= 2
                        ? "bg-[var(--c3-brass-soft)] text-[var(--c3-brass)]"
                        : "bg-[var(--c3-well)] text-[var(--c3-ink)]"
                  }`}
                >
                  {m.rating}/5
                </span>
              </div>
              <div className="c3-mono mt-1.5 text-[var(--c3-muted)]">
                {cToF(m.highC)}°/{cToF(m.lowC)}°F ({m.highC}°/{m.lowC}°C) · {m.rainDays} rain d
              </div>
              <div className="c3-mono mt-0.5 text-[var(--c3-muted)]">
                Crowds {m.crowds}/5 · Prices {m.prices}/5
              </div>
              {m.note && <p className="mt-1.5 text-[var(--c3-ink)]">{m.note}</p>}
            </div>
          ))}
        </div>

        <Link
          href={conceptGuidePath(3, d, "where-to-stay")}
          className="inline-flex items-center gap-2 rounded-full border border-[var(--c3-accent)] px-4 py-2 text-xs font-medium text-[var(--c3-accent)] hover:bg-[var(--c3-accent)] hover:text-white"
        >
          Next decision (03): Where to stay in {d.name} →
        </Link>
      </div>
    );
  }

  if (tab === "where-to-stay" && d.neighborhoods) {
    return (
      <div className="space-y-6">
        <C3NeighborhoodMap destination={d} neighborhoods={d.neighborhoods} />
        <Link
          href={conceptGuidePath(3, d, "things-to-do")}
          className="inline-flex items-center gap-2 rounded-full border border-[var(--c3-accent)] px-4 py-2 text-xs font-medium text-[var(--c3-accent)] hover:bg-[var(--c3-accent)] hover:text-white"
        >
          Next decision (04): What to book &amp; do in {d.name} →
        </Link>
      </div>
    );
  }

  if (tab === "things-to-do") {
    const all = placesFor(d.slug);
    const earlyBook = all.filter((p) => p.bookAhead);
    const walkIn = all.filter((p) => !p.bookAhead);

    return (
      <div className="space-y-8">
        {/* Decision-first Booking Countdown Timeline */}
        <section className="rounded-2xl border border-[var(--c3-border)] bg-[var(--c3-surface)] p-5">
          <div className="c3-mono text-[10px] uppercase tracking-wider text-[var(--c3-brass)]">
            Booking sequence · Lead with tickets that sell out
          </div>
          <h2 className="c3-serif mt-1 text-2xl font-medium">What to reserve before you fly</h2>
          <ol className="mt-4 grid gap-3 sm:grid-cols-2">
            {earlyBook.map((p, i) => (
              <li key={p.id} className="flex gap-3 rounded-xl border border-[var(--c3-brass)]/30 bg-[var(--c3-brass-soft)]/50 p-3.5">
                <span className="c3-mono flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[var(--c3-brass)] text-xs font-medium text-white">
                  {i + 1}
                </span>
                <div className="space-y-0.5 text-xs">
                  <div className="c3-mono font-semibold text-[var(--c3-brass)]">{p.bookAhead}</div>
                  <div className="text-sm font-semibold text-[var(--c3-ink)]">{p.name}</div>
                  <p className="text-[var(--c3-muted)]">{p.why}</p>
                </div>
              </li>
            ))}
          </ol>
        </section>

        {/* Walk-in & Flexible Places */}
        <section className="space-y-3">
          <h2 className="c3-serif text-2xl font-medium">Flexible &amp; walk-in highlights</h2>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {walkIn.map((p) => (
              <article key={p.id} className="rounded-xl border border-[var(--c3-border)] bg-[var(--c3-surface)] p-4 space-y-1.5">
                <div className="flex items-start justify-between gap-2">
                  <h3 className="c3-serif text-lg font-medium">{p.name}</h3>
                  <span className="c3-mono text-xs text-[var(--c3-muted)]">
                    {p.priceLevel === 0 ? "Free" : sym.repeat(p.priceLevel)}
                  </span>
                </div>
                <div className="c3-mono text-[11px] text-[var(--c3-muted)]">
                  {p.neighborhood} · {p.timeNeeded}
                </div>
                <p className="text-sm">{p.description}</p>
                <div className="flex flex-wrap gap-1 pt-1 text-[11px]">
                  {p.stepFree && <span className="rounded-full bg-[var(--c3-sage-soft)] px-2 py-0.5 text-[var(--c3-sage)]">Step-free</span>}
                  {p.rainyDay && <span className="rounded-full bg-[var(--c3-accent-soft)] px-2 py-0.5 text-[var(--c3-accent-ink)]">Rainy day</span>}
                  {p.kidFriendly && <span className="rounded-full bg-[var(--c3-well)] px-2 py-0.5">Kids</span>}
                </div>
              </article>
            ))}
          </div>
        </section>

        {/* 3-day pacing */}
        {d.itineraries?.map((it) => (
          <section key={it.days} className="space-y-3">
            <h2 className="c3-serif text-2xl font-medium">Calm {it.days}-day cadence</h2>
            <ol className="grid gap-3 md:grid-cols-3">
              {it.plan.map((day, i) => (
                <li key={i} className="rounded-xl border border-[var(--c3-border)] bg-[var(--c3-surface)] p-4">
                  <div className="c3-mono text-[10px] uppercase tracking-wider text-[var(--c3-accent)]">Day 0{i + 1}</div>
                  <h3 className="c3-serif mt-1 text-lg font-medium">{day.title}</h3>
                  <ul className="mt-2 space-y-1 text-xs text-[var(--c3-ink)]">
                    {day.placeIds.map((id) => (
                      <li key={id}>· {placeById(id)?.name ?? id}</li>
                    ))}
                  </ul>
                  {day.notes && <p className="mt-2 text-xs text-[var(--c3-muted)]">{day.notes}</p>}
                </li>
              ))}
            </ol>
          </section>
        ))}

        {d.dayTrips?.length ? (
          <section className="space-y-3">
            <h2 className="c3-serif text-2xl font-medium">Day trips by rail</h2>
            <div className="grid gap-3 sm:grid-cols-3">
              {d.dayTrips.map((t) => {
                const linked = getDestination(t.destination);
                return (
                  <div key={t.destination} className="rounded-xl border border-[var(--c3-border)] bg-[var(--c3-surface)] p-4">
                    <div className="c3-mono text-xs text-[var(--c3-accent)]">{t.travelTime}</div>
                    <h3 className="c3-serif mt-0.5 text-lg font-medium">
                      {linked ? <Link href={conceptGuidePath(3, linked)} className="underline">{linked.name}</Link> : t.destination}
                    </h3>
                    <p className="mt-1 text-xs text-[var(--c3-muted)]">{t.how}</p>
                  </div>
                );
              })}
            </div>
          </section>
        ) : null}

        <Link
          href={conceptGuidePath(3, d, "costs")}
          className="inline-flex items-center gap-2 rounded-full border border-[var(--c3-accent)] px-4 py-2 text-xs font-medium text-[var(--c3-accent)] hover:bg-[var(--c3-accent)] hover:text-white"
        >
          Next decision (05): Daily costs &amp; budgets →
        </Link>
      </div>
    );
  }

  if (tab === "costs") {
    const cur = d.currency ?? "USD";
    return (
      <div className="space-y-6">
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {d.budget?.map((b) => {
            const total = b.stay + b.food + b.transport + b.activities;
            return (
              <div
                key={b.tier}
                className={`rounded-xl border p-4 ${
                  b.tier === "Mid"
                    ? "border-[var(--c3-accent)] bg-[var(--c3-accent-soft)]/45"
                    : "border-[var(--c3-border)] bg-[var(--c3-surface)]"
                }`}
              >
                <div className="c3-mono text-[11px] uppercase tracking-wider text-[var(--c3-muted)]">{b.tier}</div>
                <div className="c3-serif mt-1 text-2xl font-medium tabular-nums">
                  <Money amount={total} currency={cur} />
                  <span className="c3-mono text-xs text-[var(--c3-muted)]"> /day</span>
                </div>
                <dl className="c3-mono mt-3 space-y-1 border-t border-[var(--c3-border)] pt-2.5 text-xs">
                  <div className="flex justify-between">
                    <dt className="text-[var(--c3-muted)]">Stay</dt>
                    <dd><Money amount={b.stay} currency={cur} /></dd>
                  </div>
                  <div className="flex justify-between">
                    <dt className="text-[var(--c3-muted)]">Food</dt>
                    <dd><Money amount={b.food} currency={cur} /></dd>
                  </div>
                  <div className="flex justify-between">
                    <dt className="text-[var(--c3-muted)]">Transit</dt>
                    <dd><Money amount={b.transport} currency={cur} /></dd>
                  </div>
                  <div className="flex justify-between">
                    <dt className="text-[var(--c3-muted)]">Activities</dt>
                    <dd><Money amount={b.activities} currency={cur} /></dd>
                  </div>
                </dl>
              </div>
            );
          })}
        </div>

        {d.everydayPrices && (
          <section className="space-y-3">
            <h2 className="c3-serif text-2xl font-medium">Everyday prices</h2>
            <ul className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
              {d.everydayPrices.map((p) => (
                <li key={p.item} className="flex justify-between gap-2 rounded-xl border border-[var(--c3-border)] bg-[var(--c3-surface)] px-4 py-2.5 text-sm">
                  <span>{p.item}</span>
                  <span className="c3-mono font-medium"><Money amount={p.price} currency={cur} /></span>
                </li>
              ))}
            </ul>
          </section>
        )}
      </div>
    );
  }

  if (tab === "getting-around") {
    const g = d.gettingThere;
    return (
      <div className="space-y-6">
        {g && (
          <div className="rounded-xl border border-[var(--c3-border)] bg-[var(--c3-surface)] p-5 space-y-3">
            <div className="c3-mono text-[11px] uppercase tracking-wider text-[var(--c3-accent)]">
              US Entry Rules · checked {g.entryRules.asOf}
            </div>
            <p className="text-sm leading-relaxed">{g.entryRules.summary}</p>
            <a href={g.entryRules.url} target="_blank" rel="noreferrer" className="text-xs font-medium text-[var(--c3-accent)] underline">
              Official entry page →
            </a>
            <div className="grid gap-2.5 pt-2 sm:grid-cols-3">
              {g.transfers.map((t) => (
                <div key={t.option} className="rounded-lg bg-[var(--c3-bg)] p-3 text-xs">
                  <div className="font-semibold text-[var(--c3-ink)]">{t.option}</div>
                  <div className="c3-mono mt-1 text-[var(--c3-accent)]">{t.minutes} min · {t.cost}</div>
                  {t.notes && <div className="mt-1 text-[var(--c3-muted)]">{t.notes}</div>}
                </div>
              ))}
            </div>
          </div>
        )}
        {d.gettingAround && (
          <div className="grid gap-3 md:grid-cols-3">
            <div className="rounded-xl border border-[var(--c3-border)] bg-[var(--c3-surface)] p-4 md:col-span-2">
              <div className="c3-mono text-xs text-[var(--c3-accent)]">Walkability {d.gettingAround.walkability}/5</div>
              <p className="mt-1.5 text-sm leading-relaxed">{d.gettingAround.summary}</p>
              {d.gettingAround.passes && <p className="mt-1.5 text-xs text-[var(--c3-muted)]">{d.gettingAround.passes}</p>}
            </div>
            <div className="rounded-xl border border-[var(--c3-border)] bg-[var(--c3-surface)] p-4">
              <div className="c3-mono text-xs text-[var(--c3-brass)]">Driving</div>
              <p className="mt-1.5 text-sm">{d.gettingAround.car}</p>
            </div>
          </div>
        )}
      </div>
    );
  }

  if (tab === "food" && d.food) {
    return (
      <div className="space-y-4">
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {d.food.dishes.map((x) => (
            <div key={x.name} className="rounded-xl border border-[var(--c3-border)] bg-[var(--c3-surface)] p-4">
              <h3 className="c3-serif text-lg font-medium">{x.name}</h3>
              <p className="mt-1 text-xs text-[var(--c3-muted)]">{x.note}</p>
            </div>
          ))}
        </div>
        <div className="rounded-xl border border-[var(--c3-accent)]/30 bg-[var(--c3-accent-soft)]/50 p-4 text-sm">
          {d.food.tips}
        </div>
      </div>
    );
  }

  if (tab === "events") {
    const events = [...(d.events ?? [])].sort((a, b) => a.month - b.month);
    return (
      <ol className="space-y-2.5">
        {events.map((e) => (
          <li key={e.name} className="flex gap-4 rounded-xl border border-[var(--c3-border)] bg-[var(--c3-surface)] p-4">
            <span className="c3-mono w-12 shrink-0 text-xs font-semibold uppercase text-[var(--c3-accent)]">
              {MONTH_NAMES[e.month - 1]}
            </span>
            <div>
              <h3 className="c3-serif text-lg font-medium">{e.name}</h3>
              <p className="text-xs text-[var(--c3-muted)]">{e.description}</p>
            </div>
          </li>
        ))}
      </ol>
    );
  }

  if (tab === "safety") {
    const p = d.practical;
    return (
      <div className="space-y-5">
        {d.advisory && (
          <div className={`rounded-xl p-4 text-sm ${d.advisory.level >= 3 ? "bg-[var(--c3-alert-soft)]" : "bg-[var(--c3-accent-soft)]"}`}>
            <strong className={d.advisory.level >= 3 ? "text-[var(--c3-alert)]" : "text-[var(--c3-accent-ink)]"}>
              US Travel Advisory · Level {d.advisory.level}:
            </strong>{" "}
            {d.advisory.summary}{" "}
            <a href={d.advisory.url} target="_blank" rel="noreferrer" className="text-xs font-medium text-[var(--c3-accent)] underline">
              Official State Dept ({d.advisory.asOf})
            </a>
          </div>
        )}
        {p && (
          <div className="grid gap-3 sm:grid-cols-2">
            {[
              ["Safety notes", p.safetyNotes],
              ["Common scams", p.scams],
              ["Emergency", p.emergency],
              ["Accessibility", p.accessibility],
              ["Languages", p.languages],
              ["Plugs", p.plugs],
              ["Tipping", p.tipping],
              ["Tap water", p.tapWater],
            ].map(([k, v]) => (
              <div key={k} className="rounded-xl border border-[var(--c3-border)] bg-[var(--c3-surface)] p-4">
                <div className="c3-mono text-[10px] uppercase tracking-wider text-[var(--c3-muted)]">{k}</div>
                <p className="mt-1 text-sm">{v}</p>
              </div>
            ))}
          </div>
        )}
      </div>
    );
  }

  // Reviews tab
  return (
    <div className="space-y-6">
      <section className="space-y-3">
        <h2 className="c3-serif text-2xl font-medium">Expert reviews</h2>
        <p className="text-xs text-[var(--c3-muted)]">
          Scores labeled &ldquo;Estimated by Somewhere Easy&rdquo; are our estimate from published reviews, never the
          expert&apos;s own score.
        </p>
        <div className="grid gap-3 md:grid-cols-2">
          {d.expertReviews?.map((r) => (
            <article key={r.expert} className="rounded-xl border border-[var(--c3-border)] bg-[var(--c3-surface)] p-4 space-y-2">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <h3 className="c3-serif text-lg font-medium">{r.expert}</h3>
                  <p className="text-xs text-[var(--c3-muted)]">{r.role}</p>
                </div>
                <div className="text-right">
                  <div className="c3-serif text-2xl font-medium">{r.scores.overall.toFixed(1)}</div>
                  <span className="c3-mono rounded-full bg-[var(--c3-well)] px-2 py-0.5 text-[10px]">
                    {r.kind === "claimed" ? "Their own score" : "Estimated by us"}
                  </span>
                </div>
              </div>
              <p className="text-sm">{r.summary}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="c3-serif text-2xl font-medium">Traveler reviews</h2>
          <Link href={conceptSignupPath(3, { next: "review", destination: d.slug })} className="rounded-full bg-[var(--c3-accent)] px-4 py-1.5 text-xs font-medium text-white">
            Review your trip
          </Link>
        </div>
        <div className="space-y-3">
          {d.travelerReviews?.map((r, i) => (
            <article key={i} className="rounded-xl border border-[var(--c3-border)] bg-[var(--c3-surface)] p-4 space-y-1.5">
              <div className="flex flex-wrap items-center gap-2 text-xs">
                <span className="c3-mono font-semibold">{r.scores.overall.toFixed(1)}/5</span>
                <span className="font-medium">{TRAVELER_TYPE_LABELS[r.travelerType]}</span>
                <span className="c3-mono text-[var(--c3-muted)]">· {r.tripDays} days · {r.month}</span>
                {!r.wouldReturn && <span className="rounded-full bg-[var(--c3-brass-soft)] px-2 py-0.5 text-[var(--c3-brass)]">Wouldn&apos;t return</span>}
              </div>
              <p className="text-sm">{r.text}</p>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
}
