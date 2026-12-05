import type { Metadata } from "next";
import Link from "next/link";
import { PHOTOS, PhotoImg, rome, london, SampleLine } from "@/components/concepts/shared";
import { ChatInvite } from "@/components/concepts/ChatInvite";

export const metadata: Metadata = { title: "Somewhere Easy — travel guides, beautifully told (Sunday Supplement concept)", description: "Destination guides that read like a Sunday magazine: Rome, London and Italy, with the practical answers in plain sight.", robots: { index: false } };

export default function Home() {
  return (
    <div>
      <section className="pt-8 pb-10 text-center">
        <p className="text-xs font-bold tracking-[0.3em] uppercase text-sup-red">This week’s guides</p>
        <h1 className="mx-auto mt-4 max-w-3xl font-serif text-5xl leading-[1.03] font-black sm:text-7xl">Go somewhere lovely. We’ll handle the rest.</h1>
        <p className="mx-auto mt-5 max-w-xl font-serif text-xl leading-relaxed text-sup-muted italic">Guides written like a magazine, answers written like a friend — and when you’re ready, we can plan and book the whole thing for you.</p>
      </section>

      <figure>
        <img src={PHOTOS.romeHero.src} alt={PHOTOS.romeHero.alt} className="aspect-[16/8] w-full object-cover" />
        <figcaption className="mt-2 text-xs text-sup-muted">Rome, late afternoon. Photo: Unsplash · sample imagery</figcaption>
      </figure>

      <section aria-labelledby="featured" className="border-b border-sup-ink/20 py-10">
        <div className="flex items-baseline justify-between gap-4"><h2 id="featured" className="font-serif text-3xl font-black">01 · Start with Rome</h2><Link href="/concepts/1/rome" className="shrink-0 text-sm font-bold text-sup-red underline underline-offset-4">The full guide →</Link></div>
        <div className="mt-5 grid gap-8 md:grid-cols-[1.4fr_1fr]">
          <div className="prose-guide font-serif text-lg">
            <p>{rome.summary} It is, quite simply, one of the great first trips — and in October, when the light turns honey-coloured and the crowds thin, it might be the best one.</p>
            <p>Our guide is in five short parts: when to go, what to see, where to stay, what to eat, and what it all costs. Read the lot over coffee, or dip into the one part you need.</p>
          </div>
          <ul className="space-y-3">
            {rome.whyGo.map((w) => <li key={w} className="border-l-2 border-sup-red pl-4 leading-relaxed">{w}</li>)}
          </ul>
        </div>
      </section>

      <section aria-labelledby="explore" className="py-10">
        <h2 id="explore" className="font-serif text-3xl font-black">02 · Explore by place</h2>
        <div className="mt-6 grid gap-8 sm:grid-cols-3">
          <Link href="/concepts/1/italy" className="group focus:outline-none focus-visible:ring-2 focus-visible:ring-sup-red"><PhotoImg photo={PHOTOS.italyCoast} ratio="aspect-[4/3]" /><h3 className="mt-3 font-serif text-2xl font-bold group-hover:text-sup-red">Italy</h3><p className="mt-1 leading-relaxed text-sup-muted">Rome first, then the train north. Our country guide, in story order.</p></Link>
          <article><PhotoImg photo={PHOTOS.london} ratio="aspect-[4/3]" /><h3 className="mt-3 font-serif text-2xl font-bold">London</h3><p className="mt-1 leading-relaxed text-sup-muted">{london.summary}</p><Link href="/concepts/1/compare" className="mt-2 inline-block font-bold text-sup-red underline underline-offset-4">Rome or London? Our take →</Link></article>
          <article><PhotoImg photo={PHOTOS.venice} ratio="aspect-[4/3]" /><h3 className="mt-3 font-serif text-2xl font-bold">Venice</h3><p className="mt-1 leading-relaxed text-sup-muted">Unlike anywhere else, and best after the day-trippers leave. The guide is on its way.</p></article>
        </div>
      </section>

      <blockquote className="border-y-2 border-sup-ink py-8 text-center">
        <p className="mx-auto max-w-2xl font-serif text-3xl leading-snug italic">“Walked everywhere and ate better than anywhere we’ve been.”</p>
        <cite className="mt-3 block text-sm font-bold tracking-[0.15em] uppercase not-italic text-sup-muted">A traveler, Rome in October (sample review)</cite>
      </blockquote>

      <div className="py-8"><ChatInvite concept={1} base="/concepts/1" /></div>
      <SampleLine />
    </div>
  );
}
