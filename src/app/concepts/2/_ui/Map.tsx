import type { ReactNode } from "react";
import { MAPS, project, type SketchMap } from "../../_shared/maps";

// The Field Guide's maps. They are drawn to scale from open map data, then
// roughened with an SVG filter so the line looks inked by hand. Pins carry
// the same numbers as the list beside the map, so the list is the legend.
// The drawing is SVG and scales with the page; the pins and lettering sit on
// top as text, so they stay the same readable size on a phone.

export interface Pin {
  lat: number;
  lng: number;
  /** The number or letter in the pin. Leave it out for a plain dot. */
  n?: string | number;
  /** A hand-lettered name beside the pin. */
  label?: string;
  /** The side the name would like to sit on. It moves if it would run off the map. */
  side?: "l" | "r";
  tone?: "ink" | "stamp";
}

/** The narrowest a map is ever drawn, in CSS pixels. Pin spacing and label sides are worked out for this. */
const NARROW = 272;
const PIN_PX = 24;
const LETTER_PX = 7.4;

/** Nudge pins that would sit on top of each other apart, keeping them near where they belong. */
function spread(spots: [number, number][], m: SketchMap): [number, number][] {
  const unit = m.w / NARROW;
  const min = (PIN_PX + 1) * unit;
  const pad = (PIN_PX / 2 + 2) * unit;
  const out = spots.map(([x, y]) => [x, y] as [number, number]);
  for (let pass = 0; pass < 80; pass++) {
    let moved = false;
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
        moved = true; // pragma: allowlist secret
      }
    }
    for (const p of out) {
      p[0] = Math.min(m.w - pad, Math.max(pad, p[0]));
      p[1] = Math.min(m.h - pad, Math.max(pad, p[1]));
    }
    if (!moved) break;
  }
  return out;
}

/** Keep a name on the map: flip it to the other side of its pin if it would run off the edge. */
function sideFor(p: Pin, x: number, m: SketchMap): "l" | "r" {
  const at = (x / m.w) * NARROW;
  const long = (p.label?.length ?? 0) * LETTER_PX + 18;
  const want = p.side ?? "r";
  if (want === "r" && at + long > NARROW) return "l";
  if (want === "l" && at - long < 0) return "r";
  return want;
}

const SCALE_STEPS = [1, 2, 5, 10, 20, 50, 100, 200, 500, 1000];

/** The longest round distance that fits in a fifth of a city map's width, or a third of a country's. */
function scaleBar(m: SketchMap): { km: number; len: number; miles: string } {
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
        <filter id="f-ink" x="-5%" y="-5%" width="110%" height="110%">
          <feTurbulence type="fractalNoise" baseFrequency="0.035" numOctaves="2" seed="7" result="noise" />
          <feDisplacementMap in="SourceGraphic" in2="noise" scale="3" xChannelSelector="R" yChannelSelector="G" />
        </filter>
      </defs>
    </svg>
  );
}

const halo = "[text-shadow:0_0_2px_var(--color-f-land),0_0_2px_var(--color-f-land),0_0_5px_var(--color-f-land),0_0_5px_var(--color-f-land)]";

export function SketchMapFig({
  id,
  pins,
  alt,
  caption,
  className = "",
  water,
  bar: barAt = "l",
}: {
  id: keyof typeof MAPS;
  pins: Pin[];
  /** What the map shows, for people who can't see it. The list beside it carries the detail. */
  alt: string;
  caption?: ReactNode;
  className?: string;
  /** A name lettered on the water: where it goes on the map, and how far it is turned. */
  water?: { name: string; x: number; y: number; turn?: number };
  /** Which bottom corner the scale bar sits in. */
  bar?: "l" | "r";
}) {
  const m = MAPS[id];
  const city = Boolean(m.river);
  const spots = pins.map((p) => project(m, p.lat, p.lng));
  const shown = pins.some((p) => p.n !== undefined) ? spread(spots, m) : spots;
  const bar = scaleBar(m);
  const quarters = [1, 2, 3];
  const pct = (v: number, of: number) => `${((v / of) * 100).toFixed(2)}%`;
  return (
    <figure className={className}>
      <div className={`relative overflow-hidden border-[1.5px] border-f-ink ${city ? "bg-f-land" : "bg-f-sea"}`}>
        <svg viewBox={`0 0 ${m.w} ${m.h}`} role="img" aria-label={alt} className="block h-auto w-full">
          <g className="stroke-f-pencil/45" strokeWidth={m.w / 530} strokeDasharray={`${m.w / 200} ${m.w / 80}`}>
            {quarters.map((i) => (
              <line key={`v${i}`} x1={(m.w * i) / 4} y1="0" x2={(m.w * i) / 4} y2={m.h} />
            ))}
            {quarters.map((i) => (
              <line key={`h${i}`} x1="0" y1={(m.h * i) / 4} x2={m.w} y2={(m.h * i) / 4} />
            ))}
          </g>
          <g filter="url(#f-ink)">
            {m.around && <path d={m.around} className="fill-f-land/50 stroke-f-pencil" strokeWidth="1" strokeLinejoin="round" />}
            {m.land && <path d={m.land} className="fill-f-land stroke-f-ink" strokeWidth={id === "europe" ? 1.1 : 1.6} strokeLinejoin="round" />}
            {m.river && (
              <>
                <path d={m.river} className="fill-none stroke-f-ink" strokeWidth="12" strokeLinecap="round" strokeLinejoin="round" />
                <path d={m.river} className="fill-none stroke-f-shoal" strokeWidth="9" strokeLinecap="round" strokeLinejoin="round" />
              </>
            )}
          </g>
          {pins.map((p, i) => {
            const [tx, ty] = spots[i];
            const [x, y] = shown[i];
            return Math.hypot(x - tx, y - ty) > m.w / 100 ? (
              <g key={i} className="fill-f-ink stroke-f-ink">
                <line x1={tx} y1={ty} x2={x} y2={y} strokeWidth={m.w / 400} />
                <circle cx={tx} cy={ty} r={m.w / 180} stroke="none" />
              </g>
            ) : null;
          })}
          <path
            d={`M0 ${-m.w / 80}V0H${bar.len}V${-m.w / 80}`}
            transform={`translate(${barAt === "r" ? m.w * 0.97 - bar.len : m.w * 0.03} ${m.h - m.w * 0.035})`}
            className="fill-none stroke-f-ink"
            strokeWidth={m.w / 270}
          />
        </svg>
        <div aria-hidden>
          {water && (
            <span
              className={`${halo} absolute -translate-x-1/2 -translate-y-1/2 font-f-hand text-[14px] leading-none text-f-soft italic`}
              style={{ left: pct(water.x, m.w), top: pct(water.y, m.h), rotate: `${water.turn ?? 0}deg` }}
            >
              {water.name}
            </span>
          )}
          {pins.map((p, i) => {
            const [x, y] = shown[i];
            const side = sideFor(p, x, m);
            const gap = p.n !== undefined ? 16 : 10;
            return (
              <span key={i}>
                <span
                  className={`absolute grid -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full border-[1.5px] border-f-land text-[12px] leading-none font-bold text-f-land ${
                    p.tone === "stamp" ? "bg-f-stamp" : "bg-f-ink"
                  } ${p.n !== undefined ? "size-6" : "size-3"}`}
                  style={{ left: pct(x, m.w), top: pct(y, m.h) }}
                >
                  {p.n}
                </span>
                {p.label && (
                  <span
                    className={`${halo} absolute -translate-y-1/2 font-f-hand text-[14px] leading-none font-semibold whitespace-nowrap`}
                    style={side === "r" ? { left: `calc(${pct(x, m.w)} + ${gap}px)`, top: pct(y, m.h) } : { right: `calc(${pct(m.w - x, m.w)} + ${gap}px)`, top: pct(y, m.h) }}
                  >
                    {p.label}
                  </span>
                )}
              </span>
            );
          })}
          <span className="absolute top-2 right-2.5 flex flex-col items-center font-f-type text-[11px] leading-none font-bold">
            N
            <svg viewBox="0 0 10 22" className="mt-0.5 h-[22px] w-[10px] fill-none stroke-f-ink" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
              <path d="M5 21V2M1 7l4-5.5L9 7" />
            </svg>
          </span>
        </div>
      </div>
      <figcaption className="mt-2 font-f-type text-[12px] leading-snug text-f-soft">
        {caption} Sketch map, drawn to scale: the bar in the corner is {bar.km} km (about {bar.miles} mi). Not for finding your way.
      </figcaption>
    </figure>
  );
}

/** A small emblem for a guide cover: the place's coastline or river, drawn in one line. */
export function Emblem({ id, spot, className = "" }: { id: keyof typeof MAPS; spot?: { lat: number; lng: number }; className?: string }) {
  const m = MAPS[id];
  const at = spot ? project(m, spot.lat, spot.lng) : null;
  return (
    <svg viewBox={`0 0 ${m.w} ${m.h}`} aria-hidden className={className} preserveAspectRatio="xMidYMid meet">
      <g filter="url(#f-ink)" className="fill-none stroke-current" strokeLinecap="round" strokeLinejoin="round">
        {m.land && <path d={m.land} strokeWidth={id === "europe" ? 1.2 : m.w / 110} />}
        {m.river && <path d={m.river} strokeWidth={m.w / 36} />}
      </g>
      {at && <circle cx={at[0]} cy={at[1]} r={m.w / 28} className="fill-current" />}
    </svg>
  );
}
