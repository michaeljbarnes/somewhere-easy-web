import type { ReactNode } from "react";

export interface Row {
  label: string;
  a: ReactNode;
  b: ReactNode;
  /** Which side is better, when that is clear: highlights that cell. */
  better?: "a" | "b" | null;
  note?: string;
}

/** Side-by-side rows. Two columns on every screen size so phones compare at a glance. */
export function CompareTable({ title, nameA, nameB, rows }: { title: string; nameA: string; nameB: string; rows: Row[] }) {
  const shown = rows.filter((r) => r.a !== null || r.b !== null);
  if (!shown.length) return null;
  return (
    <section className="space-y-2">
      <h2 className="text-2xl">{title}</h2>
      <div className="overflow-hidden rounded-xl border border-line bg-card">
        <div className="grid grid-cols-2 border-b border-line bg-paper text-sm font-semibold sm:grid-cols-[minmax(0,12rem)_1fr_1fr]">
          <div className="hidden px-3 py-2 sm:block" />
          <div className="px-3 py-2">{nameA}</div>
          <div className="border-l border-line px-3 py-2">{nameB}</div>
        </div>
        {shown.map((r) => (
          <div key={r.label} className="grid grid-cols-2 border-t border-line text-sm first:border-t-0 sm:grid-cols-[minmax(0,12rem)_1fr_1fr]">
            <div className="col-span-2 px-3 pt-2 text-xs font-medium uppercase tracking-wide text-muted sm:col-span-1 sm:py-2 sm:text-sm sm:normal-case sm:tracking-normal">
              {r.label}
              {r.note && <span className="block text-xs font-normal normal-case text-muted">{r.note}</span>}
            </div>
            <div className={`min-w-0 px-3 py-2 ${r.better === "a" ? "bg-sea-soft/60 font-semibold" : ""}`}>{r.a ?? "–"}</div>
            <div className={`min-w-0 border-l border-line px-3 py-2 ${r.better === "b" ? "bg-sea-soft/60 font-semibold" : ""}`}>
              {r.b ?? "–"}
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}

/** Higher is better unless lowerIsBetter. Ties and missing values get no highlight. */
export function better(a: number | null | undefined, b: number | null | undefined, lowerIsBetter = false): "a" | "b" | null {
  if (a == null || b == null || a === b) return null;
  return (a > b) !== lowerIsBetter ? "a" : "b";
}
