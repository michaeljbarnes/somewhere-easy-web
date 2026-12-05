import type { MonthInfo, Place } from "@/lib/types";
import { distanceKm } from "@/lib/geo";
import { MONTHS_LONG, MONTHS_SHORT, type EaseFacet } from "../../_shared/data";
import { lineStyle, mono } from "./line";

/** Straight-line distance padded for real streets, at an easy walking pace. Rounded to 5 minutes. */
export function walkMinutes(a: { lat: number; lng: number }, b: { lat: number; lng: number }): number {
  const minutes = ((distanceKm(a, b) * 1.3) / 4.8) * 60;
  return Math.max(5, Math.round(minutes / 5) * 5);
}

export const miles = (km: number) => Math.round(km * 0.621371);

/**
 * Effort along the trip, drawn like the elevation profile of a walk: flat is
 * easy, a climb is hard work. Effort is simply 5 minus the guide's ease score.
 */
export function EffortProfile({ series }: { series: { slug: string; name: string; facets: EaseFacet[] }[] }) {
  const n = series[0]?.facets.length ?? 0;
  if (!n) return null;
  const x = (i: number) => ((i + 0.5) / n) * 100;
  const y = (score: number) => 88 - (5 - score) * 19;
  const single = series.length === 1;
  return (
    <figure>
      <div className="relative h-40 border-b-2 border-t-ink sm:h-48">
        {[1, 2, 3, 4].map((e) => (
          <span key={e} aria-hidden className="absolute inset-x-0 border-t border-t-rule" style={{ top: `${y(5 - e)}%` }} />
        ))}
        <span className={`absolute top-1 left-0 bg-t-bg pr-1 ${mono} text-t-muted`}>Hard work</span>
        <span className={`absolute bottom-1 left-0 bg-t-bg pr-1 ${mono} text-t-muted`}>Easy</span>
        <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="absolute inset-0 h-full w-full" aria-hidden>
          {series.map((s) => (
            <g key={s.slug} style={lineStyle(s.slug)}>
              {single && <polygon points={`${x(0)},100 ${s.facets.map((f, i) => `${x(i)},${y(f.score)}`).join(" ")} ${x(n - 1)},100`} style={{ fill: "var(--line)", opacity: 0.1 }} />}
              <polyline
                points={s.facets.map((f, i) => `${x(i)},${y(f.score)}`).join(" ")}
                fill="none"
                strokeWidth="5"
                strokeLinejoin="round"
                vectorEffect="non-scaling-stroke"
                style={{ stroke: "var(--line)" }}
              />
            </g>
          ))}
        </svg>
        {series.map((s) =>
          s.facets.map((f, i) => (
            <span
              key={`${s.slug}-${f.key}`}
              aria-hidden
              className="absolute h-4 w-4 -translate-x-1/2 -translate-y-1/2 rounded-full border-[3px] border-t-ink bg-t-bg"
              style={{ left: `${x(i)}%`, top: `${y(f.score)}%` }}
            />
          )),
        )}
      </div>
      <ol className={`grid text-center ${mono}`} style={{ gridTemplateColumns: `repeat(${n}, minmax(0, 1fr))` }} aria-hidden>
        {series[0].facets.map((f, i) => (
          <li key={f.key} className="pt-1.5">
            {i + 1}
          </li>
        ))}
      </ol>
      <figcaption className="sr-only">
        {series.map((s) => `${s.name}: ${s.facets.map((f) => `${f.label} ${f.score} of 5`).join(", ")}.`).join(" ")}
      </figcaption>
    </figure>
  );
}

/** Twelve months as bars. Taller is better; the number sits on every bar. */
export function YearBars({ months, slug, label }: { months: MonthInfo[]; slug?: string; label: string }) {
  const top = Math.max(...months.map((m) => m.rating));
  return (
    <ol className="grid grid-cols-12 items-end gap-0.5" aria-label={label} style={lineStyle(slug)}>
      {months.map((m, i) => (
        <li key={i} className="flex flex-col items-center">
          <span className="font-t-mono text-[11px] font-bold tabular-nums">
            <span className="sr-only">{MONTHS_LONG[i]}: </span>
            {m.rating}
            <span className="sr-only"> of 5</span>
          </span>
          <span aria-hidden className={`w-full ${m.rating === top ? "bg-(--line)" : "bg-t-ink"}`} style={{ height: `${m.rating * 0.6}rem` }} />
          <span aria-hidden className={`mt-1 ${mono} text-[10px] tracking-normal text-t-muted`}>
            {MONTHS_SHORT[i][0]}
          </span>
        </li>
      ))}
    </ol>
  );
}

const DASH = [undefined, "7 5", "1.5 5"];

/**
 * A map with no map: each day's stops placed by their coordinates, north up,
 * joined in walking order. Enough to see what clusters together.
 */
export function DayMap({ days, slug }: { days: Place[][]; slug: string }) {
  const all = days.flat();
  if (all.length < 2) return null;
  const W = 280;
  const H = 200;
  const pad = 22;
  const midLat = all.reduce((a, p) => a + p.coordinates.lat, 0) / all.length;
  const kx = Math.cos((midLat * Math.PI) / 180);
  const xs = all.map((p) => p.coordinates.lng * kx);
  const ys = all.map((p) => p.coordinates.lat);
  const [x0, x1, y0, y1] = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)];
  const scale = Math.min((W - pad * 2) / (x1 - x0 || 1), (H - pad * 2) / (y1 - y0 || 1));
  const ox = (W - (x1 - x0) * scale) / 2;
  const oy = (H - (y1 - y0) * scale) / 2;
  const px = (p: Place) => ox + (p.coordinates.lng * kx - x0) * scale;
  const py = (p: Place) => H - oy - (p.coordinates.lat - y0) * scale;
  // One degree of latitude is about 111 km, so this many units make half a mile.
  const halfMile = (0.8047 / 111) * scale;
  let n = 0;
  return (
    <figure className="max-w-[30rem]" style={lineStyle(slug)}>
      <svg viewBox={`0 0 ${W} ${H}`} className="w-full border-2 border-t-ink bg-t-soft" role="img" aria-label="Sketch map of each day's stops, north up">
        {days.map((day, d) => (
          <polyline
            key={d}
            points={day.map((p) => `${px(p).toFixed(1)},${py(p).toFixed(1)}`).join(" ")}
            fill="none"
            strokeWidth="3"
            strokeDasharray={DASH[d % DASH.length]}
            strokeLinecap="round"
            strokeLinejoin="round"
            style={{ stroke: "var(--line)" }}
          />
        ))}
        {days.map((day) =>
          day.map((p) => {
            n += 1;
            const right = px(p) < W - 40;
            return (
              <g key={p.id}>
                <circle cx={px(p)} cy={py(p)} r="4.5" fill="var(--color-t-bg)" stroke="var(--color-t-ink)" strokeWidth="2.25" />
                <text x={px(p) + (right ? 8 : -8)} y={py(p) - 6} textAnchor={right ? "start" : "end"} fontSize="11" fontWeight="700" fill="var(--color-t-ink)" style={{ fontFamily: "var(--font-t-mono)" }}>
                  {n}
                </text>
              </g>
            );
          }),
        )}
        <g fill="var(--color-t-ink)" style={{ fontFamily: "var(--font-t-mono)" }}>
          <path d={`M10 ${H - 10}h${halfMile.toFixed(1)}`} stroke="var(--color-t-ink)" strokeWidth="2" />
          <text x="10" y={H - 15} fontSize="9">
            ½ mile
          </text>
          <text x={W - 10} y="16" fontSize="10" fontWeight="700" textAnchor="end">
            N ↑
          </text>
        </g>
      </svg>
      <figcaption className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-[13px] text-t-muted">
        {days.map((_, d) => (
          <span key={d} className="inline-flex items-center gap-1.5">
            <svg viewBox="0 0 28 4" className="h-1 w-7" aria-hidden>
              <path d="M1 2h26" strokeWidth="3" strokeDasharray={DASH[d % DASH.length]} strokeLinecap="round" style={{ stroke: "var(--line)" }} />
            </svg>
            Day {d + 1}
          </span>
        ))}
        <span>Numbers match the stops below. Streets not shown.</span>
      </figcaption>
    </figure>
  );
}
