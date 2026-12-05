import type { Metadata } from "next";
import Link from "next/link";
import { getDestination, isFullGuide } from "../_shared/content";
import { compareStory } from "../_shared/compare";
import { chapters, frontStories } from "../_shared/editorial";
import { atlas, visitable } from "../_shared/guides";
import { cCompare, cGuide } from "../_shared/paths";
import { tabPhoto } from "../_shared/photos";
import { AskUs, Cover, hand, Head, Icon, More, Note, Print, sheet, type } from "./_ui/kit";
import { SketchMapFig } from "./_ui/Map";
import { guidePins } from "./_ui/places";

export const metadata: Metadata = {
  title: "Somewhere Easy: friendly destination guides",
  description: "Friendly, clear destination guides. The practical answer first, the detail when you want it.",
  alternates: { canonical: "/" },
  robots: { index: false, follow: false },
};

function Shelf({ slug, no }: { slug: string; no: string }) {
  const d = getDestination(slug)!;
  const list = chapters(d).slice(1, 5);
  return (
    <li className="grid grid-cols-[7.5rem_minmax(0,1fr)] items-start gap-x-5 gap-y-4 sm:grid-cols-[11rem_minmax(0,1fr)] sm:gap-x-7">
      <Link href={cGuide(2, d)} aria-hidden tabIndex={-1} className={`block ${no === "01" ? "-rotate-1" : "rotate-1"}`}>
        <Cover d={d} no={no} />
      </Link>
      <div>
        <p className={`${type} text-f-soft`}>Full guide · 10 chapters</p>
        <h3 className="mt-1.5 text-[clamp(2.4rem,10vw,3.5rem)] leading-[0.9] font-extrabold tracking-[-0.01em] uppercase [font-stretch:75%]">
          <Link href={cGuide(2, d)} className="hover:bg-f-sun">
            {d.name}
          </Link>
        </h3>
        <p className="mt-2.5 text-[1.0625rem] leading-relaxed">{d.summary}</p>
      </div>
      <div className="col-span-2 sm:col-span-1 sm:col-start-2">
        <ol className="border-t-[1.5px] border-f-ink">
          {list.map((c) => (
            <li key={c.tab} className="border-b border-dashed border-f-ink/40">
              <Link href={cGuide(2, d, c.tab)} className="flex items-center gap-2.5 py-2.5 text-[1rem] leading-snug hover:bg-f-sun">
                <Icon name={c.tab} className="size-[1.125rem]" />
                {c.question}
              </Link>
            </li>
          ))}
        </ol>
        <p className="mt-4">
          <More href={cGuide(2, d)}>Open the {d.name} guide</More>
        </p>
      </div>
    </li>
  );
}

export default function Home() {
  const [top, ...rest] = frontStories();
  const rome = getDestination("rome")!;
  const london = getDestination("london")!;
  const europe = getDestination("europe")!;
  const story = compareStory(rome, london);
  const places = visitable();
  return (
    <div>
      <section className="grid items-start gap-x-12 gap-y-9 pt-7 sm:pt-10 lg:grid-cols-[minmax(0,6fr)_minmax(0,5fr)]">
        <div>
          <p className={`${type} text-f-soft`}>Somewhere Easy field guides</p>
          <h1 className="mt-3 text-[clamp(2.7rem,11.5vw,5.5rem)] leading-[0.92] font-extrabold tracking-[-0.03em] text-balance [font-stretch:80%]">
            Friendly guides to the places you&apos;re thinking about.
          </h1>
          <p className="mt-5 max-w-[34rem] text-[1.25rem] leading-[1.45]">
            The practical answer first, the detail when you want it. And when you&apos;re ready, we&apos;ll plan it with you.
          </p>
          <Note className="mt-5 max-w-[30rem] text-[1.125rem]">Start with Rome or London. Those two are written in full; the rest are short for now.</Note>
        </div>
        <SketchMapFig
          id="europe"
          pins={guidePins(places)}
          alt={`Sketch map of Europe with the places we have guides for: ${places.map((p) => p.name).join(", ")}.`}
          caption="Where our guides go so far. Red pins have a full guide."
          className="mx-auto w-full max-w-[34rem]"
        />
      </section>

      <section aria-labelledby="shelf" className="mt-14 sm:mt-20">
        <Head kicker="The full guides" title="Start with one of these" id="shelf" />
        <ul className="mt-7 grid gap-x-12 gap-y-12 lg:grid-cols-2">
          <Shelf slug="rome" no="01" />
          <Shelf slug="london" no="02" />
        </ul>
      </section>

      <section aria-labelledby="answers" className="mt-14 sm:mt-20">
        <Head kicker="Straight answers" title="The questions people ask us most" id="answers" />
        <div className="mt-8 grid items-start gap-x-12 gap-y-9 lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)]">
          <article>
            <Print photo={tabPhoto(top.d.slug, top.chapter.tab)} sizes="(min-width: 1024px) 30rem, 100vw" tilt={0} />
            <p className={`${type} mt-5 flex items-center gap-2 text-f-soft`}>
              <Icon name={top.chapter.tab} className="size-[1.125rem] text-f-ink" />
              {top.d.name} · {top.chapter.label}
            </p>
            <h3 className="mt-2 text-[clamp(1.8rem,7vw,2.6rem)] leading-[1.02] font-extrabold tracking-[-0.02em] text-balance [font-stretch:82%]">
              <Link href={cGuide(2, top.d, top.chapter.tab)} className="hover:bg-f-sun">
                {top.chapter.question}
              </Link>
            </h3>
            <p className="mt-3 text-[1.125rem] leading-relaxed">
              <span className="f-mark">{top.chapter.answer.split(". ")[0]}.</span> {top.chapter.answer.split(". ").slice(1).join(". ")}
            </p>
          </article>
          <ol className={`${sheet} px-5 py-2 sm:px-7`}>
            {rest.map((s) => (
              <li key={s.d.slug + s.chapter.tab} className="border-t border-dashed border-f-pencil py-5 first:border-t-0">
                <p className={`${type} flex items-center gap-2 text-f-soft`}>
                  <Icon name={s.chapter.tab} className="size-[1.125rem] text-f-ink" />
                  {s.d.name} · {s.chapter.label}
                </p>
                <h3 className="mt-1.5 text-[1.4rem] leading-[1.1] font-bold text-balance [font-stretch:88%]">
                  <Link href={cGuide(2, s.d, s.chapter.tab)} className="hover:bg-f-sun">
                    {s.chapter.question}
                  </Link>
                </h3>
                <p className="mt-1.5 line-clamp-2 text-[1rem] leading-snug text-f-soft">{s.chapter.answer}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section aria-labelledby="versus" className="mt-14 grid items-center gap-x-12 gap-y-8 border-y-[1.5px] border-f-ink py-10 sm:mt-20 sm:py-12 md:grid-cols-[minmax(0,22rem)_minmax(0,1fr)]">
        <div className="mx-auto grid w-full max-w-[22rem] grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-center gap-3">
          <Cover d={rome} className="-rotate-2" />
          <span aria-hidden className={`${hand} text-[1.75rem] font-bold text-f-stamp`}>
            or
          </span>
          <Cover d={london} className="rotate-2" />
        </div>
        <div>
          <p className={`${type} text-f-soft`}>Can&apos;t decide?</p>
          <h2 id="versus" className="mt-2 text-[clamp(2.6rem,11vw,4.5rem)] leading-[0.9] font-extrabold tracking-[-0.02em] uppercase [font-stretch:75%]">
            {story.title}
          </h2>
          <p className="mt-3 max-w-[34rem] text-[1.2rem] leading-[1.45]">{story.dek}</p>
          <p className="mt-5">
            <More href={cCompare(2, "rome", "london")}>Read the comparison</More>
          </p>
        </div>
      </section>

      <section aria-labelledby="atlas" className="mt-14 sm:mt-20">
        <Head kicker="Every guide" title="Browse by country" id="atlas" />
        <ul className="mt-8 grid gap-x-8 gap-y-10 sm:grid-cols-2 lg:grid-cols-4">
          {atlas().map(({ country, places: inside }) => (
            <li key={country.slug} className="grid grid-cols-[5.5rem_minmax(0,1fr)] items-start gap-x-4">
              <Link href={cGuide(2, country)} aria-hidden tabIndex={-1} className="block">
                <Cover d={country} />
              </Link>
              <div>
                <h3 className="text-[1.6rem] leading-none font-extrabold tracking-[-0.01em] uppercase [font-stretch:75%]">
                  <Link href={cGuide(2, country)} className="hover:bg-f-sun">
                    {country.name}
                  </Link>
                </h3>
                <ul className="mt-2">
                  {inside.map((p) => (
                    <li key={p.slug} className="border-b border-dashed border-f-ink/40">
                      <Link href={cGuide(2, p)} className="flex items-baseline justify-between gap-2 py-2 text-[1rem] hover:bg-f-sun">
                        {p.name}
                        <span className="font-f-type text-[11px] tracking-[0.04em] text-f-soft uppercase">{isFullGuide(p) ? "Full" : "Brief"}</span>
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            </li>
          ))}
        </ul>
        <AskUs d={europe} about="where to go" starters={["Where in Europe should we start?", "Rome or London for a first trip abroad?"]} className="mx-auto mt-14 max-w-[44rem]" />
      </section>
    </div>
  );
}
