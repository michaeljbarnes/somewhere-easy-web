import type { Metadata } from "next";
import Link from "next/link";
import { Pic } from "../_shared/Pic";
import { licenseUrl, PHOTOS, type Photo } from "../_shared/photos";

export const metadata: Metadata = {
  title: "Photo credits",
  description: "Who took each photograph used in the design directions, and the license it is shared under.",
  robots: { index: false, follow: false },
};

const SOURCES = { commons: "Wikimedia Commons", unsplash: "Unsplash" } as const;

export default function Credits() {
  const photos: Photo[] = Object.values(PHOTOS);
  return (
    <div data-concept="0" className="bg-k-paper font-sans text-k-ink">
      <main id="main" className="mx-auto max-w-5xl px-5 pt-12 pb-20">
        <p className="text-sm">
          <Link href="/concepts" className="underline underline-offset-2">
            All directions
          </Link>
        </p>
        <h1 className="mt-4 text-4xl font-semibold tracking-tight sm:text-5xl">Photo credits</h1>
        <p className="mt-4 max-w-2xl text-lg text-k-muted">
          The design directions use {photos.length} freely licensed photographs, loaded from where they are published. Thank you to the
          photographers. Some pictures are cropped to fit the page; nothing else is changed. Follow a title for the original file and the
          full license terms.
        </p>
        <ul className="mt-10 grid gap-x-8 gap-y-6 sm:grid-cols-2">
          {photos.map((p) => (
            <li key={p.key} className="grid grid-cols-[5.5rem_minmax(0,1fr)] gap-4 border-t border-k-rule pt-4">
              <Pic photo={p} sizes="5.5rem" max={330} decorative className="aspect-square w-full" />
              <div className="text-sm leading-snug">
                <p className="font-semibold">
                  <a href={p.href} rel="noreferrer" className="underline underline-offset-2">
                    {p.caption}
                  </a>
                </p>
                <p className="mt-1 text-k-muted">
                  {p.by} ·{" "}
                  <a href={licenseUrl(p.license)} rel="noreferrer license" className="underline underline-offset-2">
                    {p.license}
                  </a>{" "}
                  · {SOURCES[p.src]}
                </p>
              </div>
            </li>
          ))}
        </ul>
        <p className="mt-10 max-w-2xl border-t border-k-rule pt-5 text-sm text-k-muted">
          The sketch maps are drawn from Natural Earth (public domain) and, for the rivers in Rome and London, © OpenStreetMap contributors
          (ODbL).
        </p>
      </main>
    </div>
  );
}
