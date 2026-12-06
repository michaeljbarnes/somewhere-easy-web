import type { ReactNode } from "react";
import { MAPS, project, type SketchMap as MapData } from "@/lib/maps";
import type { Pin } from "@/lib/pins";

// The sketch maps. They are drawn to scale from open map data, then roughened
// with an SVG filter so the line looks inked by hand. Pins carry the same
// numbers as the list beside the map, so the list is the legend. The drawing
// is SVG and scales with the page; the pins and lettering sit on top as text,
// so they stay the same readable size on a phone.

/** The narrowest a map is ever drawn, in CSS pixels. Pin spacing and label sides are worked out for this. */
const NARROW = 272;
const PIN_PX = 28;
const LETTER_PX = 8;

/** Nudge pins that would sit on top of each other apart, keeping them near where they belong. */
function spread(spots: [number, number][], m: MapData): [number, number][] {
  const unit = m.w / NARROW;
  const min = (PIN_PX + 1) * unit;
  const pad = (PIN_PX / 2 + 2) * unit;
  const out = spots.map(([x, y]) => [x, y] as [number, number]);
  for (let pass = 0; pass < 80; pass++) {
    let moves = 0;
    for (let i = 0; i < out.length; i++) {
      for (let j = i + 1; j < out.length; j++) {
        const dx = out[j][0] - out[i][0] || 0.5;
        const dy = out[j][1] - out[i][1] || 0.5;
        const gap = Math.hypot(dx, dy);
        if (gap >= min) continue;
        const push = (min - gap) / 2;
        out[i][0] -= (dx / gap) * push;
        out[i][1] -= (dy / gap) * push;
        out[j][0] += (dx / gap) * push;
        out[j][1] += (dy / gap) * push;
        moves++;
      }
    }
    for (const p of out) {
      p[0] = Math.min(m.w - pad, Math.max(pad, p[0]));
      p[1] = Math.min(m.h - pad, Math.max(pad, p[1]));
    }
    if (!moves) break;
  }
  return out;
}

/** Keep a name on the map: flip it to the other side of its pin if it would run off the edge. */
function sideFor(p: Pin, x: number, m: MapData): "l" | "r" {
  const at = (x / m.w) * NARROW;
  const long = (p.label?.length ?? 0) * LETTER_PX + 20;
  const want = p.side ?? "r";
  if (want === "r" && at + long > NARROW) return "l";
  if (want === "l" && at - long < 0) return "r";
  return want;
}

const SCALE_STEPS = [1, 2, 5, 10, 20, 50, 100, 200, 500, 1000];

/** The longest round distance that fits in a fifth of a city map's width, or a third of a country's. */
function scaleBar(m: MapData): { km: number; len: number; miles: string } {
  const room = m.w * (m.river ? 0.2 : 0.34);
  const km = [...SCALE_STEPS].reverse().find((s) => s * m.km <= room) ?? 1;
  const mi = km * 0.6214;
  return { km, len: km * m.km, miles: mi < 10 ? mi.toFixed(1) : String(Math.round(mi / 5) * 5) };
}

/** The roughening filter. It is defined once, in the layout, and every map points at it. */
export function InkFilter() {
  return (
    <svg aria-hidden width="0" height="0" className="absolute">
      <defs>
        <filter id="ink" x="-5%" y="-5%" width="110%" height="110%">
          <feTurbulence type="fractalNoise" baseFrequency="0.035" numOctaves="2" seed="7" result="noise" />
          <feDisplacementMap in="SourceGraphic" in2="noise" scale="3" xChannelSelector="R" yChannelSelector="G" />
        </filter>
      </defs>
    </svg>
  );
}

const halo = "[text-shadow:0_0_2px_var(--color-land),0_0_2px_var(--color-land),0_0_5px_var(--color-land),0_0_5px_var(--color-land)]";

export type MapId = keyof typeof MAPS;
export const hasMap = (slug: string): slug is MapId => slug in MAPS;

export interface SketchProps {
  id: MapId;
  pins: Pin[];
  /** What the map shows, for people who can't see it. The list beside it carries the detail. */
  alt: string;
  /** A name lettered on the water: where it goes on the map, and how far it is turned. */
  water?: { name: string; x: number; y: number; turn?: number };
  /** Which bottom corner the scale bar sits in. */
  bar?: "l" | "r";
  /** Neighborhood outlines, as [longitude, latitude] corners. They come from the shared map layer. */
  areas?: [number, number][][];
  /** Walks and day routes, as [longitude, latitude] points in order. */
  routes?: [number, number][][];
}

/** What every sketch says about itself: it is a sketch, and how long the bar in the corner is. */
export function sketchNote(id: MapId): string {
  const bar = scaleBar(MAPS[id]);
  return `A sketch, not for finding your way. The bar in the corner is ${bar.km} km (about ${bar.miles} mi).`;
}

/** The drawing itself, without a caption. */
export function SketchDrawing({ id, pins, alt, water, bar: barAt = "l", areas = [], routes = [] }: SketchProps) {
  const m = MAPS[id];
  const city = Boolean(m.river);
  // On a phone there is no room for area names and numbered pins at once; the pins win, and the live map has the names.
  const numbered = pins.some((p) => p.n !== undefined);
  const spots = pins.map((p) => project(m, p.lat, p.lng));
  const shown = pins.some((p) => p.n !== undefined) ? spread(spots, m) : spots;
  const bar = scaleBar(m);
  const quarters = [1, 2, 3];
  const pct = (v: number, of: number) => `${((v / of) * 100).toFixed(2)}%`;
  const trace = (points: [number, number][]) => points.map(([lng, lat], i) => `${i ? "L" : "M"}${project(m, lat, lng).map((v) => v.toFixed(1)).join(" ")}`).join("");
  return (
      <div className={`relative overflow-hidden border-[1.5px] border-ink ${city ? "bg-land" : "bg-sea"}`}>
        <svg viewBox={`0 0 ${m.w} ${m.h}`} role="img" aria-label={alt} className="block h-auto w-full">
          <g className="stroke-pencil/45" strokeWidth={m.w / 530} strokeDasharray={`${m.w / 200} ${m.w / 80}`}>
            {quarters.map((i) => (
              <line key={`v${i}`} x1={(m.w * i) / 4} y1="0" x2={(m.w * i) / 4} y2={m.h} />
            ))}
            {quarters.map((i) => (
              <line key={`h${i}`} x1="0" y1={(m.h * i) / 4} x2={m.w} y2={(m.h * i) / 4} />
            ))}
          </g>
          <g filter="url(#ink)">
            {m.around && <path d={m.around} className="fill-land/50 stroke-pencil" strokeWidth="1" strokeLinejoin="round" />}
            {m.land && <path d={m.land} className="fill-land stroke-ink" strokeWidth={id === "europe" ? 1.1 : 1.6} strokeLinejoin="round" />}
            {/* Areas are tinted under the river, so the water stays the clearest line on the map. */}
            {areas.map((ring, i) => (
              <path key={`f${i}`} d={`${trace(ring)}Z`} className="fill-sun/15" />
            ))}
            {m.river && (
              <>
                <path d={m.river} className="fill-none stroke-ink" strokeWidth="12" strokeLinecap="round" strokeLinejoin="round" />
                <path d={m.river} className="fill-none stroke-shoal" strokeWidth="9" strokeLinecap="round" strokeLinejoin="round" />
              </>
            )}
          </g>
          {areas.map((ring, i) => (
            <path key={`a${i}`} d={`${trace(ring)}Z`} className="fill-none stroke-ink/55" strokeWidth={m.w / 330} strokeDasharray={`${m.w / 130} ${m.w / 130}`} strokeLinejoin="round" />
          ))}
          {routes.map((path, i) => (
            <path key={`r${i}`} d={trace(path)} className="fill-none stroke-stamp" strokeWidth={m.w / 160} strokeDasharray={`${m.w / 100} ${m.w / 66}`} strokeLinecap="round" strokeLinejoin="round" />
          ))}
          {pins.map((p, i) => {
            const [tx, ty] = spots[i];
            const [x, y] = shown[i];
            return Math.hypot(x - tx, y - ty) > m.w / 100 ? (
              <g key={i} className="fill-ink stroke-ink">
                <line x1={tx} y1={ty} x2={x} y2={y} strokeWidth={m.w / 400} />
                <circle cx={tx} cy={ty} r={m.w / 180} stroke="none" />
              </g>
            ) : null;
          })}
          <path
            d={`M0 ${-m.w / 80}V0H${bar.len}V${-m.w / 80}`}
            transform={`translate(${barAt === "r" ? m.w * 0.97 - bar.len : m.w * 0.03} ${m.h - m.w * 0.035})`}
            className="fill-none stroke-ink"
            strokeWidth={m.w / 270}
          />
        </svg>
        <div aria-hidden>
          {water && (
            <span
              className={`${halo} absolute -translate-x-1/2 -translate-y-1/2 font-hand text-[0.875rem] leading-none text-soft italic`}
              style={{ left: pct(water.x, m.w), top: pct(water.y, m.h), rotate: `${water.turn ?? 0}deg` }}
            >
              {water.name}
            </span>
          )}
          {pins.map((p, i) => {
            const [x, y] = shown[i];
            const side = sideFor(p, x, m);
            const gap = p.n !== undefined ? 18 : 11;
            if (p.mark === "none")
              return (
                <span key={i} className={`${halo} absolute -translate-x-1/2 -translate-y-1/2 text-center font-hand text-[0.9375rem] leading-[1.05] font-semibold ${numbered ? "max-sm:hidden" : ""}`} style={{ left: pct(x, m.w), top: pct(y, m.h) }}>
                  {p.label}
                </span>
              );
            return (
              <span key={i}>
                <span
                  className={`absolute grid -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full border-[1.5px] border-land text-[0.875rem] leading-none font-bold text-land ${
                    p.tone === "stamp" ? "bg-stamp" : "bg-ink"
                  } ${p.n !== undefined ? "size-7" : "size-3.5"}`}
                  style={{ left: pct(x, m.w), top: pct(y, m.h) }}
                >
                  {p.n}
                </span>
                {p.label && (
                  <span
                    className={`${halo} absolute -translate-y-1/2 font-hand text-[0.9375rem] leading-none font-semibold whitespace-nowrap`}
                    style={side === "r" ? { left: `calc(${pct(x, m.w)} + ${gap}px)`, top: pct(y, m.h) } : { right: `calc(${pct(m.w - x, m.w)} + ${gap}px)`, top: pct(y, m.h) }}
                  >
                    {p.label}
                  </span>
                )}
              </span>
            );
          })}
          <span className="absolute top-2 right-2.5 flex flex-col items-center font-type text-[0.875rem] leading-none font-bold">
            N
            <svg viewBox="0 0 10 22" className="mt-0.5 h-[22px] w-[10px] fill-none stroke-ink" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
              <path d="M5 21V2M1 7l4-5.5L9 7" />
            </svg>
          </span>
        </div>
      </div>
  );
}

export function SketchMap({ caption, className = "", ...sketch }: SketchProps & { caption?: ReactNode; className?: string }) {
  return (
    <figure data-device="map" className={className}>
      <SketchDrawing {...sketch} />
      <figcaption className="mt-2 font-type text-[0.875rem] leading-normal text-soft">
        {caption} {sketchNote(sketch.id)}
      </figcaption>
    </figure>
  );
}
