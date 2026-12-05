import Link from "next/link";
import type { Destination } from "@/lib/types";
import { bestMonths, city, easeParts, flightSpan, midBudget } from "@/concepts/shared/facts";
import { conceptPaths } from "@/concepts/shared/paths";
import { Ask, Spread } from "@/concepts/almanac/shell";

const paths = conceptPaths(2);

export function AlmanacCompare() {
  const rome = city("rome");
  const london = city("london");
  const line = `Rome's overall ease is ${rome.ease?.overall ?? "unrated"} of 5. London's is ${london.ease?.overall ?? "unrated"} of 5. ${rome.summary} ${london.summary}`;

  return (
    <article className="space-y-10">
      <header className="space-y-3">
        <p className="font-sans text-xs tracking-[0.16em] text-muted uppercase">Chapter · Comparison</p>
        <h1 className="max-w-xl text-5xl leading-tight">Rome and London</h1>
      </header>
      <Spread note={<p>Read both chapters before you decide. Neither page is a verdict by itself.</p>}>
        <Ask place="rome" passage={line}>
          <p className="drop max-w-xl text-lg leading-relaxed">
            London is the easier arrival for most Americans: the language matches, and the sample ease is{" "}
            {london.ease?.overall} of 5. Rome is {rome.ease?.overall} of 5, and the effort sits in tickets, cobbles and
            heat. Choose Rome when the city itself is the reason. Choose London when you want the first trip abroad to
            stay simple.
          </p>
        </Ask>
      </Spread>

      <div className="grid gap-8 md:grid-cols-2">
        <CityColumn d={rome} />
        <CityColumn d={london} />
      </div>

      <section className="space-y-3">
        <h2 className="text-3xl">The same questions</h2>
        <ul className="divide-y divide-line border-y border-line">
          <Pair label="Best months" a={bestMonths(rome)} b={bestMonths(london)} />
          <Pair label="Days" a={rome.daysNeeded ?? ""} b={london.daysNeeded ?? ""} />
          <Pair label="Sample mid budget" a={midBudget(rome)?.label ?? ""} b={midBudget(london)?.label ?? ""} />
          <Pair label="Flights" a={flightSpan(rome) ?? ""} b={flightSpan(london) ?? ""} />
          <Pair label="Language" a={note(rome, "Language")} b={note(london, "Language")} />
          <Pair label="Getting around" a={note(rome, "Getting around")} b={note(london, "Getting around")} />
        </ul>
        <p className="font-sans text-sm text-muted">Budgets are sample figures, per person per day, in local currency.</p>
      </section>

      <p>
        <Link href={paths.chat("rome", { passage: line })} className="font-sans text-sm text-sea underline">
          Ask the planner to choose with you
        </Link>
      </p>
    </article>
  );
}

function note(d: Destination, label: string) {
  return easeParts(d).find((part) => part.label === label)?.note ?? "";
}

function CityColumn({ d }: { d: Destination }) {
  return (
    <section className="min-w-0 border-t border-line pt-4">
      <h2 className="text-4xl">
        <Link href={paths.place(d.slug)} className="underline-offset-4 hover:underline">
          {d.name}
        </Link>
      </h2>
      <p className="mt-3 leading-relaxed">{d.summary}</p>
      <p className="mt-3 font-sans text-sm text-muted">Ease {d.ease?.overall ?? "—"} of 5. {d.daysNeeded} days.</p>
    </section>
  );
}

function Pair({ label, a, b }: { label: string; a: string; b: string }) {
  return (
    <li className="grid gap-2 py-3 md:grid-cols-[9rem_minmax(0,1fr)_minmax(0,1fr)]">
      <h3 className="font-sans text-sm">{label}</h3>
      <p className="text-sm leading-relaxed">
        <span className="font-sans text-muted md:hidden">Rome. </span>
        {a}
      </p>
      <p className="text-sm leading-relaxed">
        <span className="font-sans text-muted md:hidden">London. </span>
        {b}
      </p>
    </li>
  );
}
