import type { ReactNode } from "react";
import { FILL, fmt, INK, stepOf } from "./fit";

export const card = "rounded-3xl bg-l-card p-5 sm:p-6";
export const h2 = "font-l-display text-[1.5rem] leading-[1.1] font-bold tracking-[-0.02em] sm:text-[1.75rem]";
export const h3 = "font-l-display text-[1.15rem] leading-tight font-bold tracking-[-0.01em]";
export const solidButton = "inline-flex items-center justify-center gap-2 rounded-full bg-l-ink px-5 py-3 text-[15px] font-semibold text-white hover:bg-l-r5";
export const lineButton = "inline-flex items-center justify-center gap-2 rounded-full border border-l-ink px-5 py-3 text-[15px] font-semibold hover:bg-l-ink hover:text-white";
export const link = "font-semibold underline decoration-l-edge underline-offset-[3px] hover:decoration-l-ink";

export function Section({ title, note, children, id }: { title: string; note?: ReactNode; children: ReactNode; id?: string }) {
  return (
    <section id={id} className="space-y-4">
      <div>
        <h2 className={h2}>{title}</h2>
        {note && <p className="mt-1.5 text-[15px] text-l-muted">{note}</p>}
      </div>
      {children}
    </section>
  );
}

export function Eyebrow({ children }: { children: ReactNode }) {
  return <p className="text-[13px] font-bold tracking-[0.08em] text-l-muted uppercase">{children}</p>;
}

/** A 1 to 5 score as a number and a bar. The color repeats the number, it never replaces it. */
export function Score({ value, label, note }: { value: number; label: ReactNode; note?: ReactNode }) {
  const s = stepOf(value);
  return (
    <div className="grid grid-cols-[1fr_auto] items-baseline gap-x-3 gap-y-1.5">
      <span className="text-[15px] font-semibold">{label}</span>
      <span className={`font-l-display text-[15px] font-bold tabular-nums ${INK[s]}`}>
        {fmt(value)}
        <span className="sr-only"> of 5</span>
      </span>
      <span className="col-span-2 h-1.5 overflow-hidden rounded-full bg-l-line" aria-hidden>
        <span className={`block h-full rounded-full ${FILL[s]}`} style={{ width: `${(value / 5) * 100}%` }} />
      </span>
      {note && <span className="col-span-2 text-sm text-l-muted">{note}</span>}
    </div>
  );
}

export function Fact({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="min-w-0">
      <dt className="text-[13px] text-l-muted">{label}</dt>
      <dd className="mt-0.5 font-l-display text-[1.05rem] leading-snug font-bold">{children}</dd>
    </div>
  );
}

export function Tag({ children, tone = "plain" }: { children: ReactNode; tone?: "plain" | "match" | "warn" }) {
  const cls = tone === "match" ? "bg-l-r5 text-white" : tone === "warn" ? "bg-l-r1s text-l-ink" : "bg-l-bg text-l-ink";
  return <span className={`inline-flex items-center rounded-full px-2.5 py-1 text-xs font-semibold ${cls}`}>{children}</span>;
}

export function Arrow() {
  return (
    <svg viewBox="0 0 16 16" className="h-3.5 w-3.5 shrink-0" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden>
      <path d="M3 8h10M9 4l4 4-4 4" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}
