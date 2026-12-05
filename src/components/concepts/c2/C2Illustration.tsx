import { PHOTOS, photoSrc, type PhotoKey } from "../photos";

/** Framed Field Guide photograph with stamped location tag + authentic Unsplash credit. */
export function C2PhotoFrame({
  photoKey,
  aspect = "aspect-[16/10]",
  width = 1100,
  stampLabel,
  caption,
  loadingMode = "lazy",
}: {
  photoKey: PhotoKey;
  aspect?: string;
  width?: number;
  stampLabel?: string;
  caption?: string;
  loadingMode?: "eager" | "lazy";
}) {
  const p = PHOTOS[photoKey];
  return (
    <figure className="m-0">
      <div className="relative overflow-hidden rounded-2xl border border-[var(--c2-border)] bg-[var(--c2-surface)]">
        <div className={`w-full overflow-hidden ${aspect}`}>
          <img
            src={photoSrc(photoKey, width)}
            alt={p.alt}
            loading={loadingMode}
            className="h-full w-full object-cover"
          />
        </div>
        {stampLabel && (
          <span className="c2-mono absolute top-3 left-3 rounded-full bg-[var(--c2-bg)]/95 px-3 py-1 text-[10px] font-medium uppercase tracking-wider text-[var(--c2-ink)] shadow-xs">
            {stampLabel}
          </span>
        )}
      </div>
      <figcaption className="mt-2 flex flex-wrap items-baseline justify-between gap-2 px-1 text-xs text-[var(--c2-muted)]">
        <span>{caption ?? p.caption}</span>
        <a
          href={p.sourceUrl}
          target="_blank"
          rel="noreferrer"
          className="c2-mono shrink-0 text-[10px] underline decoration-[var(--c2-border)] underline-offset-2 hover:text-[var(--c2-forest)]"
        >
          Photo: {p.author}
        </a>
      </figcaption>
    </figure>
  );
}

/** Small hand-drawn Wildsam / Hipcamp passport stamp accent (decorative vector, never an emoji). */
export function C2Stamp({ label, sub }: { label: string; sub: string }) {
  return (
    <div className="inline-flex items-center gap-2.5 rounded-full border-2 border-dashed border-[var(--c2-forest)]/45 bg-[var(--c2-surface)] px-3.5 py-1.5">
      <svg viewBox="0 0 24 24" className="h-5 w-5 shrink-0 text-[var(--c2-sun)]" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden>
        <circle cx="12" cy="12" r="4.5" fill="currentColor" fillOpacity="0.3" />
        <path d="M12 2v3M12 19v3M2 12h3M19 12h3M4.9 4.9l2.1 2.1M17 17l2.1 2.1M19.1 4.9L17 7M7 17l-2.1 2.1" />
      </svg>
      <div className="leading-tight">
        <span className="c2-mono block text-[10px] font-semibold uppercase tracking-wider text-[var(--c2-forest)]">
          {label}
        </span>
        <span className="block text-[11px] text-[var(--c2-muted)]">{sub}</span>
      </div>
    </div>
  );
}

/** Hand-drawn illustrated Italy train-and-ferry route sketch for the Italy hub. */
export function C2ItalyRouteSketch() {
  return (
    <figure className="rounded-2xl border border-[var(--c2-border)] bg-[var(--c2-surface)] p-5 sm:p-6">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <figcaption className="c2-mono text-[11px] font-medium uppercase tracking-wider text-[var(--c2-forest)]">
          Field Sketch · The Classic Italy Rail Arc
        </figcaption>
        <span className="rounded-full bg-[var(--c2-sun-soft)] px-2.5 py-0.5 text-[11px] font-semibold text-[var(--c2-sun-deep)]">
          No rental car needed
        </span>
      </div>
      <svg
        viewBox="0 0 680 155"
        className="h-auto w-full"
        role="img"
        aria-label="Hand-drawn route map showing high-speed trains from Venice to Florence to Rome, then train and ferry to the Amalfi Coast"
      >
        {/* Soft coastal water wash */}
        <path
          d="M 480 120 Q 560 96 660 124 L 660 148 L 480 148 Z"
          fill="var(--c2-sky)"
          opacity="0.7"
        />
        {/* Hand-sketched dashed rail path */}
        <path
          d="M 75 76 C 145 50, 210 58, 265 76 C 325 94, 385 92, 455 76"
          fill="none"
          stroke="var(--c2-forest)"
          strokeWidth="2.8"
          strokeLinecap="round"
        />
        <path
          d="M 455 76 C 510 66, 555 72, 605 92"
          fill="none"
          stroke="var(--c2-sky-ink)"
          strokeWidth="2.4"
          strokeDasharray="6 6"
          strokeLinecap="round"
        />
        {/* Travel time badges */}
        <text x="170" y="48" textAnchor="middle" fontSize="11" fill="var(--c2-muted)" className="c2-mono">
          2h 15m fast rail
        </text>
        <text x="360" y="108" textAnchor="middle" fontSize="11" fill="var(--c2-forest)" fontWeight="600" className="c2-mono">
          1h 30m fast rail
        </text>
        <text x="536" y="60" textAnchor="middle" fontSize="11" fill="var(--c2-sky-ink)" className="c2-mono">
          train + ferry
        </text>

        {/* Stops */}
        {[
          { x: 75, y: 76, name: "Venice", sub: "Canals & mornings", featured: "no" },
          { x: 265, y: 76, name: "Florence", sub: "Renaissance on foot", featured: "no" },
          { x: 455, y: 76, name: "Rome", sub: "Start here · 3–4 days", featured: "yes" },
          { x: 605, y: 92, name: "Amalfi Coast", sub: "Cliffs & sea", featured: "no" },
        ].map((stop) => (
          <g key={stop.name}>
            {stop.featured === "yes" && (
              <circle cx={stop.x} cy={stop.y} r="13" fill="var(--c2-sun)" opacity="0.35" />
            )}
            <circle
              cx={stop.x}
              cy={stop.y}
              r={stop.featured === "yes" ? "7.5" : "6"}
              fill={stop.featured === "yes" ? "var(--c2-forest)" : "var(--c2-surface)"}
              stroke="var(--c2-forest)"
              strokeWidth="2.5"
            />
            <text
              x={stop.x}
              y={stop.y + 24}
              textAnchor="middle"
              fontSize="14"
              fontWeight="700"
              fill="var(--c2-ink)"
            >
              {stop.name}
            </text>
            <text
              x={stop.x}
              y={stop.y + 40}
              textAnchor="middle"
              fontSize="10.5"
              fill="var(--c2-muted)"
            >
              {stop.sub}
            </text>
          </g>
        ))}
      </svg>
    </figure>
  );
}
