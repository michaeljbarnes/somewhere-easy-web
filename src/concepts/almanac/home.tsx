import Link from "next/link";
import { bestMonths, city, italy, midBudget, presentationSummary } from "@/concepts/shared/facts";
import { conceptPaths } from "@/concepts/shared/paths";
import { Ask, Spread } from "@/concepts/almanac/shell";

const paths = conceptPaths(2);
const rome = city("rome");
const london = city("london");
const hub = italy();

export function AlmanacHome() {
  const contents = [
    { n: "I", title: "Italy", href: paths.italy, note: presentationSummary(hub) },
    { n: "II", title: "Rome", href: paths.place("rome"), note: presentationSummary(rome) },
    { n: "III", title: "London", href: paths.place("london"), note: presentationSummary(london) },
    { n: "IV", title: "Rome and London", href: paths.compare, note: "A short comparison, then a letter to the planner." },
  ];

  return (
    <article className="space-y-12">
      <header className="space-y-4 border-b border-line pb-8">
        <p className="font-sans text-xs tracking-[0.2em] text-muted uppercase">Volume I</p>
        <h1 className="max-w-xl text-5xl leading-[1.05] sm:text-6xl">A travel almanac you can talk to.</h1>
        <p className="font-sans text-sm text-muted">Somewhere Easy · for readers in the United States · sample text</p>
      </header>

      <Spread
        note={
          <p>
            Rome, best months {bestMonths(rome)}. Sample mid budget {midBudget(rome)?.label}. London, {bestMonths(london)}.{" "}
            {midBudget(london)?.label}.
          </p>
        }
      >
        <Ask place="rome" passage="The almanac is a calm record of what to decide, with the planner a margin note away.">
          <div className="space-y-4 text-lg leading-relaxed">
            <p className="drop">
              This is a record of two cities and the country that holds one of them. It leads with what you need to
              decide: when to go, where to sleep, and what is worth the walk.
            </p>
            <p>
              Any paragraph can be handed to the planner. The first letter is free. After that, a free account keeps
              the correspondence.
            </p>
          </div>
        </Ask>
      </Spread>

      <section className="space-y-2">
        <h2 className="text-3xl">Contents</h2>
        <ol>
          {contents.map((item) => (
            <li key={item.n} className="border-t border-line">
              <Link href={item.href} className="grid grid-cols-[2.5rem_minmax(0,1fr)] gap-3 py-4">
                <span className="font-sans text-sm text-sea">{item.n}</span>
                <span className="min-w-0">
                  <span className="block text-3xl">{item.title}</span>
                  <span className="mt-1 block text-sm leading-relaxed text-muted">{item.note}</span>
                </span>
              </Link>
            </li>
          ))}
        </ol>
      </section>
    </article>
  );
}
