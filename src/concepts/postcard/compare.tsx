import Link from "next/link";
import { bookingNote, city, presentationSummary } from "@/concepts/shared/facts";
import { photos } from "@/concepts/shared/images";
import { Invite } from "@/concepts/shared/invite";
import { conceptPaths } from "@/concepts/shared/paths";

const paths = conceptPaths(3);

export function PostcardCompare() {
  const rome = city("rome");
  const london = city("london");
  return (
    <article>
      <section className="grid sm:grid-cols-2">
        <figure className="relative min-h-[50vh] bg-ink text-white">
          <img src={photos.rome.src} alt={photos.rome.alt} className="absolute inset-0 h-full w-full object-cover" width={1200} height={900} />
          <figcaption className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 to-transparent p-4">
            <Link href={paths.place("rome")} className="font-serif text-4xl text-white">Rome</Link>
          </figcaption>
        </figure>
        <figure className="relative min-h-[50vh] bg-ink text-white">
          <img src={photos.london.src} alt={photos.london.alt} className="absolute inset-0 h-full w-full object-cover" width={1200} height={900} />
          <figcaption className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 to-transparent p-4">
            <Link href={paths.place("london")} className="font-serif text-4xl text-white">London</Link>
          </figcaption>
        </figure>
      </section>
      <div className="mx-auto max-w-3xl px-4 py-10">
        <p className="text-xs tracking-[0.22em] uppercase">A note</p>
        <h1 className="mt-2 text-5xl">Two cities, one question: which pictures do you want to live in?</h1>
        <p className="mt-4 text-lg leading-relaxed">{presentationSummary(rome)}</p>
        <p className="mt-3 text-lg leading-relaxed">{presentationSummary(london)}</p>
        <h2 className="mt-10 text-4xl">What we would book</h2>
        <p className="mt-3 leading-relaxed">Rome: {bookingNote(rome)}</p>
        <p className="mt-3 leading-relaxed">London: {bookingNote(london)}</p>
        <Invite href={paths.chat("rome")} place="the city you choose" />
      </div>
    </article>
  );
}
