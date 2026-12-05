import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import type { Destination, TabKey } from "@/lib/types";
import { isFullGuide } from "../../../_shared/content";
import { reviewMonth } from "../../../_shared/data";
import {
  bookAheadPlaces,
  cap,
  chapterFor,
  chapters,
  checkedOn,
  currencyName,
  fit,
  glance,
  inWords,
  neighbors,
  ourNote,
  sightGroups,
  travelerLabel,
  type Fact,
} from "../../../_shared/editorial";
import { guideMetadata, guideParams, hubChildren, resolveGuide, siblings, type GuideParams } from "../../../_shared/guides";
import { BreadcrumbLd } from "../../../_shared/JsonLd";
import { cGuide } from "../../../_shared/paths";
import { CreditList, Pic } from "../../../_shared/Pic";
import { guidePhoto, morePhotos, placePhoto, tabPhoto } from "../../../_shared/photos";
import { ChapterBody } from "../../_ui/chapters";
import { BigName, caps, Crumbs, GuideTile, Head, Info, lede, link, Mosaic, Opener, Postcard, prose, SampleNote, Shot, small, Tabs, wrap } from "../../_ui/kit";
import { Rail } from "../../_ui/Rail";

export const dynamicParams = false;

export function generateStaticParams(): GuideParams[] {
  return guideParams();
}

export async function generateMetadata({ params }: { params: Promise<GuideParams> }): Promise<Metadata> {
  const r = resolveGuide((await params).slug);
  return r ? guideMetadata(r.d, r.tab) : {};
}

const two = (n: number) => String(n).padStart(2, "0");

/** The words under the opening photograph: where you are, the name, one line about it. */
function Front({ d, foot, children }: { d: Destination; foot: string; children?: React.ReactNode }) {
  return (
    <header className={`${wrap} pt-7 text-center sm:pt-10`}>
      <Crumbs d={d} />
      <BigName text={d.name} className="mt-5 sm:mt-7" />
      <p className={`${lede} mx-auto mt-6 max-w-[40rem] text-pretty`}>{d.summary}</p>
      <p className={`${caps} mt-5 text-p-mist`}>{foot}</p>
      {children}
    </header>
  );
}

function WhyGo({ d }: { d: Destination }) {
  return (
    <section aria-labelledby="why" className={`${wrap} mt-16 sm:mt-24`}>
      <Head kicker="Why go" title={`${cap(inWords(d.whyGo.length))} reasons ${d.name} is worth the trip`} id="why" />
      <ol className="mt-8 grid gap-x-10 border-t border-p-seam md:grid-cols-3 md:border-t-0">
        {d.whyGo.map((w, i) => (
          <li key={w} className="grid grid-cols-[3.5rem_minmax(0,1fr)] items-baseline gap-x-3 border-b border-p-seam py-5 md:block md:border-t md:border-b-0 md:pt-6">
            <span aria-hidden className="text-[2.75rem] leading-none font-extralight text-p-brass md:text-[3.5rem]">
              {i + 1}
            </span>
            <p className="text-[1.25rem] leading-snug font-light md:mt-4">{w}.</p>
          </li>
        ))}
      </ol>
    </section>
  );
}

function Suits({ d, className = "" }: { d: Destination; className?: string }) {
  const f = fit(d);
  return (
    <section aria-labelledby="suits" className={`${wrap} ${className}`}>
      <div className="border-t border-p-seam pt-7">
        <Head kicker="Who it suits" title={`Is ${d.name} your kind of trip?`} id="suits" />
        <dl className="mt-6 grid gap-x-14 gap-y-6 md:grid-cols-2">
          <div>
            <dt className={`${caps} text-p-mist`}>A good fit for</dt>
            <dd className="mt-2 text-[1.25rem] leading-snug font-light">{f.good}.</dd>
          </div>
          {f.less && (
            <div>
              <dt className={`${caps} text-p-mist`}>Think it through first</dt>
              <dd className="mt-2 text-[1.25rem] leading-snug font-light">
                {f.less}. <span className="text-p-mist">{f.note}</span>
              </dd>
            </div>
          )}
        </dl>
      </div>
    </section>
  );
}

function Overview({ d }: { d: Destination }) {
  const list = chapters(d);
  const note = ourNote(d.slug);
  const quote = d.travelerReviews?.find((r) => r.wouldReturn);
  const book = bookAheadPlaces(d.slug);
  const musts = sightGroups(d.slug).find((g) => g.tier === "must-see")?.places ?? [];
  const [beside, ...wall] = morePhotos(d.slug);
  return (
    <div>
      <BreadcrumbLd d={d} />
      <Opener photo={guidePhoto(d.slug)} />
      <Front d={d} foot={`Sample guide · Checked ${checkedOn(d.lastVerified)}`} />
      <Tabs d={d} chapters={list} current="" id="chapters" className="mt-9" />

      {note && (
        <section aria-label="A note from us" className={`${wrap} mt-14 grid items-center gap-x-16 gap-y-10 sm:mt-20 lg:grid-cols-[minmax(0,1fr)_minmax(0,24rem)]`}>
          <div className="max-w-[40rem]">
            <p className={`${caps} text-p-brass`}>A note from us</p>
            <div className={`${lede} mt-5 space-y-5`}>
              {note.map((p, i) => (
                <p key={i}>{p}</p>
              ))}
            </div>
            <SampleNote className="mt-5">Sample copy, drawn from the guide below.</SampleNote>
          </div>
          {beside && <Shot photo={beside} shape="aspect-[4/5]" sizes="(min-width: 1024px) 24rem, 100vw" className="mx-auto w-full max-w-[26rem]" />}
        </section>
      )}

      {musts.length > 0 && (
        <section aria-labelledby="musts" className={`${wrap} mt-16 sm:mt-24`}>
          <Head kicker="Don't miss" title={`The ${inWords(musts.length)} sights to build the trip around`} id="musts" />
          <div className="mt-8">
            <Rail label={`sights not to miss in ${d.name}`}>
              {musts.map((p, i) => {
                const photo = placePhoto(p.id);
                return (
                  <li key={p.id} className="w-[68vw] max-w-[18rem] sm:w-[18rem]">
                    <Link href={`${cGuide(3, d, "things-to-do")}#${p.id}`} className="group block">
                      {photo && <Pic photo={photo} sizes="18rem" max={960} className="aspect-[4/5] w-full" />}
                      <span className={`${caps} mt-3.5 block text-p-mist`}>
                        <span className="text-p-brass">{two(i + 1)}</span> · {p.neighborhood}
                      </span>
                      <span className="mt-1.5 block text-[1.25rem] leading-snug group-hover:text-p-brass">{p.name}</span>
                    </Link>
                  </li>
                );
              })}
            </Rail>
          </div>
          <CreditList photos={musts.map((p) => placePhoto(p.id))} className={`${small} -mt-9 max-w-[calc(100%-7rem)]`} />
        </section>
      )}

      <Info facts={glance(d).slice(0, 9)} className="mt-16 sm:mt-24">
        {book.length > 0 && (
          <div className="mt-8">
            <h3 className={`${caps} text-p-brass`}>Book before you fly</h3>
            <ul className="mt-4 grid gap-x-10 sm:grid-cols-2 lg:grid-cols-3">
              {book.map((p) => (
                <li key={p.id} className="border-t border-p-seam py-4">
                  <p className="text-[1.125rem] leading-snug">{p.name}</p>
                  <p className="mt-1 text-[0.975rem] leading-snug text-p-mist">{p.bookAhead}</p>
                </li>
              ))}
            </ul>
          </div>
        )}
      </Info>

      <WhyGo d={d} />

      {wall.length >= 4 && (
        <section aria-labelledby="wall" className={`${wrap} mt-16 sm:mt-24`}>
          <Head kicker="In pictures" title={`A few more of ${d.name}`} id="wall" />
          <Mosaic photos={wall} className="mt-8" />
        </section>
      )}

      <section aria-labelledby="contents" className={`${wrap} mt-16 sm:mt-24`}>
        <Head kicker="In this guide" title={`${d.name}, chapter by chapter`} id="contents" />
        <ol className="mt-8 border-t border-p-seam">
          {list.slice(1).map((c) => (
            <li key={c.tab} className="grid grid-cols-[2.75rem_minmax(0,1fr)] gap-x-3 border-b border-p-seam py-6 sm:grid-cols-[4.5rem_minmax(0,1fr)_11rem] sm:gap-x-8">
              <span aria-hidden className="text-[1.75rem] leading-none font-extralight text-p-brass sm:text-[2.25rem]">
                {c.no}
              </span>
              <div className="max-w-[42rem]">
                <p className={`${caps} text-p-mist`}>{c.label}</p>
                <h3 className="mt-2 text-[clamp(1.35rem,5vw,1.7rem)] leading-tight font-light text-balance">
                  <Link href={cGuide(3, d, c.tab)} className="hover:text-p-brass">
                    {c.question}
                  </Link>
                </h3>
                <p className="mt-2 text-[1.0625rem] leading-relaxed text-p-mist">{c.answer}</p>
              </div>
              <Link href={cGuide(3, d, c.tab)} aria-hidden tabIndex={-1} className="hidden sm:block">
                <Pic photo={tabPhoto(d.slug, c.tab)} sizes="11rem" max={500} decorative className="aspect-[3/2] w-full" />
              </Link>
            </li>
          ))}
        </ol>
        <CreditList photos={list.slice(1).map((c) => tabPhoto(d.slug, c.tab))} className={`${small} mt-4 hidden sm:block`} />
      </section>

      <div className={`${wrap} mt-16 sm:mt-24`}>
        <Postcard d={d} className="mx-auto max-w-[60rem]" />
      </div>

      {quote && (
        <figure className={`${wrap} mt-16 text-center sm:mt-24`}>
          <blockquote className="mx-auto max-w-[46rem] text-[clamp(1.6rem,6.5vw,2.6rem)] leading-[1.2] font-extralight text-balance">“{quote.text}”</blockquote>
          <figcaption className={`${caps} mt-6 text-p-mist`}>
            {quote.author} · {travelerLabel(quote.travelerType)} · {reviewMonth(quote.month)} · Sample review
          </figcaption>
        </figure>
      )}

      <Suits d={d} className="mt-16 sm:mt-24" />
    </div>
  );
}

function ChapterPage({ d, tab }: { d: Destination; tab: TabKey }) {
  const list = chapters(d);
  const c = chapterFor(d, tab);
  const { prev, next } = neighbors(d, tab);
  return (
    <div>
      <BreadcrumbLd d={d} />
      <Opener photo={tabPhoto(d.slug, tab)} shape="aspect-[3/2] sm:aspect-[21/9] lg:aspect-[3/1]" />
      <header className={`${wrap} pt-7 text-center sm:pt-10`}>
        <Crumbs d={d} here={c.label} />
        <p className={`${caps} mt-6 text-p-brass`}>
          The {d.name} guide · Chapter {c.no} of {list.length}
        </p>
        <h1 className="mx-auto mt-4 max-w-[52rem] text-[clamp(2.1rem,8.4vw,4rem)] leading-[1.06] font-extralight tracking-[-0.015em] text-balance">{c.question}</h1>
        <p className={`${lede} mx-auto mt-6 max-w-[42rem] text-pretty`}>{c.answer}</p>
        <p className={`${caps} mt-5 text-p-mist`}>Sample guide · Checked {checkedOn(d.lastVerified)}</p>
      </header>
      <Tabs d={d} chapters={list} current={tab} id="chapters" className="mt-9" />

      <article className="mt-12 sm:mt-16">
        <ChapterBody d={d} tab={tab} />
      </article>

      <div className={`${wrap} mt-16 sm:mt-24`}>
        <Postcard d={d} tab={tab} className="mx-auto max-w-[60rem]" />
      </div>

      <nav aria-label="Previous and next chapter" className={`${wrap} mt-16 grid gap-x-6 gap-y-10 sm:mt-24 sm:grid-cols-2`}>
        {[
          { c: prev, word: "Previous chapter" },
          { c: next, word: "Next chapter" },
        ].map(({ c: x, word }) =>
          x ? (
            <Link key={word} href={cGuide(3, d, x.tab)} className="group block">
              <Pic photo={tabPhoto(d.slug, x.tab)} sizes="(min-width: 640px) 50vw, 100vw" max={960} decorative className="aspect-[3/2] w-full sm:aspect-[2/1]" />
              <span className={`${caps} mt-4 block text-p-brass`}>
                {word} · {x.no}
              </span>
              <span className="mt-2 block text-[1.5rem] leading-tight font-light group-hover:text-p-brass">{x.question}</span>
            </Link>
          ) : (
            <span key={word} className="hidden sm:block" />
          ),
        )}
      </nav>
      <div className={wrap}>
        <CreditList photos={[prev, next].flatMap((x) => (x ? [tabPhoto(d.slug, x.tab)] : []))} className={`${small} mt-4`} />
      </div>
    </div>
  );
}

function hubFacts(d: Destination): Fact[] {
  const f = fit(d);
  return [
    ...(d.currency ? [{ label: "Money", value: currencyName(d) }] : []),
    { label: "A good fit for", value: f.good },
    ...(f.less ? [{ label: "Think it through first", value: f.less }] : []),
    { label: "Last checked", value: checkedOn(d.lastVerified) },
  ];
}

/** The places in a country, hung like prints: a wide one, a tall one, a square, another wide one. */
const HANG = [
  { box: "md:col-span-7", shape: "aspect-[3/2]", sizes: "(min-width: 768px) 58vw, 100vw" },
  { box: "md:col-span-5", shape: "aspect-[4/5]", sizes: "(min-width: 768px) 42vw, 100vw" },
  { box: "md:col-span-5", shape: "aspect-[4/5] md:aspect-square", sizes: "(min-width: 768px) 42vw, 100vw" },
  { box: "md:col-span-7", shape: "aspect-[3/2]", sizes: "(min-width: 768px) 58vw, 100vw" },
];

function Hub({ d }: { d: Destination }) {
  const places = hubChildren(d);
  const a = d.advisory;
  const region = d.level === "world-region";
  return (
    <div>
      <BreadcrumbLd d={d} />
      <Opener photo={guidePhoto(d.slug)} />
      <Front d={d} foot={`${cap(inWords(places.length))} ${places.length === 1 ? "guide" : "guides"} · Sample content`} />

      <section aria-labelledby="places" className={`${wrap} mt-14 sm:mt-20`}>
        <div className="border-t border-p-seam pt-7">
          <Head kicker={`Where to go in ${d.name}`} title={region ? "Pick a country" : "Start with one of these"} id="places" />
        </div>
        <ul className="mt-9 grid gap-x-6 gap-y-12 md:grid-cols-12 md:items-end md:gap-y-16">
          {places.map((x, i) => {
            const slot = HANG[i % HANG.length];
            return (
              <li key={x.slug} className={slot.box}>
                <GuideTile d={x} shape={slot.shape} sizes={slot.sizes} />
              </li>
            );
          })}
        </ul>
      </section>

      <WhyGo d={d} />

      <Info facts={hubFacts(d)} className="mt-16 sm:mt-24">
        {a && (
          <div className="mt-8 max-w-[44rem]">
            <h3 className={`${caps} text-p-brass`}>Travel advisory</h3>
            <p className={`${prose} mt-3`}>
              US State Department Level {a.level} of 4. {a.summary}
            </p>
            <p className={`${small} mt-2`}>
              Checked {checkedOn(a.asOf)}.{" "}
              <a href={a.url} rel="noreferrer" className={`${link} text-p-bone`}>
                Official advisory
              </a>
            </p>
          </div>
        )}
      </Info>

      <div className={`${wrap} mt-16 sm:mt-24`}>
        <Postcard d={d} className="mx-auto max-w-[60rem]" />
      </div>
    </div>
  );
}

/** A place we have only a short record for. It says so, and points to the full guides nearby. */
function InBrief({ d }: { d: Destination }) {
  const near = siblings(d);
  const [second] = morePhotos(d.slug);
  return (
    <div>
      <BreadcrumbLd d={d} />
      <Opener photo={guidePhoto(d.slug)} />
      <Front d={d} foot="In brief · Sample content">
        <p className="mx-auto mt-6 max-w-[36rem] text-[1.0625rem] leading-relaxed text-p-mist">
          We&apos;re still writing the full {d.name} guide. Until it&apos;s ready, this is the short version, and we&apos;re happy to talk it through.
        </p>
      </Front>

      <WhyGo d={d} />

      {second && (
        <div className={`${wrap} mt-16 sm:mt-24`}>
          <Shot photo={second} shape="aspect-[3/2] md:aspect-[21/9]" sizes="100vw" max={1920} />
        </div>
      )}

      <Suits d={d} className="mt-16 sm:mt-24" />

      <div className={`${wrap} mt-16 sm:mt-24`}>
        <Postcard d={d} className="mx-auto max-w-[60rem]" />
      </div>

      {near.length > 0 && (
        <section aria-labelledby="near" className={`${wrap} mt-16 sm:mt-24`}>
          <Head kicker="Nearby" title="More guides close by" id="near" />
          <ul className="mt-8 grid grid-cols-2 gap-x-4 gap-y-10 md:grid-cols-4 md:gap-x-6">
            {near.map((x) => (
              <li key={x.slug}>
                <GuideTile d={x} shape="aspect-[4/5]" sizes="(min-width: 768px) 25vw, 50vw" brief />
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}

export default async function GuidePage({ params }: { params: Promise<GuideParams> }) {
  const r = resolveGuide((await params).slug);
  if (!r) notFound();
  const { d, tab } = r;
  if (d.level === "world-region" || d.level === "country") return <Hub d={d} />;
  if (!isFullGuide(d)) return <InBrief d={d} />;
  return tab ? <ChapterPage d={d} tab={tab} /> : <Overview d={d} />;
}
