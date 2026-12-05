"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { city, fullGuides, italy, midBudget, presentationSummary } from "@/concepts/shared/facts";
import { conceptPaths } from "@/concepts/shared/paths";
import { draftLines, useDraft, type TripDraft } from "@/concepts/board/draft";

const paths = conceptPaths(3);

export function BoardHome() {
  const router = useRouter();
  const { draft, update } = useDraft();
  const name = draft.place ? city(draft.place).name : null;
  const lines = draftLines(draft, name ?? undefined);
  const next = nextHref(draft);

  return (
    <div className="space-y-8">
      <header className="space-y-3">
        <h1 className="text-4xl leading-tight">Five decisions, then a trip.</h1>
        <p className="max-w-xl text-lg text-muted">
          When to go, how long, where to stay, what to spend, and what to do. Each one settles into a draft that follows you.
        </p>
      </header>

      {lines.length > 0 && name && (
        <section className="rounded-3xl border border-sea bg-card p-5">
          <p className="text-xs tracking-[0.14em] text-sea uppercase">In progress</p>
          <h2 className="mt-1 font-serif text-3xl">{name}</h2>
          <ul className="mt-3 space-y-1 text-sm">
            {lines.map((line) => (
              <li key={line}>{line}</li>
            ))}
          </ul>
          <Link href={next} className="mt-4 inline-block rounded-full bg-sea px-4 py-2.5 text-sm font-medium text-white">
            Settle the next one
          </Link>
        </section>
      )}

      <section className="space-y-3">
        <h2 className="text-2xl">Start from a city</h2>
        <ul className="grid gap-3 sm:grid-cols-2">
          {fullGuides().map((d) => {
            const budget = midBudget(d);
            return (
              <li key={d.slug}>
                <article className="flex h-full flex-col rounded-3xl border border-line bg-card p-4">
                  <h3 className="font-serif text-3xl">{d.name}</h3>
                  <p className="mt-2 flex-1 text-sm">{presentationSummary(d)}</p>
                  <p className="mt-3 text-sm text-muted">
                    {d.daysNeeded} days
                    {budget ? ` · sample mid ${budget.label}` : ""}
                  </p>
                  <button
                    type="button"
                    className="mt-4 rounded-full bg-ink px-4 py-2.5 text-sm font-medium text-white"
                    onClick={() => {
                      update({ place: d.slug === "london" ? "london" : "rome" });
                      router.push(paths.place(d.slug));
                    }}
                  >
                    Plan {d.name}
                  </button>
                </article>
              </li>
            );
          })}
        </ul>
      </section>

      <p>
        <Link href={paths.italy} className="text-sea underline">
          Or start from {italy().name}
        </Link>
        {" · "}
        <Link href={paths.compare} className="text-sea underline">
          Compare Rome and London first
        </Link>
      </p>
    </div>
  );
}

function nextHref(draft: TripDraft) {
  const place = draft.place ?? "rome";
  if (!draft.when) return paths.place(place, "when-to-go");
  if (!draft.stay) return paths.place(place, "where-to-stay");
  if (!draft.doing.length) return paths.place(place, "things-to-do");
  return paths.place(place);
}
