import type { CSSProperties, ReactNode } from "react";

// The one drawing rule of this direction: everything sits on a line, in the
// order a trip meets it. Each place has its own line color, like a transit map.

const LINE_COLOR: Record<string, string> = {
  rome: "var(--color-t-red)",
  london: "var(--color-t-blue)",
};
export const lineStyle = (slug?: string): CSSProperties => ({ "--line": (slug && LINE_COLOR[slug]) || "var(--color-t-ink)" }) as CSSProperties;

export const mono = "font-t-mono text-[11px] tracking-[0.08em] uppercase";
export const h2 = "text-[1.6rem] leading-[1.05] font-extrabold tracking-[-0.02em] sm:text-[2rem]";
export const stopTitle = "text-[1.2rem] leading-6 font-bold tracking-[-0.01em]";
export const blackButton = "inline-flex min-h-12 items-center justify-center gap-2 bg-t-ink px-5 text-[15px] font-bold text-white hover:bg-(--line)";
export const boxButton = "inline-flex min-h-12 items-center justify-center gap-2 border-2 border-t-ink px-5 text-[15px] font-bold hover:bg-t-ink hover:text-white";
export const link = "font-semibold underline decoration-2 underline-offset-[3px] hover:decoration-(--line)";

export function Line({ children, label, className = "" }: { children: ReactNode; label?: string; className?: string }) {
  return (
    <ol aria-label={label} className={className}>
      {children}
    </ol>
  );
}

export type StopMark = "stop" | "major" | "tick" | "terminal" | "here" | "solid";

const MARK: Record<StopMark, string> = {
  stop: "h-4 w-4 rounded-full border-[3px] border-t-ink bg-t-bg",
  major: "h-[1.375rem] w-[1.375rem] rounded-full border-4 border-t-ink bg-t-bg",
  tick: "h-1 w-3 translate-x-0 bg-(--line)",
  terminal: "h-2 w-7 bg-t-ink",
  here: "h-[1.375rem] w-[1.375rem] rounded-full border-4 border-t-ink bg-t-sun",
  solid: "h-4 w-4 rounded-full bg-t-ink",
};

/**
 * One stop on a line. The track runs the full height of the stop so stops
 * join up; `first` and `last` trim it at the marker.
 */
export function Stop({
  mark = "stop",
  first,
  last,
  dashed,
  children,
  className = "",
  pad = "pb-8",
}: {
  mark?: StopMark;
  first?: boolean;
  last?: boolean;
  dashed?: boolean;
  children: ReactNode;
  className?: string;
  pad?: string;
}) {
  return (
    <li className={`relative grid grid-cols-[1.75rem_minmax(0,1fr)] gap-x-3 ${className}`}>
      <span aria-hidden className="relative">
        {!(first && last) && (
          <span className={`absolute left-1/2 w-1.5 -translate-x-1/2 ${first ? "top-3" : "top-0"} ${last ? "h-3" : "bottom-0"} ${dashed ? "t-dash" : "bg-(--line)"}`} />
        )}
        <span className={`absolute top-3 left-1/2 -translate-y-1/2 ${mark === "tick" ? "" : "-translate-x-1/2"} ${MARK[mark]}`} />
      </span>
      <div className={`min-w-0 ${last ? "" : pad}`}>{children}</div>
    </li>
  );
}

/** A segment of track with a note beside it: a walk, a flight, a transfer. */
export function Leg({ children, dashed }: { children: ReactNode; dashed?: boolean }) {
  return (
    <li className="relative grid grid-cols-[1.75rem_minmax(0,1fr)] gap-x-3">
      <span aria-hidden className="relative">
        <span className={`absolute inset-y-0 left-1/2 w-1.5 -translate-x-1/2 ${dashed ? "t-dash" : "bg-(--line)"}`} />
      </span>
      <p className={`pb-8 ${mono} text-t-muted`}>{children}</p>
    </li>
  );
}

/** The colored tag that names a line, like a route bullet. */
export function LineBadge({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <span className={`inline-flex items-center bg-(--line) px-2 py-1 font-t-mono text-[11px] leading-none font-bold tracking-[0.1em] text-white uppercase ${className}`}>{children}</span>;
}

/** Timetable row: label, dotted leader, value. */
export function Row({ k, children }: { k: ReactNode; children: ReactNode }) {
  return (
    <div className="flex items-baseline gap-2 py-1.5">
      <dt className="shrink-0 text-[15px] text-t-muted">{k}</dt>
      <span aria-hidden className="min-w-4 flex-1 -translate-y-1 border-b-2 border-dotted border-t-rule" />
      <dd className="max-w-[65%] text-right text-[15px] font-bold tabular-nums">{children}</dd>
    </div>
  );
}

/** A 1 to 5 score as five blocks, with the number beside it. */
export function Blocks({ value, max = 5, label }: { value: number; max?: number; label?: string }) {
  return (
    <span className="inline-flex items-center gap-2 align-middle">
      <span className="inline-flex gap-0.5" aria-hidden>
        {Array.from({ length: max }, (_, i) => (
          <span key={i} className={`h-3 w-2 ${i < Math.round(value) ? "bg-t-ink" : "bg-t-rule"}`} />
        ))}
      </span>
      <span className="font-t-mono text-xs tabular-nums">
        {label && <span className="sr-only">{label} </span>}
        {Number.isInteger(value) ? value : value.toFixed(1)}/{max}
      </span>
    </span>
  );
}

export function Arrow({ back }: { back?: boolean }) {
  return (
    <svg viewBox="0 0 16 16" className={`h-4 w-4 shrink-0 ${back ? "rotate-180" : ""}`} fill="none" stroke="currentColor" strokeWidth="2.25" aria-hidden>
      <path d="M2 8h11M8.5 3.5L13 8l-4.5 4.5" strokeLinecap="square" />
    </svg>
  );
}
