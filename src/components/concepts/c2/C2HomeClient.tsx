"use client";

import Link from "next/link";
import type { Destination } from "@/lib/types";
import { TRAVELER_TYPE_LABELS } from "@/lib/types";
import { bestMonths, isFullGuide, MONTH_LONG } from "@/lib/content";
import { summarize } from "@/lib/ratings";
import { Money } from "@/components/Money";
import { FlightCell } from "@/components/CompareTravel";
import { C2LensBar } from "./C2Shell";
import { useC2Brief } from "./C2BriefContext";
import { C2Meter } from "./C2GuideViews";
import { bookAheadCount, conceptComparePath, conceptGuidePath, conceptSummary, cToF, midDailyTotal } from "../shared";

export function C2HomeClient({
  fullGuides,
  countries,
}: {
  fullGuides: Destination[];
  countries: Destination[];
}) {
  const { traveler, month, togglePin, isPinned, openDrawer } = useC2Brief();

  // Sort destinations live by how well they fit the reader's active profile & month
  const scored = fullGuides
    .map((d) => {
      const fit = d.travelerFit?.[traveler] ?? 3;
      const mScore = month !== null && d.months ? d.months[month].rating : 4;
      return { d, fit, mScore, combined: fit * 2 + mScore };
    })
    .sort((a, b) => b.combined - a.combined);

  return (
    <div className="space-y-8">
      {/* Opening thesis — zero giant stock photo, zero empty search box */}
      <header className="space-y-3">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-[var(--c2-accent-soft)] px-3 py-1 text-xs font-semibold text-[var(--c2-accent-ink)]">
          Set once · Handled everywhere
        </span>
        <h1 className="c2-editorial text-4xl leading-[1.08] text-[var(--c2-ink)] sm:text-5xl">
          Set your trip once. Let every guide do the <span className="italic text-[var(--c2-accent)]">sorting</span>.
        </h1>
        <p className="max-w-2xl text-base leading-relaxed text-[var(--c2-muted)]">
          Choose who is traveling, when, and your home airport once. Every city, neighborhood, and budget narrows down
          to what fits — and flows straight into your planner chat and booking brief.
        </p>
      </header>

      {/* Interactive Trip Profile Bar */}
      <C2LensBar />

      {/* Live-Scored Full Guides */}
      <section className="space-y-4">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h2 className="text-xl font-semibold">
            Ranked for {TRAVELER_TYPE_LABELS[traveler].toLowerCase()}
            {month !== null ? ` in ${MONTH_LONG[month]}` : ""}
          </h2>
          <Link
            href={conceptComparePath(2, "rome", "london")}
            className="text-xs font-semibold text-[var(--c2-accent)] underline"
          >
            Compare Rome vs London with this lens →
          </Link>
        </div>

        <div className="grid gap-4 md:grid-cols-2">
          {scored.map(({ d, fit, mScore }, idx) => {
            const r = summarize(d);
            const mid = midDailyTotal(d);
            const mInfo = month !== null && d.months ? d.months[month] : null;
            const pinned = isPinned(`dest-${d.slug}`);
            const bestHood = d.neighborhoods?.find((n) => n.bestFor.includes(traveler)) ?? d.neighborhoods?.[0];
            const caution = fit <= 2 || (mInfo && mInfo.rating <= 2);

            return (
              <article
                key={d.slug}
                className={`flex flex-col justify-between rounded-2xl border p-5 transition-colors ${
                  idx === 0 && !caution
                    ? "border-[var(--c2-accent)] bg-[var(--c2-surface)] shadow-sm"
                    : "border-[var(--c2-border)] bg-[var(--c2-surface)]"
                }`}
              >
                <div className="space-y-3.5">
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div>
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span
                          className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                            caution
                              ? "bg-[var(--c2-amber-soft)] text-[var(--c2-amber)]"
                              : idx === 0
                                ? "bg-[var(--c2-accent)] text-white"
                                : "bg-[var(--c2-accent-soft)] text-[var(--c2-accent-ink)]"
                          }`}
                        >
                          {caution ? "Watch trade-offs" : idx === 0 ? "Top match for you" : "Strong match"}
                        </span>
                        <span className="c2-mono text-xs text-[var(--c2-muted)]">Overall {r.overall?.toFixed(1)}</span>
                      </div>
                      <h3 className="mt-1.5 text-2xl font-bold text-[var(--c2-ink)]">
                        <Link href={conceptGuidePath(2, d)} className="hover:text-[var(--c2-accent)]">
                          {d.name}
                        </Link>
                      </h3>
                    </div>

                    <button
                      type="button"
                      onClick={() => togglePin({ id: `dest-${d.slug}`, label: d.name, kind: "destination", destination: d.slug })}
                      className={`rounded-full px-3 py-1 text-xs font-semibold ${
                        pinned
                          ? "bg-[var(--c2-accent)] text-white"
                          : "border border-[var(--c2-border)] bg-[var(--c2-bg)] text-[var(--c2-ink)]"
                      }`}
                    >
                      {pinned ? "✓ Pinned" : "+ Pin"}
                    </button>
                  </div>

                  {/* Live Fit + Month Bars */}
                  <div className="grid grid-cols-2 gap-3 rounded-xl bg-[var(--c2-bg)] p-3 text-xs">
                    <div>
                      <div className="text-[var(--c2-muted)]">{TRAVELER_TYPE_LABELS[traveler]} fit</div>
                      <div className="mt-1 flex items-center gap-2">
                        <C2Meter value={fit} tone={fit <= 2 ? "amber" : "accent"} />
                        <span className="c2-mono font-semibold">{fit}/5</span>
                      </div>
                    </div>
                    <div>
                      <div className="text-[var(--c2-muted)]">
                        {month !== null ? MONTH_LONG[month] : "Best months"}
                      </div>
                      <div className="mt-1 flex items-center gap-2">
                        {mInfo ? (
                          <>
                            <C2Meter value={mScore} tone={mScore <= 2 ? "amber" : "accent"} />
                            <span className="c2-mono font-semibold">{cToF(mInfo.highC)}°F</span>
                          </>
                        ) : (
                          <span className="font-semibold text-[var(--c2-ink)]">{bestMonths(d)}</span>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Tailored calm planner note */}
                  <p className="text-sm leading-relaxed text-[var(--c2-ink)]">
                    {fit <= 2 && d.notForNote
                      ? d.notForNote
                      : mInfo?.note
                        ? `${MONTH_LONG[month!]}: ${mInfo.note}. ${bestHood ? `Best base: ${bestHood.name}.` : ""}`
                        : conceptSummary(d)}
                  </p>

                  {/* Live budget + flight + booking strip */}
                  <div className="flex flex-wrap gap-x-5 gap-y-1 border-t border-[var(--c2-border)] pt-3 text-xs text-[var(--c2-muted)]">
                    <span>
                      Mid budget:{" "}
                      <strong className="c2-mono text-[var(--c2-ink)]">
                        {mid && d.currency ? <Money amount={mid} currency={d.currency} /> : "—"}
                      </strong>
                      /day
                    </span>
                    <span>
                      Flight: <strong className="c2-mono text-[var(--c2-ink)]"><FlightCell to={d} /></strong>
                    </span>
                    <span>
                      Book ahead:{" "}
                      <strong className="c2-mono text-[var(--c2-ink)]">{bookAheadCount(d)} sights</strong>
                    </span>
                  </div>
                </div>

                {/* Clear CTA actions */}
                <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-[var(--c2-border)] pt-3">
                  <div className="flex flex-wrap gap-2 text-xs">
                    <Link
                      href={conceptGuidePath(2, d)}
                      className="rounded-lg bg-[var(--c2-ink)] px-3 py-1.5 font-semibold text-white hover:bg-[var(--c2-accent)]"
                    >
                      Open {d.name} guide
                    </Link>
                    <Link
                      href={conceptGuidePath(2, d, "where-to-stay")}
                      className="rounded-lg border border-[var(--c2-border)] bg-[var(--c2-bg)] px-2.5 py-1.5 font-medium text-[var(--c2-ink)] hover:border-[var(--c2-accent)]"
                    >
                      Stay
                    </Link>
                    <Link
                      href={conceptGuidePath(2, d, "when-to-go")}
                      className="rounded-lg border border-[var(--c2-border)] bg-[var(--c2-bg)] px-2.5 py-1.5 font-medium text-[var(--c2-ink)] hover:border-[var(--c2-accent)]"
                    >
                      When
                    </Link>
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      openDrawer(
                        { slug: d.slug, name: d.name },
                        `Plan ${d.daysNeeded ?? "3 to 4"} days in ${d.name} for ${TRAVELER_TYPE_LABELS[traveler].toLowerCase()}${month !== null ? ` in ${MONTH_LONG[month]}` : ""}.`,
                      )
                    }
                    className="text-xs font-semibold text-[var(--c2-accent)] underline"
                  >
                    Chat with profile →
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      </section>

      {/* Country Hubs */}
      <section className="space-y-3">
        <h2 className="text-xl font-semibold">Explore countries in Europe</h2>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {countries.map((c) => {
            const fits = c.goodFor.includes(traveler);
            const warn = c.notFor.includes(traveler);
            return (
              <Link
                key={c.slug}
                href={conceptGuidePath(2, c)}
                className={`rounded-2xl border p-4 transition-colors hover:border-[var(--c2-accent)] ${
                  fits
                    ? "border-[var(--c2-accent)]/40 bg-[var(--c2-accent-soft)]/35"
                    : "border-[var(--c2-border)] bg-[var(--c2-surface)]"
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-base font-bold text-[var(--c2-ink)]">{c.name}</span>
                  {fits && (
                    <span className="rounded-full bg-[var(--c2-accent)] px-2 py-0.5 text-[10px] font-semibold text-white">
                      Good fit
                    </span>
                  )}
                  {warn && (
                    <span className="rounded-full bg-[var(--c2-amber-soft)] px-2 py-0.5 text-[10px] font-semibold text-[var(--c2-amber)]">
                      Plan ahead
                    </span>
                  )}
                </div>
                <p className="mt-1.5 text-xs leading-relaxed text-[var(--c2-muted)]">{conceptSummary(c)}</p>
                <span className="mt-2 inline-block text-xs font-semibold text-[var(--c2-accent)]">
                  {isFullGuide(c) ? "Open guide →" : "View country hub →"}
                </span>
              </Link>
            );
          })}
        </div>
      </section>
    </div>
  );
}
