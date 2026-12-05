import Link from "next/link";
import type { ReactNode } from "react";
import {
  arrivalNote,
  bestMonths,
  bookingNote,
  city,
  flightSpan,
  midBudget,
  presentationSummary,
} from "@/concepts/shared/facts";
import { photos } from "@/concepts/shared/images";
import { Photo } from "@/concepts/shared/photo";
import { Invite } from "@/concepts/shared/invite";
import { conceptPaths } from "@/concepts/shared/paths";

const paths = conceptPaths(1);

export function SundayCompare() {
  const rome = city("rome");
  const london = city("london");
  return (
    <article className="mx-auto max-w-3xl px-4 py-10">
      <p className="text-xs tracking-[0.2em] text-sea uppercase">Comparison</p>
      <h1 className="mt-2 text-5xl leading-[0.95]">Rome or London, from someone who would book either.</h1>
      <p className="mt-4 text-lg leading-relaxed">
        This is not a scorecard. It is the conversation we have when a friend asks which city to open first.
      </p>
      <div className="mt-8 grid gap-4 sm:grid-cols-2">
        <Photo shot={photos.rome} />
        <Photo shot={photos.london} />
      </div>
      <Section title="The short version">
        <p>{presentationSummary(rome)} {presentationSummary(london)}</p>
        <p className="mt-3">
          <Link href={paths.place("rome")} className="text-sea underline">Read Rome</Link>
          {" · "}
          <Link href={paths.place("london")} className="text-sea underline">Read London</Link>
        </p>
      </Section>
      <Section title="When to go">
        <p>In Rome we like {bestMonths(rome)}. In London, {bestMonths(london)}. Both cities have a sweet stretch and a crowded one. We would rather book the sweet stretch and tell you so plainly.</p>
      </Section>
      <Section title="Getting there">
        <p>{flightSpan(rome)} {arrivalNote(rome)}</p>
        <p className="mt-3">{flightSpan(london)} {arrivalNote(london)}</p>
      </Section>
      <Section title="The table and the bed">
        <p>A sample mid day in Rome is {midBudget(rome)?.label}. In London, {midBudget(london)?.label}. Those are sample figures, not quotes.</p>
        <p className="mt-3">{rome.food?.tips}</p>
        <p className="mt-3">{london.food?.tips}</p>
      </Section>
      <Section title="What we would book">
        <p><strong className="font-medium">Rome.</strong> {bookingNote(rome)}</p>
        <p className="mt-3"><strong className="font-medium">London.</strong> {bookingNote(london)}</p>
      </Section>
      <Invite href={paths.chat("rome")} place="Rome or London" />
    </article>
  );
}

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="mt-10 border-t border-line pt-6">
      <h2 className="text-3xl">{title}</h2>
      <div className="mt-3 leading-relaxed">{children}</div>
    </section>
  );
}
