import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import type { Destination, TabKey } from "@/lib/types";
import { isFullGuide, placesFor } from "../../../_shared/content";
import { reviewMonth } from "../../../_shared/data";
import {
  bookAheadPlaces,
  chapterFor,
  chapters,
  checkedOn,
  currencyName,
  fit,
  glance,
  inWords,
  midDay,
  monthRows,
  neighbors,
  ourNote,
  travelerLabel,
  type Chapter,
  type Fact,
} from "../../../_shared/editorial";
import { guideMetadata, guideParams, hubChildren, resolveGuide, siblings, type GuideParams } from "../../../_shared/guides";
import { BreadcrumbLd } from "../../../_shared/JsonLd";
import { cGuide } from "../../../_shared/paths";
import { Pic } from "../../../_shared/Pic";
import { dishPhoto, guidePhoto, placePhoto, tabPhoto } from "../../../_shared/photos";
import { ChapterBody } from "../../_ui/chapters";
import { AskUs, Contents, Crumbs, Figure, Glance, inkOf, Kicker, label, link, More, prose, SampleNote, SectionHead } from "../../_ui/kit";

export const dynamicParams = false;

export function generateStaticParams(): GuideParams[] {
  return guideParams();
}

export async function generateMetadata({ params }: { params: Promise<GuideParams> }): Promise<Metadata> {
  const r = resolveGuide((await params).slug);
  return r ? guideMetadata(r.d, r.tab) : {};
}

const nameSize = (name: string) =>
  name.length <= 6 ? "text-[clamp(4.5rem,24vw,13rem)]" : name.length <= 9 ? "text-[clamp(3.2rem,16vw,10rem)]" : "text-[clamp(2.6rem,11.5vw,8rem)]";

/** The top of a guide: where you are, the name set very large, one sentence, one photograph. */
function Opening({ d, meta }: { d: Destination; meta: string }) {
  return (
    <header className="pt-6 sm:pt-8">
      <Crumbs d={d} center />
      <h1 className={`mt-5 text-center font-s-display leading-[0.92] font-normal tracking-[-0.035em] text-balance sm:mt-6 ${nameSize(d.name)}`}>{d.name}</h1>
      <p className="mx-auto mt-5 max-w-[40rem] text-center font-s-text text-[1.25rem] leading-[1.4] text-pretty italic sm:mt-7 sm:text-[1.5rem]">{d.summary}</p>
      <p className={`${label} mt-5 text-center text-s-soft`}>{meta}</p>
      <Figure
        photo={guidePhoto(d.slug)}
        lead
        sizes="(min-width: 1216px) 76rem, 100vw"
        shape="aspect-[3/2] sm:aspect-[21/9]"
        className="-mx-5 mt-7 sm:mx-0 sm:mt-10 [&>figcaption]:px-5 sm:[&>figcaption]:px-0"
      />
    </header>
  );
}

/** Three reasons, numbered large. */
function WhyGo({ d }: { d: Destination }) {
  return (
    <section>
      <SectionHead kicker="Why go" title={`${inWords(d.whyGo.length).replace(/^./, (c) => c.toUpperCase())} reasons ${d.name} is worth the trip`} />
      <ol className="mt-5">
        {d.whyGo.map((w, i) => (
          <li key={w} className="grid grid-cols-[3rem_minmax(0,1fr)] items-baseline gap-x-3 border-t border-s-rule py-4">
            <span aria-hidden className="font-s-display text-[2.5rem] leading-none font-medium text-(--accent)">
              {i + 1}
            </span>
            <p className="font-s-text text-[1.2rem] leading-snug">{w}.</p>
          </li>
        ))}
      </ol>
    </section>
  );
}

function Suits({ d }: { d: Destination }) {
  const f = fit(d);
  return (
    <section className="mt-14">
      <SectionHead kicker="Who it suits" title={`Is ${d.name} your kind of trip?`} />
      <dl className={`${prose} mt-4 space-y-3`}>
        <div>
          <dt className="inline font-semibold">A good fit for: </dt>
          <dd className="inline">{f.good}.</dd>
        </div>
        {f.less && (
          <div>
            <dt className="inline font-semibold">Think it through first: </dt>
            <dd className="inline">
              {f.less}. {f.note}
            </dd>
          </div>
        )}
      </dl>
    </section>
  );
}

/** The year on one line: twelve highs, the best months in the guide's ink. */
function YearStrip({ d }: { d: Destination }) {
  return (
    <ol aria-label={`Average daytime highs in ${d.name}, by month`} className="mt-5 grid grid-cols-12 border-y border-s-rule py-2 text-center font-s-label">
      {monthRows(d).map((m) => (
        <li key={m.i} className={m.best ? "text-(--accent)" : ""}>
          <span className="block text-[10px] font-semibold tracking-[0.08em] uppercase" aria-hidden>
            {m.short[0]}
          </span>
          <span className="sr-only">
            {m.long}
            {m.best ? ", one of the best months" : ""}:
          </span>
          <span className={`block text-[11px] tabular-nums sm:text-[13px] ${m.best ? "font-semibold" : ""}`}>{m.hiF}°</span>
        </li>
      ))}
    </ol>
  );
}

/** What sits under a chapter's short answer on the overview: one picture, one figure or one list. */
function Taste({ d, tab }: { d: Destination; tab: TabKey }) {
  if (tab === "when-to-go") return <YearStrip d={d} />;
  if (tab === "things-to-do") {
    const top = placesFor(d.slug)
      .filter((p) => p.tier === "must-see" && placePhoto(p.id))
      .slice(0, 3);
    return (
      <ul className="mt-5 grid grid-cols-3 gap-3 sm:gap-4">
        {top.map((p) => (
          <li key={p.id}>
            <Pic photo={placePhoto(p.id)!} sizes="(min-width: 768px) 14rem, 33vw" max={500} className="aspect-[4/5] w-full" />
            <p className="mt-2 font-s-label text-[12px] leading-tight font-semibold">{p.name}</p>
          </li>
        ))}
      </ul>
    );
  }
  if (tab === "where-to-stay")
    return <p className={`${label} mt-4 leading-relaxed text-s-soft`}>{(d.neighborhoods ?? []).map((h) => h.name).join(" · ")}</p>;
  if (tab === "food") {
    const photo = d.food?.dishes.map((x) => dishPhoto(x.name)).find(Boolean);
    return photo ? <Figure photo={photo} sizes="(min-width: 768px) 44rem, 100vw" max={1280} shape="aspect-[3/2] sm:aspect-[2/1]" className="mt-5" /> : null;
  }
  if (tab === "costs") {
    const mid = midDay(d);
    return mid ? (
      <p className="mt-4 flex flex-wrap items-baseline gap-x-3">
        <span className="font-s-display text-[3.25rem] leading-none font-medium tabular-nums">{mid.local}</span>
        <span className="font-s-label text-[13px] text-s-soft">a mid-range day, per person{mid.usd ? ` (about ${mid.usd})` : ""}</span>
      </p>
    ) : null;
  }
  return null;
}

function ChapterTeaser({ d, c }: { d: Destination; c: Chapter }) {
  return (
    <section className="mt-12 border-t border-s-ink pt-5">
      <Kicker>
        No. {c.no} · {c.label}
      </Kicker>
      <h2 className="mt-2 font-s-display text-[clamp(1.75rem,6vw,2.5rem)] leading-[1.08] font-medium tracking-[-0.01em] text-balance">
        <Link href={cGuide(1, d, c.tab)} className="hover:text-(--accent)">
          {c.question}
        </Link>
      </h2>
      <p className={`${prose} mt-3`}>{c.answer}</p>
      <Taste d={d} tab={c.tab} />
      <p className="mt-5">
        <More href={cGuide(1, d, c.tab)}>Read: {c.label}</More>
      </p>
    </section>
  );
}

function Overview({ d }: { d: Destination }) {
  const list = chapters(d);
  const note = ourNote(d.slug);
  const quote = d.travelerReviews?.find((r) => r.wouldReturn);
  const book = bookAheadPlaces(d.slug);
  return (
    <div data-ink={inkOf(d)}>
      <BreadcrumbLd d={d} />
      <Opening d={d} meta={`Sample guide · Checked ${checkedOn(d.lastVerified)}`} />
      <div className="mt-10 lg:mt-14 lg:grid lg:grid-cols-[15rem_minmax(0,44rem)] lg:justify-center lg:gap-x-14 xl:gap-x-20">
        <div className="max-w-[44rem] lg:col-start-2 lg:row-start-1">
          {note && (
            <section aria-label="A note from us">
              <div className={`${prose} space-y-4 sm:text-[1.25rem] sm:leading-[1.6]`}>
                {note.map((p, i) => (
                  <p key={i} className={i === 0 ? "s-dropcap" : ""}>
                    {p}
                  </p>
                ))}
              </div>
              <SampleNote className="mt-4">A note from us at Somewhere Easy. Sample copy, drawn from the guide below.</SampleNote>
            </section>
          )}
        </div>

        <aside className="mt-10 lg:col-start-1 lg:row-span-2 lg:row-start-1 lg:mt-0">
          <div className="space-y-8 lg:sticky lg:top-6">
            <Contents d={d} chapters={list} current="" />
            <Glance facts={glance(d).slice(0, 5)} />
          </div>
        </aside>

        <div className="mt-12 max-w-[44rem] lg:col-start-2 lg:row-start-2 lg:mt-14">
          <WhyGo d={d} />
          {list.slice(1, 4).map((c) => (
            <ChapterTeaser key={c.tab} d={d} c={c} />
          ))}
          <AskUs d={d} className="mt-14" />
          {list.slice(4, 8).map((c) => (
            <ChapterTeaser key={c.tab} d={d} c={c} />
          ))}
          {quote && (
            <figure className="mt-12 border-t border-s-ink pt-9 pb-2 text-center">
              <blockquote className="font-s-display text-[clamp(1.6rem,6vw,2.4rem)] leading-[1.15] font-medium text-balance italic">“{quote.text}”</blockquote>
              <figcaption className={`${label} mt-4 text-s-soft`}>
                {quote.author} · {travelerLabel(quote.travelerType)} · {reviewMonth(quote.month)}
              </figcaption>
            </figure>
          )}
          {list.slice(8).map((c) => (
            <ChapterTeaser key={c.tab} d={d} c={c} />
          ))}
          {book.length > 0 && (
            <section className="mt-14">
              <SectionHead kicker="Before you go" title="What to book ahead" />
              <ul className="mt-5">
                {book.map((p) => (
                  <li key={p.id} className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-0.5 border-t border-s-rule py-3">
                    <span className="font-s-text text-[1.0625rem] font-semibold">{p.name}</span>
                    <span className="font-s-label text-[13px] text-s-soft">{p.bookAhead}</span>
                  </li>
                ))}
              </ul>
            </section>
          )}
          <Suits d={d} />
        </div>
      </div>
    </div>
  );
}

function ChapterPage({ d, tab }: { d: Destination; tab: TabKey }) {
  const list = chapters(d);
  const c = chapterFor(d, tab);
  const { prev, next } = neighbors(d, tab);
  return (
    <div data-ink={inkOf(d)}>
      <BreadcrumbLd d={d} />
      <header className="pt-6 sm:pt-8">
        <Crumbs d={d} here={c.label} />
        <div className="mt-6 max-w-[58rem] sm:mt-9">
          <Kicker>
            The {d.name} guide · Chapter {c.no} of {list.length}
          </Kicker>
          <h1 className="mt-3 font-s-display text-[clamp(2.3rem,9vw,4.75rem)] leading-[1.0] font-normal tracking-[-0.025em] text-balance">{c.question}</h1>
          <p className="mt-5 max-w-[46rem] font-s-text text-[1.2rem] leading-[1.45] text-pretty sm:text-[1.4rem]">{c.answer}</p>
          <p className={`${label} mt-5 text-s-soft`}>
            Sample guide · Checked {checkedOn(d.lastVerified)}
            <span className="lg:hidden">
              {" "}
              ·{" "}
              <a href="#chapters" className="inline-block py-1 underline underline-offset-2 hover:text-s-ink">
                All chapters
              </a>
            </span>
          </p>
        </div>
        <Figure
          photo={tabPhoto(d.slug, tab)}
          lead
          sizes="(min-width: 1216px) 76rem, 100vw"
          shape="aspect-[3/2] sm:aspect-[5/2]"
          className="-mx-5 mt-7 sm:mx-0 sm:mt-9 [&>figcaption]:px-5 sm:[&>figcaption]:px-0"
        />
      </header>

      <div className="mt-10 lg:mt-14 lg:grid lg:grid-cols-[15rem_minmax(0,44rem)] lg:justify-center lg:gap-x-14 xl:gap-x-20">
        <article className="max-w-[44rem] lg:col-start-2 lg:row-start-1">
          <ChapterBody d={d} tab={tab} />
          <AskUs d={d} tab={tab} className="mt-14" />
          <nav aria-label="More chapters" className="mt-12 grid gap-x-8 border-t-2 border-s-ink sm:grid-cols-2">
            {[
              { c: prev, word: "Previous chapter" },
              { c: next, word: "Next chapter" },
            ].map(({ c: x, word }) =>
              x ? (
                <Link key={word} href={cGuide(1, d, x.tab)} className="group block border-b border-s-rule py-4 sm:border-b-0">
                  <span className={`${label} text-s-soft`}>
                    {word} · {x.no}
                  </span>
                  <span className="mt-1.5 block font-s-display text-[1.5rem] leading-tight font-medium group-hover:text-(--accent)">{x.question}</span>
                </Link>
              ) : (
                <span key={word} className="hidden sm:block" />
              ),
            )}
          </nav>
        </article>
        <aside id="chapters" className="mt-12 scroll-mt-6 lg:col-start-1 lg:row-start-1 lg:mt-0">
          <div className="space-y-8 lg:sticky lg:top-6">
            <Contents d={d} chapters={list} current={tab} />
            <Glance facts={glance(d).slice(0, 3)} />
          </div>
        </aside>
      </div>
    </div>
  );
}

function PlaceEntry({ d, first }: { d: Destination; first: boolean }) {
  const full = isFullGuide(d);
  const list = chapters(d).slice(1, 6);
  return (
    <li className={`grid gap-x-8 gap-y-5 border-t border-s-ink py-8 ${first ? "" : "sm:grid-cols-[minmax(0,5fr)_minmax(0,6fr)]"}`}>
      <Figure
        photo={guidePhoto(d.slug)}
        sizes={first ? "(min-width: 1024px) 46rem, 100vw" : "(min-width: 640px) 20rem, 100vw"}
        max={first ? 1280 : 960}
        shape={first ? "aspect-[3/2] sm:aspect-[16/9]" : "aspect-[3/2] sm:aspect-[4/5]"}
      />
      <div className={first ? "max-w-[40rem]" : ""}>
        <Kicker plain={!full}>{full ? "Full guide" : "In brief"}</Kicker>
        <h3 className={`mt-2 font-s-display leading-none font-normal tracking-[-0.02em] ${first ? "text-[clamp(3rem,13vw,5.5rem)]" : "text-[clamp(2.4rem,10vw,3.5rem)]"}`}>
          <Link href={cGuide(1, d)} className="hover:text-(--accent)">
            {d.name}
          </Link>
        </h3>
        <p className={`${prose} mt-3`}>{d.summary}</p>
        {full && (
          <ul className={`${label} mt-4 flex flex-wrap gap-x-5 gap-y-1 text-s-soft`}>
            {list.map((c) => (
              <li key={c.tab}>
                <Link href={cGuide(1, d, c.tab)} className="inline-block py-1.5 hover:text-(--accent) hover:underline">
                  {c.label}
                </Link>
              </li>
            ))}
          </ul>
        )}
        <p className="mt-4">
          <More href={cGuide(1, d)}>{full ? `Read the ${d.name} guide` : `${d.name} in brief`}</More>
        </p>
      </div>
    </li>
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

function Hub({ d }: { d: Destination }) {
  const places = hubChildren(d);
  const a = d.advisory;
  return (
    <div data-ink={inkOf(d)}>
      <BreadcrumbLd d={d} />
      <Opening d={d} meta={`${inWords(places.length)} ${places.length === 1 ? "guide" : "guides"} · Sample content`} />
      <div className="mt-10 lg:mt-14 lg:grid lg:grid-cols-[15rem_minmax(0,44rem)] lg:justify-center lg:gap-x-14 xl:gap-x-20">
        <div className="max-w-[46rem] lg:col-start-2 lg:row-start-1">
          <WhyGo d={d} />
          <section className="mt-14">
            <SectionHead kicker={`Where to go in ${d.name}`} title={d.level === "world-region" ? "Pick a country" : "Start with one of these"} />
            <ul className="mt-6">
              {places.map((x, i) => (
                <PlaceEntry key={x.slug} d={x} first={i === 0} />
              ))}
            </ul>
          </section>
          <AskUs d={d} className="mt-6" />
        </div>
        <aside className="mt-12 lg:col-start-1 lg:row-start-1 lg:mt-0">
          <div className="space-y-8 lg:sticky lg:top-6">
            <Glance facts={hubFacts(d)} />
            {a && (
              <section aria-label="Travel advisory">
                <p className={`${label} border-t-2 border-s-ink pt-2`}>Travel advisory</p>
                <p className="mt-2 font-s-text text-[0.95rem] leading-snug">
                  US State Department Level {a.level} of 4. {a.summary}
                </p>
                <p className="mt-2 font-s-label text-[12px] leading-snug text-s-soft">
                  Checked {checkedOn(a.asOf)}.{" "}
                  <a href={a.url} rel="noreferrer" className={link}>
                    Official advisory
                  </a>
                </p>
              </section>
            )}
          </div>
        </aside>
      </div>
    </div>
  );
}

/** A place we have only a short record for. It says so, and points to the full guides nearby. */
function InBrief({ d }: { d: Destination }) {
  const near = siblings(d);
  return (
    <div data-ink={inkOf(d)}>
      <BreadcrumbLd d={d} />
      <Opening d={d} meta="In brief · Sample content" />
      <div className="mx-auto mt-10 max-w-[44rem] lg:mt-14">
        <WhyGo d={d} />
        <Suits d={d} />
        <p className={`${prose} mt-10 border-t border-s-rule pt-6`}>
          We&apos;re still writing the full {d.name} guide. Until it&apos;s ready, this is the short version, and we&apos;re happy to talk it through.
        </p>
        <AskUs d={d} className="mt-8" />
        {near.length > 0 && (
          <section className="mt-14">
            <SectionHead kicker="Nearby" title="More guides close by" />
            <ul className="mt-5">
              {near.map((x) => (
                <li key={x.slug} className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1 border-t border-s-rule py-4">
                  <Link href={cGuide(1, x)} className="font-s-display text-[1.75rem] leading-none font-medium hover:text-(--accent)">
                    {x.name}
                  </Link>
                  <span className={`${label} text-s-soft`}>{isFullGuide(x) ? "Full guide" : "In brief"}</span>
                </li>
              ))}
            </ul>
          </section>
        )}
      </div>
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
