"use client";

import { DECISIONS } from "./decisions";
import { briefValue, useLastBrief } from "./brief";
import { Label, Mark } from "./kit";

/** The brief an account would keep. Shows an empty one until the traveler has decided something. */
export function LastBrief() {
  const last = useLastBrief();
  return (
    <div className="rounded-lg border border-b-ink bg-b-card p-5">
      <Label>{last ? "What your account keeps" : "What an account keeps"}</Label>
      <p className="mt-1 mb-4 font-b-display text-[2rem] leading-none italic">{last ? `${last.name} brief` : "Your brief"}</p>
      <ol className="divide-y divide-b-line border-y border-b-line">
        {DECISIONS.map((x) => {
          const v = last ? briefValue(x.key, last.brief) : null;
          return (
            <li key={x.key} className="flex items-baseline gap-3 py-2.5">
              <span className="font-b-mono text-[11px] text-b-muted">{x.n}</span>
              <span className="text-sm">{x.asks}</span>
              <span className="ml-auto text-right text-sm">{v ? <Mark>{v}</Mark> : <span className="text-b-muted">Open</span>}</span>
            </li>
          );
        })}
      </ol>
      <p className="mt-3 text-sm text-b-muted">Plus every conversation with the planner, and the reviews you write after the trip.</p>
    </div>
  );
}
