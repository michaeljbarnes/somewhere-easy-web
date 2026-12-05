import Link from "next/link";
import { isPlaceSlug, italy, italyPlaces, presentationSummary } from "@/concepts/shared/facts";
import { photoFor } from "@/concepts/shared/images";
import { Photo } from "@/concepts/shared/photo";
import { conceptPaths } from "@/concepts/shared/paths";
import { Stamp } from "@/concepts/field/shell";

const paths = conceptPaths(2);

export function FieldItaly() {
  const hub = italy();
  return (
    <article className="mx-auto max-w-5xl px-4 py-10">
      <Stamp>Country note</Stamp>
      <h1 className="mt-5 text-5xl">{hub.name}, told as a route</h1>
      <p className="mt-4 max-w-2xl text-lg leading-relaxed">{presentationSummary(hub)}</p>
      <div className="mt-8">
        <Photo shot={photoFor("italy")} priority ratio="aspect-[16/9]" />
      </div>
      <section className="mt-10 grid gap-4 sm:grid-cols-3">
        {hub.whyGo.map((reason) => (
          <p key={reason} className="bg-sea-soft p-4 text-sm leading-relaxed">{reason}</p>
        ))}
      </section>
      {hub.advisory && (
        <p className="mt-6 text-sm text-muted">
          US advisory Level {hub.advisory.level}: {hub.advisory.summary}{" "}
          <a className="underline" href={hub.advisory.url} target="_blank" rel="noreferrer">Details</a>
        </p>
      )}
      <h2 className="mt-12 text-3xl">Stops on the route</h2>
      <ul className="mt-6 space-y-8">
        {italyPlaces().map((place, index) => (
          <li key={place.slug} className="grid gap-4 sm:grid-cols-[7rem_minmax(0,1fr)]">
            <p className="font-serif text-4xl text-sea">{String(index + 1).padStart(2, "0")}</p>
            <div>
              <Photo shot={photoFor(place.slug)} ratio="aspect-[16/8]" />
              {isPlaceSlug(place.slug) ? (
                <Link href={paths.place(place.slug)} className="mt-3 block text-3xl underline-offset-4 hover:underline">{place.name}</Link>
              ) : (
                <h3 className="mt-3 text-3xl">{place.name}</h3>
              )}
              <p className="mt-2 leading-relaxed">{presentationSummary(place)}</p>
            </div>
          </li>
        ))}
      </ul>
    </article>
  );
}
