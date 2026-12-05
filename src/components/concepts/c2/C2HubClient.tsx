"use client";

import Link from "next/link";
import { useEffect } from "react";
import type { Destination } from "@/lib/types";
import { TRAVELER_TYPE_LABELS } from "@/lib/types";
import { bestMonths, isFullGuide } from "@/lib/content";
import { C2LensBar } from "./C2Shell";
import { useC2Brief } from "./C2BriefContext";
import { bookAheadCount, conceptComparePath, conceptGuidePath, conceptSummary } from "../shared";

export function C2HubClient({
  hub,
  ranked,
}: {
  hub: Destination;
  ranked: { destination: Destination; score: number }[];
}) {
  const { traveler, togglePin, isPinned, openDrawer, setPageDestination } = useC2Brief();
  useEffect(() => {
    setPageDestination({ slug: hub.slug, name: hub.name });
  }, [hub.slug, hub.name, setPageDestination]);
  const fitsHub = hub.goodFor.includes(traveler);
  const warnsHub = hub.notFor.includes(traveler);

  return (
    <div className="space-y-6">
      <C2LensBar localCurrency={hub.currency} compact />

      {/* Live Fit Callout for the Country */}
      <div
        className={`rounded-2xl border p-5 ${
          warnsHub
            ? "border-[var(--c2-amber)]/40 bg-[var(--c2-amber-soft)]"
            : "border-[var(--c2-accent)]/30 bg-[var(--c2-accent-soft)]/60"
        }`}
      >
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="space-y-1 max-w-2xl">
            <span
              className={`inline-block rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                warnsHub ? "bg-[var(--c2-amber)] text-white" : "bg-[var(--c2-accent)] text-white"
              }`}
            >
              {warnsHub
                ? `Heads-up for ${TRAVELER_TYPE_LABELS[traveler]}`
                : fitsHub
                  ? `Strong match for ${TRAVELER_TYPE_LABELS[traveler]}`
                  : `${hub.name} for ${TRAVELER_TYPE_LABELS[traveler]}`}
            </span>
            <p className="c2-editorial text-2xl text-[var(--c2-ink)]">
              {warnsHub
                ? `${hub.name} has historic cobbles and steps — pick flatter bases or compare London.`
                : `Start in Rome and link Florence or Venice by direct high-speed rail — ask the planner to sequence your dates.`}
            </p>
          </div>
          <button
            type="button"
            onClick={() =>
              openDrawer(
                { slug: hub.slug, name: hub.name },
                `How should ${TRAVELER_TYPE_LABELS[traveler].toLowerCase()} plan a first trip to ${hub.name}?`,
              )
            }
            className="rounded-xl bg-[var(--c2-ink)] px-4 py-2 text-xs font-semibold text-white hover:bg-[var(--c2-accent)]"
          >
            Ask planner about {hub.name} →
          </button>
        </div>
      </div>

      {/* Ranked places inside hub with fit chips + Pin */}
      {ranked.length > 0 && (
        <section className="space-y-3">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <h2 className="text-xl font-semibold">Best places in {hub.name}</h2>
            <Link href={conceptComparePath(2, "rome", "london")} className="text-xs font-semibold text-[var(--c2-accent)] underline">
              Compare Rome vs London →
            </Link>
          </div>

          <div className="grid gap-3 md:grid-cols-2">
            {ranked.map(({ destination: dest, score }, i) => {
              const full = isFullGuide(dest);
              const fitsDest = dest.goodFor.includes(traveler);
              const warnsDest = dest.notFor.includes(traveler);
              const ahead = full ? bookAheadCount(dest) : 0;
              const pinned = isPinned(`dest-${dest.slug}`);

              return (
                <article
                  key={dest.slug}
                  className={`flex flex-col justify-between rounded-2xl border p-4 ${
                    fitsDest
                      ? "border-[var(--c2-accent)]/50 bg-[var(--c2-surface)]"
                      : "border-[var(--c2-border)] bg-[var(--c2-surface)]"
                  }`}
                >
                  <div className="space-y-2">
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="c2-mono rounded-lg bg-[var(--c2-well)] px-2 py-0.5 text-xs font-bold">
                          #{i + 1}
                        </span>
                        <h3 className="text-lg font-bold">
                          <Link href={conceptGuidePath(2, dest)} className="hover:text-[var(--c2-accent)]">
                            {dest.name}
                          </Link>
                        </h3>
                        {fitsDest && (
                          <span className="rounded-full bg-[var(--c2-accent-soft)] px-2 py-0.5 text-[11px] font-semibold text-[var(--c2-accent-ink)]">
                            Matches profile
                          </span>
                        )}
                        {warnsDest && (
                          <span className="rounded-full bg-[var(--c2-amber-soft)] px-2 py-0.5 text-[11px] font-semibold text-[var(--c2-amber)]">
                            Plan ahead
                          </span>
                        )}
                      </div>
                      <span className="c2-mono text-sm font-bold">{score.toFixed(1)}</span>
                    </div>
                    <p className="text-sm text-[var(--c2-muted)]">{conceptSummary(dest)}</p>
                    <div className="flex flex-wrap items-center gap-4 pt-1 text-xs">
                      {full ? (
                        <>
                          <span className="text-[var(--c2-muted)]">Best: {bestMonths(dest)}</span>
                          <span className="font-medium text-[var(--c2-accent-ink)]">{ahead} timed sights to book</span>
                        </>
                      ) : (
                        <span className="text-[var(--c2-muted)]">Summary preview · add to brief to plan with chat</span>
                      )}
                    </div>
                  </div>
                  <div className="mt-4 flex items-center justify-between border-t border-[var(--c2-border)] pt-3 text-xs">
                    <Link
                      href={conceptGuidePath(2, dest)}
                      className="font-semibold text-[var(--c2-accent)] underline"
                    >
                      {full ? `Read full ${dest.name} guide →` : `Preview ${dest.name} →`}
                    </Link>
                    <button
                      type="button"
                      onClick={() => togglePin({ id: `dest-${dest.slug}`, label: dest.name, kind: "destination", destination: dest.slug })}
                      className={`rounded-full px-2.5 py-1 font-semibold ${
                        pinned
                          ? "bg-[var(--c2-accent)] text-white"
                          : "border border-[var(--c2-border)] bg-[var(--c2-bg)] text-[var(--c2-ink)]"
                      }`}
                    >
                      {pinned ? "✓ Pinned" : "+ Pin"}
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        </section>
      )}
    </div>
  );
}
