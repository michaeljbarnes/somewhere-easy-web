import type { Metadata } from "next";
import Link from "next/link";
import { getDestination, isFullGuide } from "../_shared/content";
import { compareStory } from "../_shared/compare";
import { chapters, frontStories } from "../_shared/editorial";
import { atlas } from "../_shared/guides";
import { cCompare, cGuide } from "../_shared/paths";
import { Credit, CreditList, Pic } from "../_shared/Pic";
import { guidePhoto, PHOTOS, tabPhoto } from "../_shared/photos";
import { caps, Head, lede, More, name, Opener, Postcard, small, wrap } from "./_ui/kit";
import { Rail } from "./_ui/Rail";

export const metadata: Metadata = {
  title: "Somewhere Easy: friendly destination guides",
  description: "Friendly, clear destination guides. The practical answer first, the detail when you want it.",
  alternates: { canonical: "/" },
  robots: { index: false, follow: false },
};

/** One of the two full guides: a tall photograph, the name, and four ways in. */
function Feature({ slug }: { slug: string }) {
  const d = getDestination(slug)!;
  const photo = guidePhoto(slug);
  const list = chapters(d).slice(1, 5);
  return (
    <li>
      <Link href={cGuide(3, d)} aria-hidden tabIndex={-1} className="block">
        <Pic photo={photo} sizes="(min-width: 768px) 50vw, 100vw" max={1280} decorative className="aspect-[4/5] w-full" />
      </Link>
      <p className={`${small} mt-2.5`}>
        {photo.caption}. <Credit photo={photo} />
      </p>
      <p className={`${caps} mt-7 text-p-brass`}>Full guide · 10 chapters</p>
      <h3 className={`${name} mt-3 text-[clamp(2.75rem,13vw,4.5rem)]`}>
        <Link href={cGuide(3, d)} className="hover:text-p-brass">
          {d.name}
        </Link>
      </h3>
      <p className={`${lede} mt-4 max-w-[34rem]`}>{d.summary}</p>
      <ol className="mt-6 border-t border-p-seam">
        {list.map((c) => (
          <li key={c.tab} className="border-b border-p-seam">
            <Link href={cGuide(3, d, c.tab)} className="flex items-baseline justify-between gap-4 py-3.5 text-[1.0625rem] leading-snug hover:text-p-brass">
              {c.question} <span aria-hidden>→</span>
            </Link>
          </li>
        ))}
      </ol>
      <p className="mt-7">
        <More href={cGuide(3, d)}>Open the {d.name} guide</More>
      </p>
    </li>
  );
}

export default function Home() {
  const stories = frontStories();
  const rome = getDestination("rome")!;
  const london = getDestination("london")!;
  const europe = getDestination("europe")!;
  const story = compareStory(rome, london);
  const versus = [PHOTOS["colosseum-dusk"], PHOTOS["tower-bridge"]];
  const countries = atlas();
  return (
    <div>
      <Opener photo={PHOTOS["amalfi-coast"]} />
      <header className={`${wrap} pt-8 text-center sm:pt-12`}>
        <p className={`${caps} text-p-brass`}>Somewhere Easy guides</p>
        <h1 className="mx-auto mt-5 max-w-[19ch] text-[clamp(2.5rem,10vw,5.25rem)] leading-[1.03] font-extralight tracking-[-0.02em] text-balance">
          Friendly guides to the places you&apos;re thinking about.
        </h1>
        <p className={`${lede} mx-auto mt-6 max-w-[38rem] text-pretty`}>The practical answer first, the detail when you want it. And when you&apos;re ready, we&apos;ll plan it with you.</p>
        <p className={`${caps} mt-5 text-p-mist`}>Rome and London in full · The rest in brief for now</p>
      </header>

      <section aria-labelledby="full" className={`${wrap} mt-16 sm:mt-24`}>
        <div className="border-t border-p-seam pt-7">
          <Head kicker="The full guides" title="Start with one of these" id="full" />
        </div>
        <ul className="mt-9 grid gap-x-6 gap-y-16 md:grid-cols-2 lg:gap-x-10">
          <Feature slug="rome" />
          <Feature slug="london" />
        </ul>
      </section>

      <section aria-labelledby="answers" className={`${wrap} mt-16 sm:mt-24`}>
        <div className="border-t border-p-seam pt-7">
          <Head kicker="Straight answers" title="The questions people ask us most" id="answers" />
        </div>
        <div className="mt-8">
          <Rail label="the questions people ask us most">
            {stories.map((s) => (
              <li key={s.d.slug + s.chapter.tab} className="w-[74vw] max-w-[20rem] sm:w-[20rem]">
                <Link href={cGuide(3, s.d, s.chapter.tab)} aria-hidden tabIndex={-1} className="block">
                  <Pic photo={tabPhoto(s.d.slug, s.chapter.tab)} sizes="20rem" max={960} decorative className="aspect-[4/5] w-full" />
                </Link>
                <p className={`${caps} mt-3.5 text-p-mist`}>
                  {s.d.name} · {s.chapter.label}
                </p>
                <h3 className="mt-1.5 text-[1.4rem] leading-tight font-light">
                  <Link href={cGuide(3, s.d, s.chapter.tab)} className="hover:text-p-brass">
                    {s.chapter.question}
                  </Link>
                </h3>
                <p className="mt-2 line-clamp-3 text-[1rem] leading-snug text-p-mist">{s.chapter.answer}</p>
              </li>
            ))}
          </Rail>
        </div>
        <CreditList photos={stories.map((s) => tabPhoto(s.d.slug, s.chapter.tab))} className={`${small} -mt-9 max-w-[calc(100%-7rem)]`} />
      </section>

      <section aria-labelledby="versus" className="mt-16 sm:mt-24">
        <div className="grid grid-cols-2 gap-px">
          {versus.map((p) => (
            <Pic key={p.key} photo={p} sizes="50vw" max={1280} className="aspect-[4/5] w-full sm:aspect-[3/2] lg:aspect-[2/1]" />
          ))}
        </div>
        <div className={`${wrap} ${small} grid grid-cols-2 gap-x-4 pt-2.5`}>
          {versus.map((p, i) => (
            <p key={p.key} className={i ? "text-right" : ""}>
              {p.caption}. <Credit photo={p} />
            </p>
          ))}
        </div>
        <div className={`${wrap} pt-9 text-center sm:pt-12`}>
          <p className={`${caps} text-p-brass`}>Can&apos;t decide?</p>
          <h2 id="versus" className={`${name} mt-4 pl-[0.12em] text-[clamp(2.25rem,10.5vw,5rem)] text-balance`}>
            {story.title}
          </h2>
          <p className={`${lede} mx-auto mt-5 max-w-[36rem] text-pretty`}>{story.dek}</p>
          <p className="mt-8">
            <More href={cCompare(3, "rome", "london")}>Read the comparison</More>
          </p>
        </div>
      </section>

      <section aria-labelledby="atlas" className={`${wrap} mt-16 sm:mt-24`}>
        <div className="border-t border-p-seam pt-7">
          <Head kicker="Every guide" title="Browse by country" id="atlas" />
        </div>
        <ul className="mt-9 grid grid-cols-2 gap-x-4 gap-y-12 lg:grid-cols-4 lg:gap-x-6">
          {countries.map(({ country, places }) => (
            <li key={country.slug}>
              <Link href={cGuide(3, country)} aria-hidden tabIndex={-1} className="block">
                <Pic photo={guidePhoto(country.slug)} sizes="(min-width: 1024px) 25vw, 50vw" max={960} decorative className="aspect-square w-full" />
              </Link>
              <h3 className={`${name} mt-4 text-[clamp(1.15rem,4.6vw,1.6rem)]`}>
                <Link href={cGuide(3, country)} className="hover:text-p-brass">
                  {country.name}
                </Link>
              </h3>
              <ul className="mt-3 border-t border-p-seam">
                {places.map((p) => (
                  <li key={p.slug} className="border-b border-p-seam">
                    <Link href={cGuide(3, p)} className="flex flex-wrap items-baseline justify-between gap-x-2 py-3 text-[1.0625rem] leading-snug hover:text-p-brass">
                      {p.name}
                      <span className="text-[10.5px] font-medium tracking-[0.16em] text-p-mist uppercase">{isFullGuide(p) ? "Full" : "Brief"}</span>
                    </Link>
                  </li>
                ))}
              </ul>
            </li>
          ))}
        </ul>
        <CreditList photos={countries.map(({ country }) => guidePhoto(country.slug))} className={`${small} mt-6`} />
      </section>

      <div className={`${wrap} mt-16 sm:mt-24`}>
        <Postcard d={europe} about="where to go" starters={["Where in Europe should we start?", "Rome or London for a first trip abroad?"]} className="mx-auto max-w-[60rem]" />
      </div>
    </div>
  );
}
