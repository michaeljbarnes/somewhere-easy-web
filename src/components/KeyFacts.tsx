"use client";

import { useState } from "react";
import type { Destination } from "@/lib/types";
import { RATING_LABELS } from "@/lib/types";
import type { RatingSummary } from "@/lib/ratings";
import { airportByCode, driveTime, flightTime, formatHours } from "@/lib/geo";
import { usePrefs } from "./Prefs";
import { Money } from "./Money";
import { AirportSelect, CurrencySelect } from "./PrefControls";
import { Stars } from "./Stars";

interface Props {
  d: Destination;
  ratings: RatingSummary;
  bestMonths: string;
  continent: string;
  reviewsHref: string;
}

function Tile({ label, children, sub }: { label: string; children: React.ReactNode; sub?: React.ReactNode }) {
  return (
    <div className="min-w-0 rounded-xl border border-line bg-card px-4 py-3">
      <div className="text-xs font-medium uppercase tracking-wide text-muted">{label}</div>
      <div className="mt-1 text-lg font-semibold leading-snug text-ink">{children}</div>
      {sub && <div className="mt-0.5 text-sm text-muted">{sub}</div>}
    </div>
  );
}

export function KeyFacts({ d, ratings, bestMonths, continent, reviewsHref }: Props) {
  const [open, setOpen] = useState(false);
  const { airport } = usePrefs();
  const home = airportByCode(airport);
  const flight = flightTime(home, d);
  const drive = driveTime(home, d.coordinates, home.continent === continent);
  const mid = d.budget?.find((b) => b.tier === "Mid");
  const midTotal = mid ? mid.stay + mid.food + mid.transport + mid.activities : null;

  return (
    <section aria-label="Key facts" className="space-y-3">
      <div className="grid grid-cols-2 gap-3 md:grid-cols-5">
        <button
          type="button"
          onClick={() => setOpen((o) => !o)}
          aria-expanded={open}
          className="col-span-2 rounded-xl border border-line bg-card px-4 py-3 text-left hover:border-sea focus:outline-2 focus:outline-sea md:col-span-1"
        >
          <div className="text-xs font-medium uppercase tracking-wide text-muted">Overall rating</div>
          {ratings.overall !== null ? (
            <>
              <div className="mt-1 flex items-baseline gap-2">
                <span className="text-lg font-semibold">{ratings.overall.toFixed(1)}</span>
                <Stars value={ratings.overall} />
              </div>
              <div className="mt-0.5 text-sm text-sea">
                {ratings.count} reviews · {open ? "Hide" : "See"} breakdown
              </div>
            </>
          ) : (
            <div className="mt-1 text-lg font-semibold">No reviews yet</div>
          )}
        </button>

        <Tile label="Best months">{bestMonths}</Tile>

        <Tile label="Mid budget" sub="per person, per day">
          {midTotal !== null && d.currency ? <Money amount={midTotal} currency={d.currency} /> : "Not yet"}
        </Tile>

        <Tile
          label={`From ${home.city}`}
          sub={
            drive !== null ? (
              <>or about {formatHours(drive)} by car</>
            ) : flight.known ? (
              "direct flight"
            ) : (
              "estimate, with one stop"
            )
          }
        >
          {flight.hours === 0 ? "You're here" : `${flight.known ? "" : "About "}${formatHours(flight.hours)}`}
        </Tile>

        <Tile label="Days needed">{d.daysNeeded ?? "Varies"}</Tile>
      </div>

      <div className="flex flex-wrap items-center gap-4">
        <AirportSelect />
        <CurrencySelect local={d.currency} />
      </div>

      {open && ratings.categories.length > 0 && (
        <div className="rounded-xl border border-line bg-card p-4">
          <div className="mb-3 flex flex-wrap items-baseline justify-between gap-2">
            <h2 className="text-lg">Rating breakdown</h2>
            <span className="text-sm text-muted">
              Experts {ratings.expertOverall?.toFixed(1) ?? "n/a"} · Travelers{" "}
              {ratings.travelerOverall?.toFixed(1) ?? "n/a"} ({ratings.travelerCount})
            </span>
          </div>
          <ul className="grid gap-x-8 gap-y-2 sm:grid-cols-2">
            {ratings.categories.map((c) => (
              <li key={c.key} className="flex items-center gap-3 text-sm">
                <span className="w-28 shrink-0 text-muted">{RATING_LABELS[c.key]}</span>
                <span className="h-2 flex-1 overflow-hidden rounded-full bg-sea-soft">
                  <span className="block h-full rounded-full bg-sea" style={{ width: `${(c.value / 5) * 100}%` }} />
                </span>
                <span className="w-8 text-right font-medium">{c.value.toFixed(1)}</span>
              </li>
            ))}
          </ul>
          <a href={reviewsHref} className="mt-3 inline-block text-sm text-sea underline">
            Read the reviews
          </a>
        </div>
      )}
    </section>
  );
}
