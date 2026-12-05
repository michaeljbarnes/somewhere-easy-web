import Link from "next/link";
import { isPlaceSlug, italy, italyPlaces, presentationSummary } from "@/concepts/shared/facts";
import { photoFor } from "@/concepts/shared/images";
import { Photo } from "@/concepts/shared/photo";
import { conceptPaths } from "@/concepts/shared/paths";

const paths = conceptPaths(1);

export function SundayItaly() {
  const hub = italy();
  return (
    <article className="mx-auto max-w-6xl px-4 py-10">
      <p className="text-sm text-muted">
        <Link href={paths.home} className="underline">Guides</Link> / Italy
      </p>
      <header className="mt-4 grid gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] lg:items-end">
        <div>
          <p className="text-xs tracking-[0.2em] text-sea uppercase">Country</p>
          <h1 className="mt-2 text-5xl sm:text-6xl">{hub.name}</h1>
          <p className="mt-4 max-w-xl text-lg leading-relaxed">{presentationSummary(hub)}</p>
        </div>
        <Photo shot={photoFor("italy")} priority />
      </header>
      <section className="mt-12 max-w-2xl space-y-3">
        <h2 className="text-3xl">Why people go</h2>
        {hub.whyGo.map((reason) => (
          <p key={reason} className="text-lg leading-relaxed">{reason}</p>
        ))}
        {hub.advisory && (
          <p className="text-sm text-muted">
            US travel advisory, Level {hub.advisory.level}: {hub.advisory.summary}{" "}
            <a href={hub.advisory.url} className="underline" target="_blank" rel="noreferrer">State Department</a>
          </p>
        )}
      </section>
      <section className="mt-12">
        <h2 className="text-3xl">From the hub</h2>
        <ul className="mt-6 grid gap-8 sm:grid-cols-2">
          {italyPlaces().map((place) => (
            <li key={place.slug}>
              <Photo shot={photoFor(place.slug)} ratio="aspect-[16/10]" />
              {isPlaceSlug(place.slug) ? (
                <Link href={paths.place(place.slug)} className="mt-3 block text-3xl underline-offset-4 hover:underline">{place.name}</Link>
              ) : (
                <h3 className="mt-3 text-3xl">{place.name}</h3>
              )}
              <p className="mt-2 text-sm leading-relaxed text-muted">{presentationSummary(place)}</p>
              {!isPlaceSlug(place.slug) && <p className="mt-2 text-xs tracking-wide text-muted uppercase">Guide coming</p>}
            </li>
          ))}
        </ul>
      </section>
    </article>
  );
}
