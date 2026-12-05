"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import type { Destination, Place, TabKey } from "@/lib/types";
import { RATING_LABELS, TRAVELER_TYPE_LABELS } from "@/lib/types";
import { bestMonths, getDestination, MONTH_LONG, MONTH_NAMES, placeById, placesFor } from "@/lib/content";
import type { RatingSummary } from "@/lib/ratings";
import { airportByCode, driveTime, flightTime, formatHours } from "@/lib/geo";
import { usePrefs } from "@/components/Prefs";
import { Money } from "@/components/Money";
import { useC2Brief } from "./C2BriefContext";
import {
  bookAheadCount,
  conceptComparePath,
  conceptGuidePath,
  conceptSignupPath,
  conceptSummary,
  cToF,
  currencySym,
  displayCategories,
  midDailyTotal,
  tripLogistics,
} from "../shared";

export function C2Meter({ value, tone = "accent" }: { value: number; tone?: "accent" | "amber" | "alert" }) {
  const fill =
    tone === "alert"
      ? "bg-[var(--c2-alert)]"
      : tone === "amber"
        ? "bg-[var(--c2-amber)]"
        : "bg-[var(--c2-accent)]";
  return (
    <span className="inline-flex items-center gap-1" aria-label={`${value} out of 5`}>
      {Array.from({ length: 5 }, (_, i) => (
        <span
          key={i}
          className={`h-2 w-4 rounded-sm ${i < Math.round(value) ? fill : "bg-[var(--c2-well)]"}`}
        />
      ))}
    </span>
  );
}

/** Personalized Fit Hero Banner for any destination guide tab. */
export function C2PersonalVerdict({
  d,
  ratings,
  continent,
  tab,
}: {
  d: Destination;
  ratings: RatingSummary;
  continent: string;
  tab: TabKey;
}) {
  const { traveler, month, openDrawer, togglePin, isPinned, setPageDestination } = useC2Brief();
  const { airport } = usePrefs();
  const [breakdownOpen, setBreakdownOpen] = useState(false);

  useEffect(() => {
    setPageDestination({ slug: d.slug, name: d.name });
  }, [d.slug, d.name, setPageDestination]);

  const home = airportByCode(airport);
  const flight = flightTime(home, d);
  const drive = driveTime(home, d.coordinates, home.continent === continent);
  const mid = midDailyTotal(d);

  const fit = d.travelerFit?.[traveler] ?? (d.goodFor.includes(traveler) ? 4 : d.notFor.includes(traveler) ? 2 : 3);
  const monthData = month !== null && d.months ? d.months[month] : null;
  const pinned = isPinned(`dest-${d.slug}`);

  const tone =
    fit <= 2 || (monthData && monthData.rating <= 2)
      ? "amber"
      : fit >= 4 && (!monthData || monthData.rating >= 4)
        ? "good"
        : "neutral";

  const bestHood = d.neighborhoods?.find((n) => n.bestFor.includes(traveler)) ?? d.neighborhoods?.[0];

  const headline =
    tone === "amber"
      ? fit <= 2
        ? `${d.name} takes extra planning for ${TRAVELER_TYPE_LABELS[traveler].toLowerCase()}.`
        : `${MONTH_LONG[month!]} is a busier, hotter window for ${d.name}.`
      : `${d.name} is a strong match for ${TRAVELER_TYPE_LABELS[traveler].toLowerCase()}${month !== null ? ` in ${MONTH_LONG[month]}` : ""}.`;

  const guidance =
    fit <= 2 && d.notForNote
      ? d.notForNote
      : monthData && monthData.rating <= 2
        ? `${cToF(monthData.highC)}°F highs, crowds ${monthData.crowds}/5${monthData.note ? ` — ${monthData.note}` : ""}. Consider ${bestMonths(d)} instead.`
        : bestHood
          ? `Base yourself in ${bestHood.name} (${bestHood.pros.toLowerCase()}). Plan ${d.daysNeeded ?? "3 to 4"} days.`
          : conceptSummary(d);

  return (
    <div className="space-y-4">
      <div
        className={`rounded-2xl border p-5 ${
          tone === "amber"
            ? "border-[var(--c2-amber)]/35 bg-[var(--c2-amber-soft)]"
            : "border-[var(--c2-accent)]/30 bg-[var(--c2-accent-soft)]/70"
        }`}
      >
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="space-y-1.5 max-w-2xl">
            <div className="flex flex-wrap items-center gap-2 text-xs font-semibold">
              <span
                className={`rounded-full px-2.5 py-0.5 ${
                  tone === "amber"
                    ? "bg-[var(--c2-amber)] text-white"
                    : "bg-[var(--c2-accent)] text-white"
                }`}
              >
                Fit {fit}/5 · {TRAVELER_TYPE_LABELS[traveler]}
              </span>
              {monthData && (
                <span className="rounded-full bg-white/80 px-2.5 py-0.5 text-[var(--c2-ink)]">
                  {MONTH_LONG[month!]}: {monthData.rating}/5 ({cToF(monthData.highC)}°F)
                </span>
              )}
            </div>
            <p className="c2-editorial text-2xl leading-snug text-[var(--c2-ink)] sm:text-3xl">{headline}</p>
            <p className="text-sm leading-relaxed text-[var(--c2-ink)]/85">{guidance}</p>
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() =>
                togglePin({ id: `dest-${d.slug}`, label: d.name, kind: "destination", destination: d.slug })
              }
              className={`rounded-xl border px-3.5 py-2 text-xs font-semibold transition-colors ${
                pinned
                  ? "border-[var(--c2-accent)] bg-[var(--c2-accent)] text-white"
                  : "border-[var(--c2-border-strong)] bg-white text-[var(--c2-ink)] hover:border-[var(--c2-accent)]"
              }`}
            >
              {pinned ? "✓ In brief" : "+ Pin city"}
            </button>
            <button
              type="button"
              onClick={() =>
                openDrawer(
                  { slug: d.slug, name: d.name },
                  tab === "where-to-stay"
                    ? `Which ${d.name} neighborhood works best for ${TRAVELER_TYPE_LABELS[traveler].toLowerCase()}?`
                    : `How should ${TRAVELER_TYPE_LABELS[traveler].toLowerCase()} plan ${d.name}${month !== null ? ` in ${MONTH_LONG[month]}` : ""}?`,
                )
              }
              className="rounded-xl bg-[var(--c2-ink)] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[var(--c2-accent)]"
            >
              Ask planner for my trip →
            </button>
          </div>
        </div>
      </div>

      {/* 5 Live Metric Tiles */}
      <div className="grid grid-cols-2 gap-3 md:grid-cols-5">
        <button
          type="button"
          onClick={() => setBreakdownOpen((o) => !o)}
          aria-expanded={breakdownOpen}
          className="col-span-2 rounded-2xl border border-[var(--c2-border)] bg-[var(--c2-surface)] p-3.5 text-left hover:border-[var(--c2-accent)] md:col-span-1"
        >
          <div className="text-[11px] font-medium text-[var(--c2-muted)]">Overall rating</div>
          <div className="mt-1 flex items-baseline gap-1.5">
            <span className="text-xl font-bold tabular-nums">{ratings.overall?.toFixed(1) ?? "—"}</span>
            <span className="text-xs text-[var(--c2-muted)]">/ 5 ({ratings.count})</span>
          </div>
          <div className="mt-0.5 text-xs font-medium text-[var(--c2-accent)]">
            {breakdownOpen ? "Hide breakdown" : "See breakdown"}
          </div>
        </button>

        <div className="rounded-2xl border border-[var(--c2-border)] bg-[var(--c2-surface)] p-3.5">
          <div className="text-[11px] font-medium text-[var(--c2-muted)]">Book ahead</div>
          <div className="mt-1 text-xl font-bold tabular-nums">{bookAheadCount(d)} sights</div>
          <div className="mt-0.5 text-xs text-[var(--c2-muted)]">Timed entry needed</div>
        </div>

        <div className="rounded-2xl border border-[var(--c2-border)] bg-[var(--c2-surface)] p-3.5">
          <div className="text-[11px] font-medium text-[var(--c2-muted)]">Mid daily budget</div>
          <div className="mt-1 text-xl font-bold tabular-nums">
            {mid !== null && d.currency ? <Money amount={mid} currency={d.currency} /> : "—"}
          </div>
          <div className="mt-0.5 text-xs text-[var(--c2-muted)]">Per person / day</div>
        </div>

        <div className="rounded-2xl border border-[var(--c2-border)] bg-[var(--c2-surface)] p-3.5">
          <div className="text-[11px] font-medium text-[var(--c2-muted)]">From {home.city}</div>
          <div className="mt-1 text-xl font-bold tabular-nums">
            {flight.hours === 0 ? "Local" : `${flight.known ? "" : "~"}${formatHours(flight.hours)}`}
          </div>
          <div className="mt-0.5 text-xs text-[var(--c2-muted)]">
            {drive !== null ? `~${formatHours(drive)} drive` : flight.known ? "Direct flight" : "1 stop est."}
          </div>
        </div>

        <div className="rounded-2xl border border-[var(--c2-border)] bg-[var(--c2-surface)] p-3.5">
          <div className="text-[11px] font-medium text-[var(--c2-muted)]">Best months</div>
          <div className="mt-1 text-base font-bold leading-snug">{bestMonths(d)}</div>
          <div className="mt-0.5 text-xs text-[var(--c2-muted)]">{d.daysNeeded ?? "3 to 4"} days</div>
        </div>
      </div>

      {breakdownOpen && displayCategories(ratings).length > 0 && (
        <div className="rounded-2xl border border-[var(--c2-border)] bg-[var(--c2-surface)] p-4">
          <div className="mb-3 flex flex-wrap items-baseline justify-between gap-2">
            <h2 className="text-base font-semibold">Category breakdown</h2>
            <span className="text-xs text-[var(--c2-muted)]">
              Experts {ratings.expertOverall?.toFixed(1) ?? "n/a"} · Travelers {ratings.travelerOverall?.toFixed(1) ?? "n/a"}
            </span>
          </div>
          <ul className="grid gap-x-8 gap-y-2 sm:grid-cols-2">
            {displayCategories(ratings).map((c) => (
              <li key={c.key} className="flex items-center gap-3 text-xs">
                <span className="w-28 shrink-0 text-[var(--c2-muted)]">{RATING_LABELS[c.key]}</span>
                <span className="h-2 flex-1 overflow-hidden rounded-full bg-[var(--c2-well)]">
                  <span
                    className="block h-full rounded-full bg-[var(--c2-accent)]"
                    style={{ width: `${(c.value / 5) * 100}%` }}
                  />
                </span>
                <span className="c2-mono w-7 text-right font-semibold">{c.value.toFixed(1)}</span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}

/** Interactive tabs tuned to Concept 2's Trip Brief model. */
export function C2TabContent({ tab, d, ratings }: { tab: TabKey; d: Destination; ratings: RatingSummary }) {
  const { traveler, month, setMonth, togglePin, isPinned, openDrawer } = useC2Brief();
  const [sightFilter, setSightFilter] = useState<"all" | "must-see" | "book" | "kids" | "stepFree" | "rainy" | "free">("all");
  const [tripDays, setTripDays] = useState(4);
  const sym = currencySym(d.currency);

  if (tab === "") {
    const logistics = tripLogistics(d);
    const musts = placesFor(d.slug).filter((p) => p.tier === "must-see").slice(0, 6);
    const matchingHoods = (d.neighborhoods ?? []).filter((n) => n.bestFor.includes(traveler));
    return (
      <div className="space-y-8">
        {d.advisory && d.advisory.level >= 3 && (
          <div className="rounded-2xl border border-[var(--c2-alert)]/30 bg-[var(--c2-alert-soft)] p-4 text-sm">
            <strong className="text-[var(--c2-alert)]">US Advisory Level {d.advisory.level}:</strong> {d.advisory.summary}
          </div>
        )}

        {/* Practical Logistics — What to know & what the planner handles */}
        {logistics.length > 0 && (
          <section className="space-y-3">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <h2 className="text-xl font-semibold">Planning essentials</h2>
              <button
                type="button"
                onClick={() =>
                  openDrawer(
                    { slug: d.slug, name: d.name },
                    `Turn these ${d.name} logistics and advance bookings into a step-by-step checklist for ${TRAVELER_TYPE_LABELS[traveler].toLowerCase()}.`,
                  )
                }
                className="text-xs font-semibold text-[var(--c2-accent)] underline"
              >
                Turn into a checklist in chat →
              </button>
            </div>
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {logistics.map((item) => (
                <div key={item.key} className="rounded-2xl border border-[var(--c2-border)] bg-[var(--c2-surface)] p-4">
                  <div className="text-xs font-semibold uppercase tracking-wider text-[var(--c2-accent-ink)]">
                    {item.label}
                  </div>
                  <p className="mt-1.5 text-sm leading-relaxed text-[var(--c2-ink)]">{item.note}</p>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Why go + Recommended base for YOUR profile */}
        <section className="grid gap-4 md:grid-cols-2">
          <div className="rounded-2xl border border-[var(--c2-border)] bg-[var(--c2-surface)] p-5">
            <h2 className="text-lg font-semibold">Why travelers pick {d.name}</h2>
            <ul className="mt-3 space-y-2 text-sm">
              {d.whyGo.map((w) => (
                <li key={w} className="flex gap-2.5">
                  <span className="font-bold text-[var(--c2-accent)]">✓</span>
                  <span>{w}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="rounded-2xl border border-[var(--c2-border)] bg-[var(--c2-surface)] p-5">
            <div className="flex items-baseline justify-between gap-2">
              <h2 className="text-lg font-semibold">Best base for {TRAVELER_TYPE_LABELS[traveler].toLowerCase()}</h2>
              <Link href={conceptGuidePath(2, d, "where-to-stay")} className="text-xs font-semibold text-[var(--c2-accent)] underline">
                All {d.neighborhoods?.length ?? 0} areas →
              </Link>
            </div>
            <div className="mt-3 space-y-2.5">
              {(matchingHoods.length > 0 ? matchingHoods : (d.neighborhoods ?? []).slice(0, 2)).slice(0, 2).map((n) => {
                const pinId = `hood-${d.slug}-${n.name}`;
                const pinned = isPinned(pinId);
                return (
                  <div key={n.name} className="rounded-xl bg-[var(--c2-accent-soft)]/60 p-3 text-sm">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-semibold text-[var(--c2-ink)]">{n.name}</span>
                      <button
                        type="button"
                        onClick={() => togglePin({ id: pinId, label: n.name, kind: "neighborhood", destination: d.slug })}
                        className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${
                          pinned
                            ? "bg-[var(--c2-accent)] text-white"
                            : "bg-white text-[var(--c2-accent-ink)] border border-[var(--c2-accent)]/30"
                        }`}
                      >
                        {pinned ? "✓ Pinned" : "+ Pin"}
                      </button>
                    </div>
                    <p className="mt-1 text-xs text-[var(--c2-muted)]">{n.vibe} · Watch for: {n.cons}</p>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* Core Sights with quick Pin */}
        <section className="space-y-3">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <h2 className="text-xl font-semibold">Core sights &amp; advance bookings</h2>
            <Link href={conceptGuidePath(2, d, "things-to-do")} className="text-xs font-semibold text-[var(--c2-accent)] underline">
              Filter all {placesFor(d.slug).length} places →
            </Link>
          </div>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {musts.map((p) => {
              const pinned = isPinned(p.id);
              return (
                <article key={p.id} className="flex flex-col justify-between rounded-2xl border border-[var(--c2-border)] bg-[var(--c2-surface)] p-4">
                  <div className="space-y-1.5">
                    <div className="flex items-start justify-between gap-2">
                      <h3 className="text-base font-semibold leading-snug">{p.name}</h3>
                      <span className="c2-mono shrink-0 text-xs text-[var(--c2-muted)]">
                        {p.priceLevel === 0 ? "Free" : sym.repeat(p.priceLevel)}
                      </span>
                    </div>
                    <p className="text-xs text-[var(--c2-muted)]">{p.description}</p>
                    <div className="flex flex-wrap gap-1 pt-1">
                      {p.bookAhead && (
                        <span className="rounded-full bg-[var(--c2-amber-soft)] px-2 py-0.5 text-[11px] font-medium text-[var(--c2-amber)]">
                          Book: {p.bookAhead}
                        </span>
                      )}
                      {p.stepFree && (
                        <span className="rounded-full bg-[var(--c2-accent-soft)] px-2 py-0.5 text-[11px] font-medium text-[var(--c2-accent-ink)]">
                          Step-free
                        </span>
                      )}
                    </div>
                  </div>
                  <div className="mt-3 flex items-center justify-between border-t border-[var(--c2-border)] pt-2.5 text-xs">
                    <span className="text-[var(--c2-muted)]">{p.timeNeeded}</span>
                    <button
                      type="button"
                      onClick={() => togglePin({ id: p.id, label: p.name, kind: "sight", destination: d.slug })}
                      className={`font-semibold ${pinned ? "text-[var(--c2-accent)]" : "text-[var(--c2-ink)] hover:text-[var(--c2-accent)]"}`}
                    >
                      {pinned ? "✓ Pinned to brief" : "+ Pin to brief"}
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        </section>

        {/* Compare prompt */}
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[var(--c2-border)] bg-[var(--c2-surface)] p-5">
          <div>
            <h2 className="text-lg font-semibold">Deciding between {d.name} and {d.slug === "rome" ? "London" : "Rome"}?</h2>
            <p className="text-sm text-[var(--c2-muted)]">
              Compare your {TRAVELER_TYPE_LABELS[traveler].toLowerCase()} profile side by side across weather, daily
              budget, and booking logistics.
            </p>
          </div>
          <Link
            href={conceptComparePath(2, "rome", "london")}
            className="rounded-xl bg-[var(--c2-accent)] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[var(--c2-accent-hover)]"
          >
            Compare Rome vs London →
          </Link>
        </div>
      </div>
    );
  }

  if (tab === "when-to-go" && d.months) {
    const selectedIdx = month ?? 9;
    const sel = d.months[selectedIdx];
    const eventsInMonth = (d.events ?? []).filter((e) => e.month === selectedIdx + 1);
    return (
      <div className="space-y-6">
        {/* Interactive 12-month tactile scrubber */}
        <section className="rounded-2xl border border-[var(--c2-border)] bg-[var(--c2-surface)] p-5">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <h2 className="text-lg font-semibold">Tap a month to inspect &amp; lock into your lens</h2>
            <span className="text-xs text-[var(--c2-muted)]">Green = top rating · Amber = tough heat/crowds</span>
          </div>
          <div className="mt-4 grid grid-cols-3 gap-2 sm:grid-cols-6 lg:grid-cols-12">
            {d.months.map((m, i) => {
              const active = selectedIdx === i;
              const toneCls =
                m.rating === 5
                  ? "border-[var(--c2-accent)]/40 bg-[var(--c2-accent-soft)]/70 text-[var(--c2-accent-ink)]"
                  : m.rating <= 2
                    ? "border-[var(--c2-amber)]/40 bg-[var(--c2-amber-soft)] text-[var(--c2-amber)]"
                    : "border-[var(--c2-border)] bg-[var(--c2-bg)] text-[var(--c2-ink)]";
              return (
                <button
                  key={i}
                  type="button"
                  onClick={() => setMonth(i)}
                  className={`rounded-xl border p-2.5 text-center transition-all ${toneCls} ${
                    active ? "ring-2 ring-[var(--c2-ink)] ring-offset-1" : ""
                  }`}
                >
                  <div className="text-xs font-semibold">{MONTH_NAMES[i]}</div>
                  <div className="c2-mono mt-1 text-sm font-bold">{cToF(m.highC)}°</div>
                  <div className="mt-0.5 text-[10px] font-medium">{m.rating}/5</div>
                </button>
              );
            })}
          </div>

          {/* Selected month inspector */}
          <div className="mt-4 grid gap-4 rounded-xl bg-[var(--c2-bg)] p-4 sm:grid-cols-4">
            <div className="sm:col-span-2">
              <div className="text-xs font-semibold uppercase tracking-wider text-[var(--c2-accent-ink)]">
                {MONTH_LONG[selectedIdx]} in {d.name}
              </div>
              <p className="c2-editorial mt-1 text-2xl text-[var(--c2-ink)]">
                Rated {sel.rating}/5 · High {cToF(sel.highC)}°F / Low {cToF(sel.lowC)}°F
              </p>
              <p className="mt-1 text-sm text-[var(--c2-muted)]">
                {sel.note ?? `${sel.highC}°C / ${sel.lowC}°C average daily range with about ${sel.rainDays} rain days.`}
              </p>
              {eventsInMonth.length > 0 && (
                <div className="mt-2 text-xs text-[var(--c2-ink)]">
                  <strong>Events:</strong> {eventsInMonth.map((e) => e.name).join(" · ")}
                </div>
              )}
            </div>
            <div className="space-y-2 text-xs">
              <div>
                <div className="text-[var(--c2-muted)]">Crowds ({sel.crowds}/5)</div>
                <div className="mt-1"><C2Meter value={sel.crowds} tone={sel.crowds >= 4 ? "amber" : "accent"} /></div>
              </div>
              <div>
                <div className="text-[var(--c2-muted)]">Prices ({sel.prices}/5)</div>
                <div className="mt-1"><C2Meter value={sel.prices} tone={sel.prices >= 4 ? "amber" : "accent"} /></div>
              </div>
            </div>
            <div className="flex flex-col justify-center">
              <button
                type="button"
                onClick={() =>
                  openDrawer(
                    { slug: d.slug, name: d.name },
                    `Is ${MONTH_LONG[selectedIdx]} a good fit for ${TRAVELER_TYPE_LABELS[traveler].toLowerCase()} in ${d.name}?`,
                  )
                }
                className="rounded-xl bg-[var(--c2-accent)] px-3.5 py-2.5 text-xs font-semibold text-white hover:bg-[var(--c2-accent-hover)]"
              >
                Ask planner about {MONTH_NAMES[selectedIdx]} →
              </button>
            </div>
          </div>
        </section>

        {/* Full crawlable 12-month cards for SEO & complete overview */}
        <section className="space-y-3">
          <h2 className="text-xl font-semibold">All 12 months at a glance</h2>
          <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
            {d.months.map((m, i) => (
              <div
                key={i}
                className={`rounded-xl border p-3.5 text-xs ${
                  selectedIdx === i
                    ? "border-[var(--c2-accent)] bg-[var(--c2-accent-soft)]/50"
                    : "border-[var(--c2-border)] bg-[var(--c2-surface)]"
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-sm font-semibold">{MONTH_LONG[i]}</span>
                  <span className="c2-mono font-semibold text-[var(--c2-accent-ink)]">{m.rating}/5</span>
                </div>
                <div className="c2-mono mt-1.5 text-[var(--c2-muted)]">
                  {cToF(m.highC)}°/{cToF(m.lowC)}°F · {m.rainDays} rain d · Crowds {m.crowds}/5 · Prices {m.prices}/5
                </div>
                {m.note && <p className="mt-1 text-[var(--c2-ink)]">{m.note}</p>}
              </div>
            ))}
          </div>
        </section>
      </div>
    );
  }

  if (tab === "where-to-stay") {
    const hoods = d.neighborhoods ?? [];
    const sorted = [...hoods].sort(
      (a, b) => Number(b.bestFor.includes(traveler)) - Number(a.bestFor.includes(traveler)),
    );
    return (
      <div className="space-y-4">
        <p className="text-sm text-[var(--c2-muted)]">
          Neighborhoods matched to <strong className="text-[var(--c2-ink)]">{TRAVELER_TYPE_LABELS[traveler]}</strong>{" "}
          are highlighted first. Pin your favorites to carry them into the planner.
        </p>
        <div className="grid gap-4 md:grid-cols-2">
          {sorted.map((n) => {
            const match = n.bestFor.includes(traveler);
            const pinId = `hood-${d.slug}-${n.name}`;
            const pinned = isPinned(pinId);
            return (
              <article
                key={n.name}
                className={`flex flex-col justify-between rounded-2xl border p-5 ${
                  match
                    ? "border-[var(--c2-accent)] bg-[var(--c2-accent-soft)]/35"
                    : "border-[var(--c2-border)] bg-[var(--c2-surface)]"
                }`}
              >
                <div className="space-y-2.5">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      {match && (
                        <span className="mb-1 inline-block rounded-full bg-[var(--c2-accent)] px-2.5 py-0.5 text-[11px] font-semibold text-white">
                          Best match for {TRAVELER_TYPE_LABELS[traveler]}
                        </span>
                      )}
                      <h3 className="text-lg font-semibold text-[var(--c2-ink)]">{n.name}</h3>
                    </div>
                    <span className="c2-mono text-xs font-medium text-[var(--c2-muted)]">{sym.repeat(n.priceLevel)}</span>
                  </div>
                  <p className="text-sm text-[var(--c2-ink)]">{n.vibe}</p>
                  <div className="flex flex-wrap gap-1.5">
                    {n.bestFor.map((t) => (
                      <span
                        key={t}
                        className={`rounded-full px-2.5 py-0.5 text-xs ${
                          t === traveler
                            ? "bg-[var(--c2-accent)] text-white font-medium"
                            : "bg-[var(--c2-well)] text-[var(--c2-ink)]"
                        }`}
                      >
                        {TRAVELER_TYPE_LABELS[t]}
                      </span>
                    ))}
                  </div>
                  <div className="grid grid-cols-2 gap-3 pt-1 text-xs">
                    <div className="rounded-xl bg-white/80 p-2.5">
                      <span className="font-semibold text-[var(--c2-accent-ink)]">Good</span>
                      <p className="mt-0.5 text-[var(--c2-ink)]">{n.pros}</p>
                    </div>
                    <div className="rounded-xl bg-white/80 p-2.5">
                      <span className="font-semibold text-[var(--c2-amber)]">Watch for</span>
                      <p className="mt-0.5 text-[var(--c2-muted)]">{n.cons}</p>
                    </div>
                  </div>
                </div>
                <div className="mt-4 flex items-center justify-between border-t border-[var(--c2-border)] pt-3 text-xs">
                  <button
                    type="button"
                    onClick={() => openDrawer({ slug: d.slug, name: d.name }, `Tell me more about staying in ${n.name}, ${d.name} for ${TRAVELER_TYPE_LABELS[traveler].toLowerCase()}.`)}
                    className="font-medium text-[var(--c2-accent)] underline"
                  >
                    Ask about {n.name}
                  </button>
                  <button
                    type="button"
                    onClick={() => togglePin({ id: pinId, label: n.name, kind: "neighborhood", destination: d.slug })}
                    className={`rounded-full px-3 py-1 font-semibold ${
                      pinned
                        ? "bg-[var(--c2-accent)] text-white"
                        : "border border-[var(--c2-border-strong)] bg-white text-[var(--c2-ink)]"
                    }`}
                  >
                    {pinned ? "✓ Pinned" : "+ Pin area"}
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    );
  }

  if (tab === "things-to-do") {
    const all = placesFor(d.slug);
    const filtered = all.filter((p) => {
      if (sightFilter === "must-see") return p.tier === "must-see";
      if (sightFilter === "book") return Boolean(p.bookAhead);
      if (sightFilter === "kids") return p.kidFriendly;
      if (sightFilter === "stepFree") return p.stepFree;
      if (sightFilter === "rainy") return p.rainyDay;
      if (sightFilter === "free") return p.priceLevel === 0;
      return sightFilter === "all";
    });
    const filters: { key: typeof sightFilter; label: string }[] = [
      { key: "all", label: `All (${all.length})` },
      { key: "must-see", label: "Must see" },
      { key: "book", label: "Book ahead" },
      { key: "kids", label: "Kid-friendly" },
      { key: "stepFree", label: "Step-free" },
      { key: "rainy", label: "Rainy day" },
      { key: "free", label: "Free" },
    ];
    return (
      <div className="space-y-6">
        <div className="flex flex-wrap gap-1.5" role="group" aria-label="Filter sights">
          {filters.map((f) => (
            <button
              key={f.key}
              type="button"
              onClick={() => setSightFilter(f.key)}
              className={`rounded-full px-3 py-1.5 text-xs font-medium ${
                sightFilter === f.key
                  ? "bg-[var(--c2-ink)] text-white"
                  : "border border-[var(--c2-border)] bg-[var(--c2-surface)] text-[var(--c2-ink)] hover:border-[var(--c2-accent)]"
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>

        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((p: Place) => {
            const pinned = isPinned(p.id);
            return (
              <article key={p.id} className="flex flex-col justify-between rounded-2xl border border-[var(--c2-border)] bg-[var(--c2-surface)] p-4">
                <div className="space-y-2">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <span className="text-[11px] font-medium uppercase tracking-wider text-[var(--c2-accent)]">
                        {p.neighborhood} · {p.tier.replace("-", " ")}
                      </span>
                      <h3 className="text-base font-semibold">{p.name}</h3>
                    </div>
                    <span className="c2-mono text-xs text-[var(--c2-muted)]">
                      {p.priceLevel === 0 ? "Free" : sym.repeat(p.priceLevel)}
                    </span>
                  </div>
                  <p className="text-xs leading-relaxed text-[var(--c2-ink)]">{p.description}</p>
                  <p className="text-xs text-[var(--c2-muted)]">{p.why}</p>
                  <div className="flex flex-wrap gap-1">
                    <span className="rounded-full bg-[var(--c2-well)] px-2 py-0.5 text-[11px]">{p.timeNeeded}</span>
                    {p.bookAhead && (
                      <span className="rounded-full bg-[var(--c2-amber-soft)] px-2 py-0.5 text-[11px] font-medium text-[var(--c2-amber)]">
                        Book: {p.bookAhead}
                      </span>
                    )}
                    {p.stepFree && (
                      <span className="rounded-full bg-[var(--c2-accent-soft)] px-2 py-0.5 text-[11px] text-[var(--c2-accent-ink)]">
                        Step-free
                      </span>
                    )}
                    {p.kidFriendly && (
                      <span className="rounded-full bg-[var(--c2-well)] px-2 py-0.5 text-[11px]">Kids</span>
                    )}
                  </div>
                </div>
                <div className="mt-3 flex items-center justify-end border-t border-[var(--c2-border)] pt-2.5">
                  <button
                    type="button"
                    onClick={() => togglePin({ id: p.id, label: p.name, kind: "sight", destination: d.slug })}
                    className={`rounded-full px-3 py-1 text-xs font-semibold ${
                      pinned
                        ? "bg-[var(--c2-accent)] text-white"
                        : "border border-[var(--c2-border)] bg-[var(--c2-bg)] text-[var(--c2-ink)]"
                    }`}
                  >
                    {pinned ? "✓ Pinned" : "+ Pin to brief"}
                  </button>
                </div>
              </article>
            );
          })}
        </div>

        {/* 3-day outline + Day trips */}
        {d.itineraries?.map((it) => (
          <section key={it.days} className="space-y-3">
            <h2 className="text-xl font-semibold">{d.name} in {it.days} calm days</h2>
            <ol className="grid gap-3 md:grid-cols-3">
              {it.plan.map((day, idx) => (
                <li key={idx} className="rounded-2xl border border-[var(--c2-border)] bg-[var(--c2-surface)] p-4">
                  <div className="text-xs font-semibold uppercase text-[var(--c2-accent)]">Day {idx + 1}</div>
                  <h3 className="mt-1 text-base font-semibold">{day.title}</h3>
                  <ul className="mt-2 list-disc space-y-0.5 pl-4 text-xs text-[var(--c2-ink)]">
                    {day.placeIds.map((id) => (
                      <li key={id}>{placeById(id)?.name ?? id}</li>
                    ))}
                  </ul>
                  {day.notes && <p className="mt-2 text-xs text-[var(--c2-muted)]">{day.notes}</p>}
                </li>
              ))}
            </ol>
          </section>
        ))}

        {d.dayTrips?.length ? (
          <section className="space-y-3">
            <h2 className="text-xl font-semibold">Day trips</h2>
            <div className="grid gap-3 sm:grid-cols-3">
              {d.dayTrips.map((t) => {
                const linked = getDestination(t.destination);
                return (
                  <div key={t.destination} className="rounded-2xl border border-[var(--c2-border)] bg-[var(--c2-surface)] p-4 text-sm">
                    <div className="c2-mono text-xs font-semibold text-[var(--c2-accent)]">{t.travelTime}</div>
                    <h3 className="mt-0.5 font-semibold">
                      {linked ? (
                        <Link href={conceptGuidePath(2, linked)} className="underline">
                          {linked.name}
                        </Link>
                      ) : (
                        t.destination
                      )}
                    </h3>
                    <p className="mt-1 text-xs text-[var(--c2-muted)]">{t.how}</p>
                  </div>
                );
              })}
            </div>
          </section>
        ) : null}
      </div>
    );
  }

  if (tab === "costs") {
    const cur = d.currency ?? "USD";
    return (
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[var(--c2-border)] bg-[var(--c2-surface)] p-4">
          <div>
            <h2 className="text-base font-semibold">Estimate your trip total (per person)</h2>
            <p className="text-xs text-[var(--c2-muted)]">Sample guide figures · sharing a double room</p>
          </div>
          <div className="flex items-center gap-1.5" role="radiogroup" aria-label="Trip length in days">
            {[3, 4, 5, 7].map((days) => (
              <button
                key={days}
                type="button"
                role="radio"
                aria-checked={tripDays === days}
                onClick={() => setTripDays(days)}
                className={`rounded-lg px-3 py-1.5 text-xs font-semibold ${
                  tripDays === days
                    ? "bg-[var(--c2-accent)] text-white"
                    : "bg-[var(--c2-well)] text-[var(--c2-ink)]"
                }`}
              >
                {days} days
              </button>
            ))}
          </div>
        </div>

        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {d.budget?.map((b) => {
            const daily = b.stay + b.food + b.transport + b.activities;
            const total = daily * tripDays;
            const isMid = b.tier === "Mid";
            return (
              <div
                key={b.tier}
                className={`rounded-2xl border p-4 ${
                  isMid
                    ? "border-[var(--c2-accent)] bg-[var(--c2-accent-soft)]/50"
                    : "border-[var(--c2-border)] bg-[var(--c2-surface)]"
                }`}
              >
                <div className="text-xs font-semibold uppercase tracking-wider text-[var(--c2-muted)]">{b.tier}</div>
                <div className="mt-1 text-2xl font-bold tabular-nums">
                  <Money amount={total} currency={cur} />
                </div>
                <div className="text-xs text-[var(--c2-muted)]">
                  for {tripDays} days (<Money amount={daily} currency={cur} />/day)
                </div>
                <dl className="mt-3 space-y-1 border-t border-[var(--c2-border)] pt-3 text-xs">
                  <div className="flex justify-between">
                    <dt className="text-[var(--c2-muted)]">Stay</dt>
                    <dd className="c2-mono font-medium"><Money amount={b.stay} currency={cur} /></dd>
                  </div>
                  <div className="flex justify-between">
                    <dt className="text-[var(--c2-muted)]">Food</dt>
                    <dd className="c2-mono font-medium"><Money amount={b.food} currency={cur} /></dd>
                  </div>
                  <div className="flex justify-between">
                    <dt className="text-[var(--c2-muted)]">Transit</dt>
                    <dd className="c2-mono font-medium"><Money amount={b.transport} currency={cur} /></dd>
                  </div>
                  <div className="flex justify-between">
                    <dt className="text-[var(--c2-muted)]">Activities</dt>
                    <dd className="c2-mono font-medium"><Money amount={b.activities} currency={cur} /></dd>
                  </div>
                </dl>
              </div>
            );
          })}
        </div>

        {d.everydayPrices && (
          <section className="space-y-3">
            <h2 className="text-xl font-semibold">Everyday prices</h2>
            <ul className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
              {d.everydayPrices.map((p) => (
                <li key={p.item} className="flex justify-between gap-2 rounded-xl border border-[var(--c2-border)] bg-[var(--c2-surface)] px-3.5 py-2.5 text-sm">
                  <span>{p.item}</span>
                  <span className="c2-mono font-semibold"><Money amount={p.price} currency={cur} /></span>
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
          <section className="space-y-3">
            <h2 className="text-xl font-semibold">Getting there &amp; entry</h2>
            <div className="rounded-2xl border border-[var(--c2-border)] bg-[var(--c2-surface)] p-4 text-sm">
              <div className="text-xs font-semibold uppercase tracking-wider text-[var(--c2-accent)]">
                US Entry rules · checked {g.entryRules.asOf}
              </div>
              <p className="mt-1">{g.entryRules.summary}</p>
              <a href={g.entryRules.url} target="_blank" rel="noreferrer" className="mt-2 inline-block text-xs font-semibold text-[var(--c2-accent)] underline">
                Official page →
              </a>
            </div>
            <div className="grid gap-3 md:grid-cols-3">
              {g.transfers.map((t) => (
                <div key={t.option} className="rounded-2xl border border-[var(--c2-border)] bg-[var(--c2-surface)] p-4 text-sm">
                  <div className="font-semibold">{t.option}</div>
                  <div className="c2-mono mt-1 text-xs text-[var(--c2-accent-ink)]">{t.minutes} min · {t.cost}</div>
                  {t.notes && <p className="mt-1 text-xs text-[var(--c2-muted)]">{t.notes}</p>}
                </div>
              ))}
            </div>
          </section>
        )}
        {d.gettingAround && (
          <section className="grid gap-3 md:grid-cols-3">
            <div className="rounded-2xl border border-[var(--c2-border)] bg-[var(--c2-surface)] p-4 md:col-span-2">
              <div className="flex items-center gap-2">
                <h2 className="text-base font-semibold">Walkability &amp; transit</h2>
                <C2Meter value={d.gettingAround.walkability} />
              </div>
              <p className="mt-2 text-sm">{d.gettingAround.summary}</p>
              {d.gettingAround.passes && <p className="mt-1 text-xs text-[var(--c2-muted)]">{d.gettingAround.passes}</p>}
            </div>
            <div className="rounded-2xl border border-[var(--c2-border)] bg-[var(--c2-surface)] p-4">
              <h3 className="text-base font-semibold">Driving</h3>
              <p className="mt-2 text-sm text-[var(--c2-muted)]">{d.gettingAround.car}</p>
            </div>
          </section>
        )}
      </div>
    );
  }

  if (tab === "food" && d.food) {
    return (
      <div className="space-y-4">
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {d.food.dishes.map((x) => (
            <div key={x.name} className="rounded-2xl border border-[var(--c2-border)] bg-[var(--c2-surface)] p-4">
              <h3 className="text-base font-semibold">{x.name}</h3>
              <p className="mt-1 text-sm text-[var(--c2-muted)]">{x.note}</p>
            </div>
          ))}
        </div>
        <div className="rounded-2xl bg-[var(--c2-accent-soft)] p-4 text-sm text-[var(--c2-ink)]">
          <strong className="text-[var(--c2-accent-ink)]">Practical dining note:</strong> {d.food.tips}
        </div>
      </div>
    );
  }

  if (tab === "events") {
    const events = [...(d.events ?? [])].sort((a, b) => a.month - b.month);
    return (
      <div className="grid gap-3 sm:grid-cols-2">
        {events.map((e) => (
          <div
            key={e.name}
            className={`rounded-2xl border p-4 ${
              month === e.month - 1
                ? "border-[var(--c2-accent)] bg-[var(--c2-accent-soft)]/50"
                : "border-[var(--c2-border)] bg-[var(--c2-surface)]"
            }`}
          >
            <span className="c2-mono text-xs font-semibold uppercase text-[var(--c2-accent)]">
              {MONTH_LONG[e.month - 1]}
            </span>
            <h3 className="mt-0.5 text-base font-semibold">{e.name}</h3>
            <p className="mt-1 text-sm text-[var(--c2-muted)]">{e.description}</p>
          </div>
        ))}
      </div>
    );
  }

  if (tab === "safety") {
    const p = d.practical;
    return (
      <div className="space-y-6">
        {d.advisory && (
          <div className={`rounded-2xl p-4 text-sm ${d.advisory.level >= 3 ? "bg-[var(--c2-alert-soft)]" : "bg-[var(--c2-accent-soft)]"}`}>
            <strong className={d.advisory.level >= 3 ? "text-[var(--c2-alert)]" : "text-[var(--c2-accent-ink)]"}>
              US Travel Advisory: Level {d.advisory.level}.
            </strong>{" "}
            {d.advisory.summary}{" "}
            <a href={d.advisory.url} target="_blank" rel="noreferrer" className="font-semibold text-[var(--c2-accent)] underline">
              State Department ({d.advisory.asOf})
            </a>
          </div>
        )}
        {p && (
          <div className="grid gap-3 sm:grid-cols-2">
            {[
              ["Staying safe", p.safetyNotes],
              ["Common scams", p.scams],
              ["Emergency", p.emergency],
              ["Accessibility", p.accessibility],
              ["Languages", p.languages],
              ["Plugs & power", p.plugs],
              ["Tipping", p.tipping],
              ["Tap water", p.tapWater],
            ].map(([k, v]) => (
              <div key={k} className="rounded-2xl border border-[var(--c2-border)] bg-[var(--c2-surface)] p-4">
                <div className="text-xs font-semibold uppercase tracking-wider text-[var(--c2-muted)]">{k}</div>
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
        <h2 className="text-xl font-semibold">Expert reviews</h2>
        <p className="text-xs text-[var(--c2-muted)]">
          Estimated scores are scored by Somewhere Easy from the expert&apos;s published review, never presented as their
          own score.
        </p>
        <div className="grid gap-3 md:grid-cols-2">
          {d.expertReviews?.map((r) => (
            <article key={r.expert} className="rounded-2xl border border-[var(--c2-border)] bg-[var(--c2-surface)] p-4 space-y-2">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <h3 className="font-semibold">{r.expert}</h3>
                  <p className="text-xs text-[var(--c2-muted)]">{r.role}</p>
                </div>
                <div className="text-right">
                  <div className="text-xl font-bold tabular-nums">{r.scores.overall.toFixed(1)}</div>
                  <span className="rounded-full bg-[var(--c2-well)] px-2 py-0.5 text-[10px] font-semibold">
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
          <h2 className="text-xl font-semibold">Traveler reviews</h2>
          <Link href={conceptSignupPath(2, { next: "review", destination: d.slug })} className="rounded-xl bg-[var(--c2-accent)] px-3.5 py-2 text-xs font-semibold text-white">
            Review your trip
          </Link>
        </div>
        <div className="space-y-3">
          {d.travelerReviews?.map((r, i) => {
            const sameType = r.travelerType === traveler;
            return (
              <article
                key={i}
                className={`rounded-2xl border p-4 space-y-1.5 ${
                  sameType
                    ? "border-[var(--c2-accent)] bg-[var(--c2-accent-soft)]/40"
                    : "border-[var(--c2-border)] bg-[var(--c2-surface)]"
                }`}
              >
                <div className="flex flex-wrap items-center gap-2 text-xs">
                  <span className="c2-mono font-bold">{r.scores.overall.toFixed(1)}/5</span>
                  <span className="font-semibold">{TRAVELER_TYPE_LABELS[r.travelerType]}</span>
                  {sameType && (
                    <span className="rounded-full bg-[var(--c2-accent)] px-2 py-0.5 text-[10px] font-semibold text-white">
                      Matches your profile
                    </span>
                  )}
                  <span className="text-[var(--c2-muted)]">· {r.tripDays} days · {r.month}</span>
                  {!r.wouldReturn && (
                    <span className="rounded-full bg-[var(--c2-amber-soft)] px-2 py-0.5 text-[10px] font-semibold text-[var(--c2-amber)]">
                      Wouldn&apos;t return
                    </span>
                  )}
                </div>
                <p className="text-sm">{r.text}</p>
              </article>
            );
          })}
        </div>
      </section>
    </div>
  );
}
