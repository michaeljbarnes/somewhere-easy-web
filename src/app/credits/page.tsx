import type { Metadata } from "next";
import { repo } from "@/lib/listings/repository";
import { LISTING_CATEGORIES } from "@/lib/listings/types";
import { MAP_CREDITS } from "@/lib/mapConfig";
import { licenseUrl, PHOTOS, type Photo } from "@/lib/photos";
import { Credit, Pic } from "@/components/Pic";
import { Sheet, small, tapLink, title } from "@/components/kit";

export const metadata: Metadata = {
  title: "Photo and map credits",
  description: "Who took each photograph used in the guides, where the listings' facts and the maps come from, and the license each is shared under.",
  robots: { index: false, follow: false },
};

/** Photographs that only the listings use: found through Wikidata, one per place. The guides' own are in PHOTOS. */
async function listingPhotos(): Promise<Photo[]> {
  const { listings } = repo();
  const seen = new Set<string>(Object.values(PHOTOS).map((p: Photo) => p.href));
  const out: Photo[] = [];
  for (const city of await listings.cities()) {
    for (const category of LISTING_CATEGORIES) {
      const { items } = await listings.list({ city, category, sort: "name", page: 1, perPage: 1000 });
      for (const { photo } of items) {
        if (!photo || seen.has(photo.href)) continue;
        seen.add(photo.href);
        out.push(photo);
      }
    }
  }
  return out.sort((a, b) => a.caption.localeCompare(b.caption));
}

export default async function Credits() {
  const photos: Photo[] = Object.values(PHOTOS);
  const more = await listingPhotos();
  return (
    <>
      <header className="pt-8 pb-10 sm:pt-12 sm:pb-14">
        <h1 className={title}>Photo and map credits</h1>
        <p className="mt-4 max-w-[40rem] text-[1.25rem] leading-[1.45] text-pretty sm:text-[1.375rem]">
          The guides and listings draw on {photos.length + more.length} freely licensed photographs from Wikimedia Commons. Thank you to the photographers.
        </p>
        <p className="mt-4 max-w-[40rem] text-[1.0625rem] leading-relaxed text-soft">
          Some pictures are cropped to fit the page; nothing else is changed. Each title opens the original file, where the full license terms are.
        </p>
      </header>
      <Sheet>
        <section aria-labelledby="photos" className="py-10 sm:py-14">
          <h2 id="photos" className="sr-only">
            Photographs
          </h2>
          <ul className="max-w-[46rem]">
            {photos.map((p) => (
              <li key={p.key} className="grid grid-cols-[5rem_minmax(0,1fr)] items-start gap-4 border-t border-dashed border-pencil py-4 first:border-t-0 first:pt-0">
                <Pic photo={p} sizes="5rem" max={330} decorative className="aspect-square w-full border-[1.5px] border-ink" />
                <div>
                  <a href={p.href} rel="noreferrer" className={`${tapLink} text-[1.0625rem] leading-snug font-semibold`}>
                    {p.caption}
                  </a>
                  <p className="text-base leading-snug">{p.by}</p>
                  <a href={licenseUrl(p.license)} rel="noreferrer license" className={`${tapLink} ${small} min-w-11`}>
                    License: {p.license}
                  </a>
                </div>
              </li>
            ))}
          </ul>
        </section>
        {more.length > 0 && (
          <section aria-labelledby="listing-photos" className="py-10 sm:py-14">
            <h2 id="listing-photos" className="text-[1.5rem] leading-tight font-bold">
              Photographs on listing pages
            </h2>
            <p className="mt-3 max-w-[42rem] text-[1.0625rem] leading-relaxed">
              {more.length} more, each the picture Wikidata holds for the place. Each line opens the original file, where the full license terms are.
            </p>
            <ul className="mt-4 max-w-[46rem] gap-x-10 sm:columns-2">
              {more.map((p) => (
                <li key={p.key} className="break-inside-avoid border-t border-dashed border-pencil text-base leading-snug">
                  <Credit photo={p} lead={p.caption} />
                </li>
              ))}
            </ul>
          </section>
        )}
        <section aria-labelledby="data" className="py-10 sm:py-14">
          <h2 id="data" className="text-[1.5rem] leading-tight font-bold">
            Listings
          </h2>
          <p className="mt-3 max-w-[42rem] text-[1.0625rem] leading-relaxed">
            The descriptions are ours. Each place&apos;s position, address and opening hours, and the stations near it, are from{" "}
            <a href="https://www.openstreetmap.org/copyright" rel="noreferrer" className={tapLink}>
              © OpenStreetMap contributors
            </a>{" "}
            under the Open Database License. Some positions and websites are from{" "}
            <a href="https://www.wikidata.org/wiki/Wikidata:Licensing" rel="noreferrer" className={tapLink}>
              Wikidata
            </a>{" "}
            (CC0). Volunteers keep both up to date, so check with the place before you go.
          </p>
        </section>
        <section aria-labelledby="maps" className="py-10 sm:py-14">
          <h2 id="maps" className="text-[1.5rem] leading-tight font-bold">
            Maps
          </h2>
          <p className="mt-3 max-w-[42rem] text-[1.0625rem] leading-relaxed">
            The sketch maps are drawn from Natural Earth (public domain) and, for the rivers in Rome and London, © OpenStreetMap contributors (ODbL). They are simplified
            drawings, not for finding your way. The neighborhood outlines and the walks are drawn by us and are approximate.
          </p>
          <p className="mt-3 max-w-[42rem] text-[1.0625rem] leading-relaxed">
            The live maps are our own design, drawn with MapLibre over street data from:{" "}
            {MAP_CREDITS.map((c, i) => (
              <span key={c.href}>
                {i > 0 && ", "}
                <a href={c.href} rel="noreferrer" className={tapLink}>
                  {c.label}
                </a>
              </span>
            ))}
            .
          </p>
        </section>
      </Sheet>
    </>
  );
}
