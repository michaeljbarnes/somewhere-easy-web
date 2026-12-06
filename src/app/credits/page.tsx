import type { Metadata } from "next";
import { licenseUrl, PHOTOS, type Photo } from "@/lib/photos";
import { Pic } from "@/components/Pic";
import { Sheet, small, tapLink, title } from "@/components/kit";

export const metadata: Metadata = {
  title: "Photo and map credits",
  description: "Who took each photograph used in the guides, and the license it is shared under.",
  robots: { index: false, follow: false },
};

export default function Credits() {
  const photos: Photo[] = Object.values(PHOTOS);
  return (
    <>
      <header className="pt-8 pb-10 sm:pt-12 sm:pb-14">
        <h1 className={title}>Photo and map credits</h1>
        <p className="mt-4 max-w-[40rem] text-[1.25rem] leading-[1.45] text-pretty sm:text-[1.375rem]">
          The guides draw on {photos.length} freely licensed photographs from Wikimedia Commons. Thank you to the photographers.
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
        <section aria-labelledby="maps" className="py-10 sm:py-14">
          <h2 id="maps" className="text-[1.5rem] leading-tight font-bold">
            Maps
          </h2>
          <p className="mt-3 max-w-[42rem] text-[1.0625rem] leading-relaxed">
            The sketch maps are drawn from Natural Earth (public domain) and, for the rivers in Rome and London, © OpenStreetMap contributors (ODbL). They are simplified
            drawings, not for finding your way.
          </p>
        </section>
      </Sheet>
    </>
  );
}
