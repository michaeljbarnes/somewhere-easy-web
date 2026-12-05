"use client";

import Link from "next/link";
import type { Destination } from "@/lib/types";
import { bestMonths, city, easeParts, midBudget } from "@/concepts/shared/facts";
import { conceptPaths } from "@/concepts/shared/paths";
import { useDraft } from "@/concepts/board/draft";

const paths = conceptPaths(3);

export function BoardCompare() {
  const rome = city("rome");
  const london = city("london");
  const { draft, update } = useDraft();

  return (
    <article className="space-y-6">
      <header className="space-y-2">
        <h1 className="text-4xl leading-tight">Decide the base: Rome or London.</h1>
        <p className="text-muted">
          One choice settles the city in the draft. The other decisions stay open until you reach that guide.
        </p>
      </header>
      <div className="grid gap-3 sm:grid-cols-2">
        <Column d={rome} settled={draft.place === "rome"} onPick={() => update({ place: "rome" })} />
        <Column d={london} settled={draft.place === "london"} onPick={() => update({ place: "london" })} />
      </div>
      <ul className="divide-y divide-line rounded-3xl border border-line bg-card">
        <Row label="Ease" a={`${rome.ease?.overall ?? "—"} of 5`} b={`${london.ease?.overall ?? "—"} of 5`} />
        <Row label="Best months" a={bestMonths(rome)} b={bestMonths(london)} />
        <Row label="Days" a={rome.daysNeeded ?? ""} b={london.daysNeeded ?? ""} />
        <Row label="Sample mid budget" a={midBudget(rome)?.label ?? ""} b={midBudget(london)?.label ?? ""} />
        <Row label="Language" a={part(rome, "Language")} b={part(london, "Language")} />
        <Row label="The hard part" a={hardest(rome)} b={hardest(london)} />
      </ul>
      <p className="text-sm text-muted">Ease is our reading. Budgets are sample figures, not quotes.</p>
    </article>
  );
}

function part(d: Destination, label: string) {
  return easeParts(d).find((item) => item.label === label)?.note ?? "";
}

function hardest(d: Destination) {
  const parts = easeParts(d);
  if (!parts.length) return d.summary;
  const low = [...parts].sort((a, b) => a.score - b.score)[0];
  return `${low.label}: ${low.note}`;
}

function Column({ d, settled, onPick }: { d: Destination; settled: boolean; onPick: () => void }) {
  return (
    <section className={`rounded-3xl border p-4 ${settled ? "border-sea bg-sea-soft" : "border-line bg-card"}`}>
      <h2 className="font-serif text-3xl">{d.name}</h2>
      <p className="mt-2 text-sm">{d.summary}</p>
      <button type="button" onClick={onPick} className="mt-4 rounded-full bg-sea px-4 py-2 text-sm font-medium text-white" aria-pressed={settled}>
        {settled ? `${d.name} is the base` : `Base the trip in ${d.name}`}
      </button>
      <p className="mt-2">
        <Link href={paths.place(d.slug)} className="text-sm underline">
          Open the {d.name} decisions
        </Link>
      </p>
    </section>
  );
}

function Row({ label, a, b }: { label: string; a: string; b: string }) {
  return (
    <li className="grid gap-1 px-4 py-3 sm:grid-cols-[8rem_minmax(0,1fr)_minmax(0,1fr)] sm:gap-3">
      <h3 className="text-sm font-medium">{label}</h3>
      <p className="text-sm"><span className="text-muted sm:hidden">Rome. </span>{a}</p>
      <p className="text-sm"><span className="text-muted sm:hidden">London. </span>{b}</p>
    </li>
  );
}
