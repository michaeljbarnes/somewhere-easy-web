import Link from "next/link";
import { bestMonths, bookingNote, city, presentationSummary } from "@/concepts/shared/facts";
import { photos } from "@/concepts/shared/images";
import { Photo } from "@/concepts/shared/photo";
import { Invite } from "@/concepts/shared/invite";
import { conceptPaths } from "@/concepts/shared/paths";
import { Stamp } from "@/concepts/field/shell";

const paths = conceptPaths(2);

export function FieldCompare() {
  const rome = city("rome");
  const london = city("london");
  return (
    <article className="mx-auto max-w-3xl px-4 py-10">
      <Stamp>A letter</Stamp>
      <h1 className="mt-5 text-5xl leading-[1.02]">If you asked which city to open first</h1>
      <p className="mt-4 text-lg leading-relaxed">
        We would not hand you a winner. We would tell you what each city asks you to book, and what it gives back.
      </p>
      <div className="mt-6 grid gap-4 sm:grid-cols-2">
        <Photo shot={photos.romeStreet} />
        <Photo shot={photos.londonStreet} />
      </div>
      <section className="mt-8 space-y-3">
        <h2 className="text-3xl">Rome</h2>
        <p className="leading-relaxed">{presentationSummary(rome)} We like {bestMonths(rome)}. {bookingNote(rome)}</p>
        <Link href={paths.place("rome")} className="text-sm underline">Open the Rome notes</Link>
      </section>
      <section className="mt-8 space-y-3">
        <h2 className="text-3xl">London</h2>
        <p className="leading-relaxed">{presentationSummary(london)} We like {bestMonths(london)}. {bookingNote(london)}</p>
        <Link href={paths.place("london")} className="text-sm underline">Open the London notes</Link>
      </section>
      <section className="mt-8 bg-sea-soft p-5">
        <h2 className="text-2xl">The useful difference</h2>
        <p className="mt-2 leading-relaxed">
          Rome wants three timed tickets before you fly. London wants a theatre seat and a transit card you already understand. We can take either list.
        </p>
      </section>
      <Invite href={paths.chat("rome")} place="either city" />
    </article>
  );
}
