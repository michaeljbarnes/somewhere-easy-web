import type { Metadata } from "next";
import Link from "next/link";
import { getDestination, isFullGuide } from "../_shared/content";
import { compareStory } from "../_shared/compare";
import { chapters, frontStories } from "../_shared/editorial";
import { atlas } from "../_shared/guides";
import { cCompare, cGuide } from "../_shared/paths";
import { Pic } from "../_shared/Pic";
import { guidePhoto, PHOTOS, tabPhoto } from "../_shared/photos";
import { AskUs, Figure, Kicker, label, More, prose, SectionHead } from "./_ui/kit";

export const metadata: Metadata = {
  title: "Somewhere Easy: friendly destination guides",
  description: "Friendly, clear destination guides. The practical answer first, the detail when you want it.",
  alternates: { canonical: "/" },
  robots: { index: false, follow: false },
};

function Feature({ slug, flip = false, lead = false }: { slug: string; flip?: boolean; lead?: boolean }) {
  const d = getDestination(slug)!;
  const list = chapters(d).slice(1, 5);
  return (
    <section aria-labelledby={`feature-${slug}`} data-ink={slug === "london" ? "blue" : "red"} className="grid gap-x-10 gap-y-6 border-b border-s-ink py-9 sm:py-12 lg:grid-cols-12">
      <Figure
        photo={guidePhoto(slug)}
        lead={lead}
        sizes="(min-width: 1024px) 48rem, 100vw"
        shape="aspect-[3/2]"
        className={`-mx-5 sm:mx-0 lg:col-span-8 [&>figcaption]:px-5 sm:[&>figcaption]:px-0 ${flip ? "lg:order-2" : ""}`}
      />
      <div className="self-end lg:col-span-4">
        <Kicker>The {d.name} guide</Kicker>
        <h2 id={`feature-${slug}`} className="mt-2 font-s-display text-[clamp(4.5rem,23vw,8.5rem)] leading-[0.88] lg:text-[clamp(4rem,7.4vw,6.5rem)] font-normal tracking-[-0.035em]">
          <Link href={cGuide(1, d)} className="hover:text-(--accent)">
            {d.name}
          </Link>
        </h2>
        <p className="mt-4 font-s-text text-[1.2rem] leading-[1.4] italic">{d.summary}</p>
        <ol className="mt-5 border-t border-s-rule">
          {list.map((c) => (
            <li key={c.tab} className="border-b border-s-rule">
              <Link href={cGuide(1, d, c.tab)} className="flex items-baseline gap-3 py-2.5 font-s-text text-[1rem] leading-snug hover:text-(--accent)">
                <span className="font-s-label text-[11px] font-semibold tracking-[0.08em] text-(--accent) tabular-nums">{c.no}</span>
                {c.question}
              </Link>
            </li>
          ))}
        </ol>
        <p className="mt-5">
          <More href={cGuide(1, d)}>Read the {d.name} guide</More>
        </p>
      </div>
    </section>
  );
}

export default function Home() {
  const [top, ...rest] = frontStories();
  const rome = getDestination("rome")!;
  const london = getDestination("london")!;
  const europe = getDestination("europe")!;
  const story = compareStory(rome, london);
  return (
    <div>
      <section className="border-b border-s-ink py-9 text-center sm:py-14">
        <h1 className="mx-auto max-w-[18ch] font-s-display text-[clamp(2.3rem,9vw,4.75rem)] leading-[1.02] font-normal tracking-[-0.025em] text-balance">
          Friendly guides to the places you&apos;re thinking about.
        </h1>
        <p className="mx-auto mt-5 max-w-[34rem] font-s-text text-[1.2rem] leading-[1.45] text-s-soft italic">
          The practical answer first, the detail when you want it. And when you&apos;re ready, we&apos;ll plan it with you.
        </p>
      </section>

      <Feature slug="rome" lead />

      <section aria-labelledby="answers" className="border-b border-s-ink py-10 sm:py-14">
        <SectionHead kicker="Straight answers" title="The questions people ask us most" id="answers" />
        <div className="mt-8 grid gap-x-12 gap-y-8 lg:grid-cols-12">
          <article className="lg:col-span-7">
            <Figure photo={tabPhoto(top.d.slug, top.chapter.tab)} sizes="(min-width: 1024px) 42rem, 100vw" max={1280} shape="aspect-[3/2]" />
            <Kicker className="mt-5">
              {top.d.name} · {top.chapter.label}
            </Kicker>
            <h3 className="mt-2 font-s-display text-[clamp(1.9rem,7vw,3rem)] leading-[1.05] font-medium tracking-[-0.01em] text-balance">
              <Link href={cGuide(1, top.d, top.chapter.tab)} className="hover:text-(--accent)">
                {top.chapter.question}
              </Link>
            </h3>
            <p className={`${prose} mt-3 max-w-[38rem]`}>{top.chapter.answer}</p>
          </article>
          <ol className="lg:col-span-5">
            {rest.map((s) => (
              <li key={s.d.slug + s.chapter.tab} data-ink={s.d.slug === "london" ? "blue" : "red"} className="border-t border-s-rule py-5 first:border-t-0 first:pt-0 lg:first:border-t lg:first:pt-5">
                <Kicker>
                  {s.d.name} · {s.chapter.label}
                </Kicker>
                <h3 className="mt-1.5 font-s-display text-[1.5rem] leading-[1.12] font-medium text-balance">
                  <Link href={cGuide(1, s.d, s.chapter.tab)} className="hover:text-(--accent)">
                    {s.chapter.question}
                  </Link>
                </h3>
                <p className="mt-1.5 line-clamp-2 font-s-text text-[1rem] leading-snug text-s-soft">{s.chapter.answer}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <Feature slug="london" flip />

      <section aria-labelledby="versus" className="grid items-center gap-x-10 gap-y-7 border-b border-s-ink py-10 sm:py-14 lg:grid-cols-[minmax(0,1fr)_minmax(0,22rem)_minmax(0,1fr)]">
        <div className="grid grid-cols-2 gap-2 lg:contents">
          <Pic photo={PHOTOS.colosseum} sizes="(min-width: 1024px) 26rem, 50vw" max={960} className="aspect-[4/5] w-full lg:order-1" />
          <Pic photo={PHOTOS.westminster} sizes="(min-width: 1024px) 26rem, 50vw" max={960} className="aspect-[4/5] w-full lg:order-3" />
        </div>
        <div className="text-center lg:order-2">
          <Kicker>Can&apos;t decide?</Kicker>
          <h2 id="versus" className="mt-2 font-s-display text-[clamp(2.75rem,12vw,4.5rem)] leading-[0.95] font-normal tracking-[-0.03em] text-balance">
            {story.title}
          </h2>
          <p className="mt-4 font-s-text text-[1.125rem] leading-[1.45] text-s-soft italic">{story.dek}</p>
          <p className="mt-5">
            <More href={cCompare(1, "rome", "london")}>Read the comparison</More>
          </p>
        </div>
      </section>

      <section aria-labelledby="atlas" className="py-10 sm:py-14">
        <SectionHead kicker="Every guide" title="Browse by country" id="atlas" />
        <ul className="mt-8 grid gap-x-10 gap-y-8 sm:grid-cols-2 lg:grid-cols-4">
          {atlas().map(({ country, places }) => (
            <li key={country.slug} className="border-t-2 border-s-ink pt-3">
              <h3 className="font-s-display text-[2rem] leading-none font-medium">
                <Link href={cGuide(1, country)} className="hover:text-(--accent)">
                  {country.name}
                </Link>
              </h3>
              <ul className="mt-3">
                {places.map((p) => (
                  <li key={p.slug} className="border-b border-s-rule">
                    <Link href={cGuide(1, p)} className="flex items-baseline justify-between gap-3 py-2.5 font-s-text text-[1.0625rem] hover:text-(--accent)">
                      {p.name}
                      <span className={`${label} text-s-soft`}>{isFullGuide(p) ? "Full guide" : "In brief"}</span>
                    </Link>
                  </li>
                ))}
              </ul>
            </li>
          ))}
        </ul>
        <div data-ink="green" className="mx-auto mt-14 max-w-[46rem]">
          <AskUs d={europe} about="where to go" starters={["Where in Europe should we start?", "Rome or London for a first trip abroad?"]} />
        </div>
      </section>
    </div>
  );
}
