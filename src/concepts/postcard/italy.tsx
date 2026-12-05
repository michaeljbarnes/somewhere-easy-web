import Link from "next/link";
import { isPlaceSlug, italy, italyPlaces, presentationSummary } from "@/concepts/shared/facts";
import { photoFor } from "@/concepts/shared/images";
import { conceptPaths } from "@/concepts/shared/paths";

const paths = conceptPaths(3);

export function PostcardItaly() {
  const hub = italy();
  const shot = photoFor("italy");
  return (
    <article>
      <section className="relative min-h-[60vh] bg-ink text-white">
        <img src={shot.src} alt={shot.alt} className="absolute inset-0 h-full w-full object-cover" width={1800} height={1100} />
        <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/20 to-transparent" />
        <div className="relative flex min-h-[60vh] flex-col justify-end px-4 py-8 sm:px-10">
          <p className="text-xs tracking-[0.24em] uppercase">Country</p>
          <h1 className="mt-2 text-5xl text-white sm:text-7xl">{hub.name}</h1>
        </div>
      </section>
      <div className="mx-auto max-w-3xl px-4 py-10">
        <p className="text-xl leading-relaxed">{presentationSummary(hub)}</p>
        <ul className="mt-6 space-y-2">
          {hub.whyGo.map((reason) => (
            <li key={reason} className="leading-relaxed">{reason}</li>
          ))}
        </ul>
      </div>
      <ul>
        {italyPlaces().map((place) => {
          const photo = photoFor(place.slug);
          const inner = (
            <>
              <img src={photo.src} alt={photo.alt} width={1600} height={900} className="aspect-[16/8] w-full object-cover" />
              <span className="mx-auto block max-w-3xl px-4 py-4">
                <span className="block font-serif text-3xl">{place.name}</span>
                <span className="mt-1 block text-sm text-muted">{presentationSummary(place)} · Unsplash</span>
              </span>
            </>
          );
          return (
            <li key={place.slug} className="border-t border-line">
              {isPlaceSlug(place.slug) ? <Link href={paths.place(place.slug)} className="block">{inner}</Link> : <div>{inner}</div>}
            </li>
          );
        })}
      </ul>
    </article>
  );
}
