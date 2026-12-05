import type { MonthInfo } from "@/lib/types";
import { MONTH_NAMES } from "@/lib/content";
import { cToF } from "../shared";

/** Minimalist print-almanac 12-month climate & comfort strip (pure lightweight SVG). */
export function C1ClimateStrip({ months }: { months: MonthInfo[] }) {
  const maxC = Math.max(...months.map((m) => m.highC), 32);
  const w = 600;
  const h = 150;
  const padX = 26;
  const padTop = 26;
  const plotH = 74;
  const step = (w - padX * 2) / 11;

  const yFor = (c: number) => padTop + plotH - (Math.max(0, c) / maxC) * plotH;
  const highPts = months.map((m, i) => `${padX + i * step},${yFor(m.highC).toFixed(1)}`).join(" ");
  const lowPts = months.map((m, i) => `${padX + i * step},${yFor(m.lowC).toFixed(1)}`).join(" ");
  const bandPoly = `${highPts} ${[...months]
    .reverse()
    .map((m, ri) => {
      const i = months.length - 1 - ri;
      return `${padX + i * step},${yFor(m.lowC).toFixed(1)}`;
    })
    .join(" ")}`;

  return (
    <figure className="border border-[var(--c1-rule)] bg-[var(--c1-surface)] p-4">
      <div className="mb-2 flex flex-wrap items-baseline justify-between gap-2">
        <figcaption className="c1-mono text-[11px] uppercase tracking-wider text-[var(--c1-muted)]">
          Annual temperature range (°F) &amp; sweet-spot months
        </figcaption>
        <div className="c1-mono flex items-center gap-3 text-[10px] text-[var(--c1-muted)]">
          <span className="inline-flex items-center gap-1">
            <span className="inline-block h-2 w-2 rounded-full bg-[var(--c1-teal)]" /> Rated 5/5
          </span>
          <span className="inline-flex items-center gap-1">
            <span className="inline-block h-2 w-2 rounded-full bg-[var(--c1-accent)]" /> Hot / tough (≤2)
          </span>
        </div>
      </div>
      <svg
        viewBox={`0 0 ${w} ${h}`}
        className="h-auto w-full"
        role="img"
        aria-label="Twelve-month high and low temperature range and best-month ratings"
      >
        {/* Sweet-spot vertical column shading */}
        {months.map((m, i) => {
          const x = padX + i * step;
          if (m.rating < 5) return null;
          return (
            <rect
              key={`bg-${i}`}
              x={x - step * 0.42}
              y={10}
              width={step * 0.84}
              height={plotH + 22}
              fill="var(--c1-teal-soft)"
              opacity="0.7"
            />
          );
        })}

        {/* Baseline */}
        <line x1={padX} y1={padTop + plotH} x2={w - padX} y2={padTop + plotH} stroke="var(--c1-rule)" strokeWidth="1" />

        {/* Temperature range band */}
        <polygon points={bandPoly} fill="var(--c1-accent-soft)" opacity="0.75" />
        <polyline points={highPts} fill="none" stroke="var(--c1-accent)" strokeWidth="2" />
        <polyline points={lowPts} fill="none" stroke="var(--c1-rule-strong)" strokeWidth="1.25" strokeDasharray="3 3" />

        {/* Month markers & high labels */}
        {months.map((m, i) => {
          const x = padX + i * step;
          const y = yFor(m.highC);
          const dotColor =
            m.rating >= 5 ? "var(--c1-teal)" : m.rating <= 2 ? "var(--c1-accent)" : "var(--c1-ink)";
          return (
            <g key={i}>
              <circle cx={x} cy={y} r={m.rating >= 5 ? 4.5 : 3} fill={dotColor} />
              <text
                x={x}
                y={y - 9}
                textAnchor="middle"
                fontSize="9"
                fill="var(--c1-muted)"
                className="c1-mono"
              >
                {cToF(m.highC)}°
              </text>
              <text
                x={x}
                y={h - 14}
                textAnchor="middle"
                fontSize="10"
                fontWeight={m.rating >= 5 ? "600" : "400"}
                fill={m.rating >= 5 ? "var(--c1-teal-ink)" : "var(--c1-muted)"}
                className="c1-mono"
              >
                {MONTH_NAMES[i]}
              </text>
            </g>
          );
        })}
      </svg>
    </figure>
  );
}

/** Editorial rail corridor schematic for the Italy hub. */
export function C1ItalyCorridor() {
  const stops = [
    { name: "Venice", note: "4.3 · 3h 45m rail", x: 75, kind: "preview" },
    { name: "Florence", note: "4.5 · 1h 30m rail", x: 225, kind: "preview" },
    { name: "Rome", note: "#1 · Full guide", x: 385, kind: "full" },
    { name: "Amalfi Coast", note: "4.4 · Train + ferry", x: 530, kind: "preview" },
  ] as const;

  return (
    <figure className="border border-[var(--c1-rule)] bg-[var(--c1-surface)] p-4">
      <div className="mb-2 flex flex-wrap items-baseline justify-between gap-2">
        <figcaption className="c1-mono text-[11px] uppercase tracking-wider text-[var(--c1-muted)]">
          Classic Italy rail corridor · North to South
        </figcaption>
        <span className="c1-mono text-[11px] text-[var(--c1-teal)]">Rome ↔ Florence: 1h 30m high-speed train</span>
      </div>
      <svg
        viewBox="0 0 600 94"
        className="h-auto w-full"
        role="img"
        aria-label="Italy rail corridor from Venice to Florence to Rome to Amalfi Coast"
      >
        <line x1="75" y1="36" x2="385" y2="36" stroke="var(--c1-ink)" strokeWidth="2" />
        <line x1="385" y1="36" x2="530" y2="36" stroke="var(--c1-rule-strong)" strokeWidth="2" strokeDasharray="4 4" />
        <text x="305" y="24" textAnchor="middle" fontSize="9.5" fill="var(--c1-teal)" className="c1-mono">
          1h 30m train
        </text>
        <text x="458" y="24" textAnchor="middle" fontSize="9.5" fill="var(--c1-muted)" className="c1-mono">
          train + ferry/bus
        </text>
        {stops.map((s) => {
          const isFull = s.kind === "full";
          return (
            <g key={s.name}>
              <circle
                cx={s.x}
                cy={36}
                r={isFull ? 7 : 5}
                fill={isFull ? "var(--c1-accent)" : "var(--c1-surface)"}
                stroke={isFull ? "var(--c1-accent)" : "var(--c1-ink)"}
                strokeWidth="2"
              />
              <text
                x={s.x}
                y={60}
                textAnchor="middle"
                fontSize="12"
                fontWeight={isFull ? "600" : "500"}
                fill="var(--c1-ink)"
                className="c1-serif"
              >
                {s.name}
              </text>
              <text x={s.x} y={76} textAnchor="middle" fontSize="9.5" fill="var(--c1-muted)" className="c1-mono">
                {s.note}
              </text>
            </g>
          );
        })}
      </svg>
    </figure>
  );
}

/** Crisp 5-step editorial ledger pips. */
export function C1Pips({ value, tone = "teal" }: { value: number; tone?: "teal" | "accent" }) {
  const fill = tone === "accent" ? "bg-[var(--c1-accent)]" : "bg-[var(--c1-teal)]";
  return (
    <span className="inline-flex items-center gap-0.5" aria-label={`${value} out of 5`}>
      {Array.from({ length: 5 }, (_, i) => (
        <span
          key={i}
          className={`h-2 w-2.5 ${i < Math.round(value) ? fill : "bg-[var(--c1-rule)]"}`}
        />
      ))}
    </span>
  );
}
