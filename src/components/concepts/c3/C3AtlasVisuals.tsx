"use client";

import Link from "next/link";
import { useState } from "react";
import type { Destination, Neighborhood } from "@/lib/types";
import { TRAVELER_TYPE_LABELS } from "@/lib/types";
import { bestMonths, isFullGuide } from "@/lib/content";
import { summarize } from "@/lib/ratings";
import { airportByCode, flightTime, formatHours } from "@/lib/geo";
import { usePrefs } from "@/components/Prefs";
import {
  bookAheadCount,
  conceptComparePath,
  conceptGuidePath,
  conceptSummary,
  currencySym,
  experienceAxes,
  midDailyTotal,
} from "../shared";

/**
 * Custom multi-axis Destination Experience Profile (single city or dual comparison overlay)
 * built purely from editorial & traveler ratings (Atmosphere, Sights, Food, Value, Safety, Weather).
 * In comparison mode, plots the axes scored by both destinations so both overlays always draw cleanly.
 */
export function C3ExperienceProfile({
  primary,
  secondary,
}: {
  primary: Destination;
  secondary?: Destination;
}) {
  const primaryAll = experienceAxes(primary);
  const secondaryAll = secondary ? experienceAxes(secondary) : [];
  const secMap = new Map(secondaryAll.map((a) => [a.key, a]));
  const axes = secondary ? primaryAll.filter((a) => secMap.has(a.key)) : primaryAll;
  const secAxes = secondary ? axes.map((a) => secMap.get(a.key)!) : [];
  if (axes.length < 3) return null;

  const count = axes.length;
  const cx = 140;
  const cy = 122;
  const maxR = 72;

  const pt = (idx: number, val: number) => {
    const angle = (-90 + idx * (360 / count)) * (Math.PI / 180);
    const r = (val / 5) * maxR;
    return [cx + Math.cos(angle) * r, cy + Math.sin(angle) * r];
  };

  const polyPoints = (list: typeof axes) =>
    list.map((item, i) => pt(i, item.score).map((n) => n.toFixed(1)).join(",")).join(" ");

  const primaryRating = summarize(primary).overall;

  return (
    <figure className="rounded-xl border border-[var(--c3-border)] bg-[var(--c3-surface)] p-4">
      <div className="mb-1 flex flex-wrap items-baseline justify-between gap-2">
        <figcaption className="c3-mono text-[11px] uppercase tracking-wider text-[var(--c3-muted)]">
          {secondary
            ? "Experience profile · Overlay"
            : `Experience profile · ${primaryRating?.toFixed(1) ?? "—"}/5 overall`}
        </figcaption>
        {secondary && (
          <div className="c3-mono flex items-center gap-3 text-[10px]">
            <span className="inline-flex items-center gap-1 text-[var(--c3-brass)]">
              <span className="inline-block h-2 w-2 rounded-full bg-[var(--c3-brass)]" /> {primary.name}
            </span>
            <span className="inline-flex items-center gap-1 text-[var(--c3-accent)]">
              <span className="inline-block h-2 w-2 rounded-full bg-[var(--c3-accent)]" /> {secondary.name}
            </span>
          </div>
        )}
      </div>
      <svg
        viewBox="0 0 280 245"
        className="mx-auto h-auto w-full max-w-[280px]"
        role="img"
        aria-label={
          secondary
            ? `Experience profile comparing ${primary.name} and ${secondary.name} across ${count} rating dimensions`
            : `Experience profile for ${primary.name} across ${count} rating dimensions`
        }
      >
        {/* Concentric rings */}
        {[1, 2, 3, 4, 5].map((ring) => (
          <polygon
            key={ring}
            points={Array.from({ length: count }, (_, i) => pt(i, ring).map((n) => n.toFixed(1)).join(",")).join(" ")}
            fill="none"
            stroke="var(--c3-border)"
            strokeWidth={ring === 5 ? "1.2" : "0.75"}
            strokeDasharray={ring < 5 ? "2 2" : undefined}
          />
        ))}
        {/* Spokes + labels */}
        {axes.map((item, i) => {
          const [ex, ey] = pt(i, 5);
          const [lx, ly] = pt(i, 6.35);
          return (
            <g key={item.key}>
              <line x1={cx} y1={cy} x2={ex} y2={ey} stroke="var(--c3-border)" strokeWidth="0.9" />
              <text
                x={lx}
                y={ly}
                textAnchor="middle"
                dominantBaseline="middle"
                fontSize="9.5"
                fill="var(--c3-muted)"
                className="c3-mono"
              >
                {item.label}
              </text>
            </g>
          );
        })}

        {/* Primary polygon */}
        <polygon
          points={polyPoints(axes)}
          fill={secondary ? "var(--c3-brass)" : "var(--c3-accent)"}
          fillOpacity="0.18"
          stroke={secondary ? "var(--c3-brass)" : "var(--c3-accent)"}
          strokeWidth="2"
        />

        {/* Secondary polygon for comparison */}
        {secondary && secAxes.length === count && (
          <polygon
            points={polyPoints(secAxes)}
            fill="var(--c3-accent)"
            fillOpacity="0.18"
            stroke="var(--c3-accent)"
            strokeWidth="2"
          />
        )}

        {/* Vertices */}
        {axes.map((item, i) => {
          const [px, py] = pt(i, item.score);
          return (
            <circle
              key={`p-${item.key}`}
              cx={px}
              cy={py}
              r="3.2"
              fill={secondary ? "var(--c3-brass)" : "var(--c3-accent)"}
              stroke="var(--c3-surface)"
              strokeWidth="1.2"
            />
          );
        })}
        {secondary &&
          secAxes.map((item, i) => {
            const [px, py] = pt(i, item.score);
            return (
              <circle
                key={`s-${item.key}`}
                cx={px}
                cy={py}
                r="3.2"
                fill="var(--c3-accent)"
                stroke="var(--c3-surface)"
                strokeWidth="1.2"
              />
            );
          })}
      </svg>
    </figure>
  );
}

/**
 * Interactive Europe Route Atlas for the Concept 3 Home Page (no giant stock hero photo!).
 */
export function C3EuropeAtlas({ places }: { places: Destination[] }) {
  const { airport } = usePrefs();
  const home = airportByCode(airport);
  const [activeSlug, setActiveSlug] = useState("rome");
  const active = places.find((p) => p.slug === activeSlug) ?? places[0];

  // Clean stylized projection of Western & Southern Europe coordinates
  // lng: -11 to 17 -> x: 48 to 472; lat: 57.5 to 37.5 -> y: 36 to 284
  const proj = (lat: number, lng: number) => ({
    x: 48 + ((lng - -11) / (17 - -11)) * 424,
    y: 36 + ((57.5 - lat) / (57.5 - 37.5)) * 248,
  });

  const activeRatings = summarize(active);
  const activeFlight = flightTime(home, active);
  const romePos = proj(41.9028, 12.4964);
  const londonPos = proj(51.5072, -0.1276);
  const parisPos = proj(48.8566, 2.3522);
  const florencePos = proj(43.7696, 11.2558);
  const venicePos = proj(45.4408, 12.3155);

  return (
    <div className="grid gap-5 rounded-2xl border border-[var(--c3-border)] bg-[var(--c3-surface)] p-4 sm:p-6 lg:grid-cols-[1.25fr_0.95fr] lg:items-center">
      {/* Minimalist Cartographic Canvas */}
      <div className="relative overflow-hidden rounded-xl border border-[var(--c3-border)] bg-[var(--c3-bg)] p-3">
        <div className="c3-mono mb-2 flex flex-wrap items-center justify-between gap-2 text-[10px] uppercase tracking-wider text-[var(--c3-muted)]">
          <span>Europe Planning Atlas · Tap a city</span>
          <span className="text-[var(--c3-accent)]">Origin: {home.code} ({home.city})</span>
        </div>

        <svg
          viewBox="0 0 520 315"
          className="h-auto w-full"
          role="img"
          aria-label="Interactive map of European guides showing Rome, London, Florence, Venice, Paris, Lisbon, Edinburgh and Amalfi Coast"
        >
          {/* Cartographic graticule lines */}
          {[90, 175, 260].map((y) => (
            <line key={`h-${y}`} x1="16" y1={y} x2="504" y2={y} stroke="var(--c3-border)" strokeWidth="0.7" />
          ))}
          {[110, 220, 330, 440].map((x) => (
            <line key={`v-${x}`} x1={x} y1="16" x2={x} y2="298" stroke="var(--c3-border)" strokeWidth="0.7" />
          ))}

          {/* Atlantic arrival arcs from US airport */}
          <path
            d={`M 14 140 Q 95 95 ${londonPos.x} ${londonPos.y}`}
            fill="none"
            stroke="var(--c3-accent)"
            strokeWidth="1.3"
            strokeDasharray="4 4"
            opacity="0.65"
          />
          <path
            d={`M 14 185 Q 190 190 ${romePos.x} ${romePos.y}`}
            fill="none"
            stroke="var(--c3-brass)"
            strokeWidth="1.3"
            strokeDasharray="4 4"
            opacity="0.65"
          />

          {/* Key European rail corridors */}
          <line x1={londonPos.x} y1={londonPos.y} x2={parisPos.x} y2={parisPos.y} stroke="var(--c3-border-strong)" strokeWidth="1.5" />
          <line x1={venicePos.x} y1={venicePos.y} x2={florencePos.x} y2={florencePos.y} stroke="var(--c3-border-strong)" strokeWidth="1.5" />
          <line x1={florencePos.x} y1={florencePos.y} x2={romePos.x} y2={romePos.y} stroke="var(--c3-accent)" strokeWidth="1.8" />

          {/* Origin label on west margin */}
          <text x="18" y="120" fontSize="9" fill="var(--c3-accent)" className="c3-mono">
            {home.code} → {formatHours(flightTime(home, places.find((p) => p.slug === "london")!).hours)}
          </text>
          <text x="18" y="204" fontSize="9" fill="var(--c3-brass)" className="c3-mono">
            {home.code} → {formatHours(flightTime(home, places.find((p) => p.slug === "rome")!).hours)}
          </text>

          {/* City Nodes */}
          {places.map((p) => {
            const { x, y } = proj(p.coordinates.lat, p.coordinates.lng);
            const selected = p.slug === active.slug;
            const full = isFullGuide(p);
            const labelOffset =
              p.slug === "amalfi-coast"
                ? { dx: -8, dy: 16, anchor: "end" as const }
                : p.slug === "florence"
                  ? { dx: -11, dy: 4, anchor: "end" as const }
                  : p.slug === "venice"
                    ? { dx: 11, dy: -2, anchor: "start" as const }
                    : { dx: 11, dy: 4, anchor: "start" as const };
            return (
              <g
                key={p.slug}
                onClick={() => setActiveSlug(p.slug)}
                className="cursor-pointer"
                role="button"
                tabIndex={0}
                aria-label={`Inspect ${p.name}`}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    setActiveSlug(p.slug);
                  }
                }}
              >
                {selected && <circle cx={x} cy={y} r="13" fill="var(--c3-accent)" fillOpacity="0.16" />}
                <circle
                  cx={x}
                  cy={y}
                  r={selected ? 6.5 : full ? 5.5 : 4}
                  fill={selected ? "var(--c3-accent)" : full ? "var(--c3-ink)" : "var(--c3-surface)"}
                  stroke={selected ? "var(--c3-accent)" : "var(--c3-ink)"}
                  strokeWidth="1.8"
                />
                <text
                  x={x + labelOffset.dx}
                  y={y + labelOffset.dy}
                  textAnchor={labelOffset.anchor}
                  fontSize={selected || full ? "11.5" : "10"}
                  fontWeight={selected || full ? "600" : "400"}
                  fill={selected ? "var(--c3-accent)" : "var(--c3-ink)"}
                  className="c3-sans"
                >
                  {p.name}
                </text>
              </g>
            );
          })}
        </svg>

        {/* Accessible quick-select pills under SVG */}
        <div className="mt-2 flex flex-wrap gap-1.5">
          {places.map((p) => (
            <button
              key={p.slug}
              type="button"
              onClick={() => setActiveSlug(p.slug)}
              className={`c3-mono rounded-full px-2.5 py-0.5 text-[11px] transition-colors ${
                p.slug === active.slug
                  ? "bg-[var(--c3-accent)] text-white"
                  : "bg-[var(--c3-surface)] text-[var(--c3-muted)] hover:text-[var(--c3-ink)]"
              }`}
            >
              {p.name}
            </button>
          ))}
        </div>
      </div>

      {/* Live Inspection Folio Card */}
      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span
            className={`c3-mono rounded-full px-2.5 py-0.5 text-[10px] uppercase tracking-wider ${
              isFullGuide(active)
                ? "bg-[var(--c3-accent-soft)] text-[var(--c3-accent-ink)]"
                : "bg-[var(--c3-well)] text-[var(--c3-muted)]"
            }`}
          >
            {isFullGuide(active) ? "Full 10-tab guide" : "Summary preview"}
          </span>
          {activeRatings.overall && (
            <span className="c3-mono text-xs text-[var(--c3-muted)]">
              Rating <strong className="text-[var(--c3-ink)]">{activeRatings.overall.toFixed(1)}</strong>/5
            </span>
          )}
        </div>

        <div>
          <h2 className="c3-serif text-3xl font-medium text-[var(--c3-ink)]">{active.name}</h2>
          <p className="mt-2 text-sm leading-relaxed text-[var(--c3-muted)]">{conceptSummary(active)}</p>
        </div>

        <dl className="grid grid-cols-2 gap-3 border-y border-[var(--c3-border)] py-3 text-xs">
          <div>
            <dt className="c3-mono uppercase tracking-wider text-[var(--c3-muted)]">
              {isFullGuide(active) ? "Book ahead" : "Guide status"}
            </dt>
            <dd className="mt-0.5 text-sm font-semibold text-[var(--c3-ink)]">
              {isFullGuide(active)
                ? `${bookAheadCount(active)} timed sights`
                : midDailyTotal(active)
                  ? `${currencySym(active.currency)}${midDailyTotal(active)}/day`
                  : "Summary preview"}
            </dd>
          </div>
          <div>
            <dt className="c3-mono uppercase tracking-wider text-[var(--c3-muted)]">From {home.code}</dt>
            <dd className="c3-mono mt-0.5 text-sm font-semibold text-[var(--c3-ink)]">
              {activeFlight.hours === 0 ? "Local" : `${activeFlight.known ? "" : "~"}${formatHours(activeFlight.hours)}`}
            </dd>
          </div>
          <div>
            <dt className="c3-mono uppercase tracking-wider text-[var(--c3-muted)]">Best window</dt>
            <dd className="mt-0.5 font-medium text-[var(--c3-ink)]">
              {active.months ? bestMonths(active) : "Spring & Autumn"}
            </dd>
          </div>
          <div>
            <dt className="c3-mono uppercase tracking-wider text-[var(--c3-muted)]">Days</dt>
            <dd className="mt-0.5 font-medium text-[var(--c3-ink)]">{active.daysNeeded ?? "2 to 4"}</dd>
          </div>
        </dl>

        {active.notForNote && (
          <p className="rounded-lg bg-[var(--c3-brass-soft)] px-3 py-2 text-xs text-[var(--c3-brass)]">
            <strong>Honest note:</strong> {active.notForNote}
          </p>
        )}

        <div className="flex flex-wrap gap-2">
          <Link
            href={conceptGuidePath(3, active)}
            className="rounded-full bg-[var(--c3-accent)] px-4 py-2 text-xs font-medium text-white hover:bg-[var(--c3-accent-hover)]"
          >
            Open {active.name} folio →
          </Link>
          <Link
            href={conceptComparePath(3, "rome", "london")}
            className="rounded-full border border-[var(--c3-border-strong)] bg-[var(--c3-bg)] px-4 py-2 text-xs font-medium text-[var(--c3-ink)] hover:border-[var(--c3-accent)]"
          >
            Compare Rome vs London
          </Link>
        </div>
      </div>
    </div>
  );
}

/**
 * Stylized Rome Neighborhood Spatial Map for the Where to Stay tab.
 */
export function C3NeighborhoodMap({
  destination,
  neighborhoods,
}: {
  destination: Destination;
  neighborhoods: Neighborhood[];
}) {
  const [selected, setSelected] = useState(neighborhoods[1]?.name ?? neighborhoods[0]?.name ?? "");
  const sym = currencySym(destination.currency);

  // Stylized schematic coordinates for Rome & London neighborhoods
  const coordsMap: Record<string, { x: number; y: number }> = {
    // Rome
    Prati: { x: 112, y: 78 },
    "Centro Storico": { x: 200, y: 118 },
    Trastevere: { x: 158, y: 178 },
    Monti: { x: 286, y: 132 },
    "Termini and Esquilino": { x: 342, y: 92 },
    Testaccio: { x: 215, y: 214 },
    // London
    "South Kensington": { x: 105, y: 162 },
    Bloomsbury: { x: 210, y: 84 },
    "Covent Garden and the West End": { x: 205, y: 134 },
    "South Bank": { x: 256, y: 178 },
    Shoreditch: { x: 348, y: 96 },
  };

  const active = neighborhoods.find((n) => n.name === selected) ?? neighborhoods[0];

  return (
    <div className="space-y-5">
      <div className="grid gap-4 rounded-2xl border border-[var(--c3-border)] bg-[var(--c3-surface)] p-4 lg:grid-cols-[1.1fr_0.9fr]">
        <div className="rounded-xl border border-[var(--c3-border)] bg-[var(--c3-bg)] p-3">
          <div className="c3-mono mb-1.5 flex items-center justify-between text-[10px] uppercase tracking-wider text-[var(--c3-muted)]">
            <span>{destination.name} base map · Schematic layout</span>
            <span>Tap an area</span>
          </div>
          <svg
            viewBox="0 0 420 250"
            className="h-auto w-full"
            role="img"
            aria-label={`Schematic neighborhood map of ${destination.name}`}
          >
            {/* River curve (Tiber for Rome, Thames for London) */}
            {destination.slug === "rome" ? (
              <>
                <path
                  d="M 162 15 Q 145 75 162 125 T 182 242"
                  fill="none"
                  stroke="var(--c3-accent-soft)"
                  strokeWidth="14"
                  strokeLinecap="round"
                />
                <text x="135" y="138" fontSize="9" fill="var(--c3-accent)" className="c3-mono" transform="rotate(-76 135 138)">
                  TIBER RIVER
                </text>
                <text x="74" y="98" fontSize="8.5" fill="var(--c3-muted)" className="c3-mono">
                  Vatican
                </text>
                <text x="275" y="162" fontSize="8.5" fill="var(--c3-muted)" className="c3-mono">
                  Colosseum
                </text>
              </>
            ) : (
              <>
                <path
                  d="M 20 198 Q 160 158 260 162 T 405 148"
                  fill="none"
                  stroke="var(--c3-accent-soft)"
                  strokeWidth="14"
                  strokeLinecap="round"
                />
                <text x="295" y="164" fontSize="9" fill="var(--c3-accent)" className="c3-mono">
                  RIVER THAMES
                </text>
              </>
            )}

            {neighborhoods.map((n, i) => {
              const pos = coordsMap[n.name] ?? { x: 80 + i * 55, y: 120 };
              const on = n.name === active?.name;
              return (
                <g
                  key={n.name}
                  onClick={() => setSelected(n.name)}
                  className="cursor-pointer"
                  role="button"
                  tabIndex={0}
                  aria-label={`Inspect ${n.name}`}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault();
                      setSelected(n.name);
                    }
                  }}
                >
                  {on && <circle cx={pos.x} cy={pos.y} r="15" fill="var(--c3-accent)" fillOpacity="0.16" />}
                  <circle
                    cx={pos.x}
                    cy={pos.y}
                    r={on ? 6.5 : 5}
                    fill={on ? "var(--c3-accent)" : "var(--c3-surface)"}
                    stroke="var(--c3-accent)"
                    strokeWidth="2"
                  />
                  <text
                    x={pos.x}
                    y={pos.y - 11}
                    textAnchor="middle"
                    fontSize="10"
                    fontWeight={on ? "600" : "500"}
                    fill={on ? "var(--c3-accent)" : "var(--c3-ink)"}
                  >
                    {n.name.split(" and ")[0]}
                  </text>
                </g>
              );
            })}
          </svg>
        </div>

        {/* Active neighborhood deep card */}
        {active && (
          <div className="flex flex-col justify-between space-y-3 p-1">
            <div className="space-y-2">
              <div className="flex items-baseline justify-between gap-2">
                <span className="c3-mono text-[10px] uppercase tracking-wider text-[var(--c3-accent)]">
                  Selected base
                </span>
                <span className="c3-mono text-xs text-[var(--c3-muted)]">{sym.repeat(active.priceLevel)}</span>
              </div>
              <h3 className="c3-serif text-2xl font-medium text-[var(--c3-ink)]">{active.name}</h3>
              <p className="text-sm text-[var(--c3-ink)]">{active.vibe}</p>
              <div className="flex flex-wrap gap-1.5 pt-1">
                {active.bestFor.map((t) => (
                  <span key={t} className="rounded-full bg-[var(--c3-accent-soft)] px-2.5 py-0.5 text-xs text-[var(--c3-accent-ink)]">
                    {TRAVELER_TYPE_LABELS[t]}
                  </span>
                ))}
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3 border-t border-[var(--c3-border)] pt-3 text-xs">
              <div>
                <div className="c3-mono uppercase tracking-wider text-[var(--c3-sage)]">Why pick it</div>
                <p className="mt-0.5 text-[var(--c3-ink)]">{active.pros}</p>
              </div>
              <div>
                <div className="c3-mono uppercase tracking-wider text-[var(--c3-brass)]">Trade-off</div>
                <p className="mt-0.5 text-[var(--c3-muted)]">{active.cons}</p>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* All neighborhood folio rows (100% crawlable text) */}
      <div className="grid gap-3 md:grid-cols-2">
        {neighborhoods.map((n) => {
          const on = n.name === active?.name;
          return (
            <article
              key={n.name}
              onClick={() => setSelected(n.name)}
              className={`cursor-pointer rounded-xl border p-4 transition-colors ${
                on
                  ? "border-[var(--c3-accent)] bg-[var(--c3-accent-soft)]/35"
                  : "border-[var(--c3-border)] bg-[var(--c3-surface)] hover:border-[var(--c3-accent)]/50"
              }`}
            >
              <div className="flex items-baseline justify-between gap-2">
                <h3 className="c3-serif text-lg font-medium">{n.name}</h3>
                <span className="c3-mono text-xs text-[var(--c3-muted)]">{sym.repeat(n.priceLevel)}</span>
              </div>
              <p className="mt-1 text-xs text-[var(--c3-muted)]">{n.vibe}</p>
              <p className="mt-2 text-xs">
                <strong className="text-[var(--c3-sage)]">Good:</strong> {n.pros} ·{" "}
                <strong className="text-[var(--c3-brass)]">Watch:</strong> {n.cons}
              </p>
            </article>
          );
        })}
      </div>
    </div>
  );
}
