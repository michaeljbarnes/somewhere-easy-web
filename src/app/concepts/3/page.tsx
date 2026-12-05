import type { Metadata } from "next";
import Link from "next/link";
import { PhotoBand } from "@/components/concepts/PstShell";
import { PHOTOS, rome, london, SampleLine } from "@/components/concepts/shared";
import { ChatInvite } from "@/components/concepts/ChatInvite";

export const metadata: Metadata = { title: "Somewhere Easy — places, in pictures", description: "Photo-first destination guides: Rome and Italy to begin, with short, honest words where they help.", robots: { index: false } };

export default function Home() {
  return (
    <div>
      <h1 className="sr-only">Somewhere Easy — destination guides in pictures, starting with Rome and Italy</h1>
      <PhotoBand photo={PHOTOS.romeHero} eyebrow="Rome · Italy" title="Go somewhere beautiful." sub="Short, honest guides under photographs that make you want to pack. Start with Rome." />
      <div className="flex flex-wrap gap-3 py-6">
        <Link href="/concepts/3/rome" className="bg-pst-ink px-6 py-3 text-sm font-bold text-white focus:outline-none focus-visible:ring-2">Read the Rome guide</Link>
        <Link href="/concepts/3/italy" className="border border-pst-ink px-6 py-3 text-sm font-bold focus:outline-none focus-visible:ring-2">Browse Italy</Link>
      </div>

      <section aria-labelledby="places" className="py-4">
        <h2 id="places" className="text-[11px] font-bold tracking-[0.3em] uppercase text-pst-muted">Places we’re writing about</h2>
        <div className="mt-5 grid gap-8 sm:grid-cols-2">
          <Link href="/concepts/3/rome" className="group focus:outline-none focus-visible:ring-2">
            <img src={PHOTOS.romeDome.src} alt={PHOTOS.romeDome.alt} loading="lazy" className="aspect-[4/3] w-full object-cover" />
            <h3 className="mt-3 font-serif text-3xl font-bold group-hover:underline">Rome</h3>
            <p className="mt-1 max-w-md leading-relaxed text-pst-muted">{rome.summary}</p>
          </Link>
          <article>
            <img src={PHOTOS.london.src} alt={PHOTOS.london.alt} loading="lazy" className="aspect-[4/3] w-full object-cover" />
            <h3 className="mt-3 font-serif text-3xl font-bold">London</h3>
            <p className="mt-1 max-w-md leading-relaxed text-pst-muted">{london.summary}</p>
            <Link href="/concepts/3/compare" className="mt-2 inline-block text-sm font-bold underline underline-offset-4">Rome or London, in pictures →</Link>
          </article>
        </div>
      </section>

      <figure className="relative mt-8">
        <img src={PHOTOS.italyCoast.src} alt={PHOTOS.italyCoast.alt} loading="lazy" className="aspect-[16/9] w-full object-cover sm:aspect-[16/7]" />
        <figcaption className="absolute bottom-4 left-4 max-w-sm text-white"><p className="text-[11px] font-bold tracking-[0.3em] uppercase">Italy</p><p className="mt-1 font-serif text-2xl leading-snug font-bold">One country, a dozen postcards. <Link href="/concepts/3/italy" className="underline underline-offset-4">See them in order →</Link></p></figcaption>
      </figure>

      <div className="mt-10"><ChatInvite concept={3} base="/concepts/3" /></div>
      <div className="mt-6"><SampleLine /></div>
    </div>
  );
}
