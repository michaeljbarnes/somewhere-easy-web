import type { ReactNode } from "react";

// The Brief's small parts: a label, a verdict, a highlighter and plain rules.

export function Label({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <p className={`font-b-mono text-[11px] tracking-[0.14em] text-b-muted uppercase ${className}`}>{children}</p>;
}

/** The highlighter. It only ever marks an answer. */
export function Mark({ children }: { children: ReactNode }) {
  return <mark className="rounded-[3px] bg-b-mark box-decoration-clone px-[0.14em] text-b-ink">{children}</mark>;
}

export function Verdict({ children, className = "" }: { children: ReactNode; className?: string }) {
  return (
    <p className={`font-b-display text-[clamp(2.5rem,10.5vw,4.75rem)] leading-[1.02] font-normal tracking-[-0.025em] text-balance ${className}`}>
      {children}
    </p>
  );
}

export function Reason({ children }: { children: ReactNode }) {
  return <p className="max-w-[38rem] font-b-display text-[1.3rem] leading-[1.35] text-b-ink sm:text-[1.5rem]">{children}</p>;
}

/** A block of evidence under the verdict. */
export function Evidence({ title, note, children, id }: { title: string; note?: ReactNode; children: ReactNode; id?: string }) {
  return (
    <section id={id} className="border-t border-b-ink pt-4">
      <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
        <h2 className="font-b-display text-[1.75rem] leading-tight font-medium tracking-[-0.01em]">{title}</h2>
        {note && <p className="text-sm text-b-muted">{note}</p>}
      </div>
      <div className="mt-5">{children}</div>
    </section>
  );
}

/** A 1 to 5 score as five ticks, with the number said out loud. */
export function Ticks({ value, label }: { value: number; label?: string }) {
  const n = Math.round(value);
  return (
    <span className="inline-flex items-center gap-[3px]" role="img" aria-label={label ?? `${value} of 5`}>
      {[1, 2, 3, 4, 5].map((i) => (
        <span key={i} className={`h-3 w-[5px] rounded-[1px] ${i <= n ? "bg-b-ink" : "bg-b-line"}`} />
      ))}
    </span>
  );
}

/** Label ........ value */
export function Leader({ label, children }: { label: ReactNode; children: ReactNode }) {
  return (
    <div className="flex items-baseline gap-2">
      <span className="min-w-0">{label}</span>
      <span aria-hidden className="min-w-4 flex-1 -translate-y-1 border-b border-dotted border-b-edge" />
      <span className="shrink-0 font-medium tabular-nums">{children}</span>
    </div>
  );
}

export function Arrow({ className = "" }: { className?: string }) {
  return (
    <svg aria-hidden viewBox="0 0 20 20" className={`inline-block size-[1em] shrink-0 ${className}`} fill="none" stroke="currentColor" strokeWidth="1.6">
      <path d="M3 10h13M11 5l5 5-5 5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function Check({ className = "" }: { className?: string }) {
  return (
    <svg aria-hidden viewBox="0 0 20 20" className={`inline-block size-[1em] shrink-0 ${className}`} fill="none" stroke="currentColor" strokeWidth="2.2">
      <path d="M4 10.5l4 4 8-9" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export const penButton =
  "inline-flex items-center justify-center gap-2 rounded-full bg-b-pen px-5 py-3 text-[15px] font-medium text-white hover:bg-b-ink";
export const lineButton =
  "inline-flex items-center justify-center gap-2 rounded-full border border-b-ink px-5 py-3 text-[15px] font-medium text-b-ink hover:bg-b-ink hover:text-b-paper";
export const textLink = "text-b-pen underline decoration-1 underline-offset-[3px] hover:decoration-2";
