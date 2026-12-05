import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import type { Destination, TabKey } from "@/lib/types";
import { ancestry, isFullGuide } from "../../../_shared/content";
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
import { MAPS } from "../../../_shared/maps";
import { cGuide } from "../../../_shared/paths";
import { CreditList, Pic } from "../../../_shared/Pic";
import { dishPhoto, guidePhoto, tabPhoto } from "../../../_shared/photos";
import { ChapterBody } from "../../_ui/chapters";
import { AskUs, Cover, Crumbs, Glance, hand, Head, Icon, labelSide, link, nameSize, Note, Print, prose, SampleNote, sheet, Stamp, Tabs, type, wordmark } from "../../_ui/kit";
import { SketchMapFig } from "../../_ui/Map";
import { CITY_MAP, guidePins, numberedPlaces, placePins } from "../../_ui/places";

export const dynamicParams = false;

export function generateStaticParams(): GuideParams[] {
  return guideParams();
}

export async function generateMetadata({ params }: { params: Promise<GuideParams> }): Promise<Metadata> {
  const r = resolveGuide((await params).slug);
  return r ? guideMetadata(r.d, r.tab) : {};
}

/** The name of the place, as big as its column allows. */
function BigName({ d, kicker }: { d: Destination; kicker: string }) {
  return (
    <div className="@container">
      <p className={`${type} text-f-soft`}>{kicker}</p>
      <h1 className={`${wordmark} mt-2`} style={{ fontSize: nameSize(d.name) }}>
        {d.name}
      </h1>
    </div>
  );
}

function WhyGo({ d }: { d: Destination }) {
  return (
    <section>
      <Head kicker="Why go" title={`${inWords(d.whyGo.length).replace(/^./, (c) => c.toUpperCase())} reasons ${d.name} is worth the trip`} />
      <ol className="mt-4">
        {d.whyGo.map((w, i) => (
          <li key={w} className="grid grid-cols-[2.5rem_minmax(0,1fr)] items-baseline gap-x-2 border-t border-dashed border-f-ink/40 py-3.5">
            <span aria-hidden className={`${hand} text-[2rem] leading-none font-bold text-f-stamp`}>
              {i + 1}.
            </span>
            <p className="text-[1.2rem] leading-snug">{w}.</p>
          </li>
        ))}
      </ol>
    </section>
  );
}

function Suits({ d }: { d: Destination }) {
  const f = fit(d);
  return (
    <section className={`${sheet} px-5 py-6 sm:px-8`}>
      <Head kicker="Who it suits" title={`Is ${d.name} your kind of trip?`} />
      <dl className={`${prose} mt-4 space-y-3`}>
        <div>
          <dt className="inline font-bold">A good fit for: </dt>
          <dd className="inline">{f.good}.</dd>
        </div>
        {f.less && (
          <div>
            <dt className="inline font-bold">Think it through first: </dt>
            <dd className="inline">
              {f.less}. {f.note}
            </dd>
          </div>
        )}
      </dl>
    </section>
  );
}

/** The small drawing beside a chapter's short answer on the overview. */
function Taste({ d, tab }: { d: Destination; tab: TabKey }) {
  if (tab === "when-to-go") {
    const rows = monthRows(d);
    const top = Math.max(...rows.map((m) => m.hiF));
    return (
      <div>
        <ol aria-hidden className="grid h-16 grid-cols-12 items-end gap-x-1 border-b-[1.5px] border-f-ink">
          {rows.map((m) => (
            <li key={m.i} className={`border-[1.5px] border-b-0 border-f-ink ${m.best ? "bg-f-sun" : "bg-f-shoal"}`} style={{ height: `${(m.hiF / top) * 100}%` }} />
          ))}
        </ol>
        <ol aria-hidden className="mt-1 grid grid-cols-12 gap-x-1 text-center font-f-type text-[10px] leading-none">
          {rows.map((m) => (
            <li key={m.i}>{m.short[0]}</li>
          ))}
        </ol>
      </div>
    );
  }
  if (tab === "things-to-do") {
    return (
      <ol className="space-y-1.5 text-[0.9375rem] leading-snug">
        {numberedPlaces(d.slug)
          .filter((x) => x.must)
          .slice(0, 4)
          .map(({ p, n }) => (
            <li key={p.id} className="flex items-center gap-2">
              <span aria-hidden className="grid size-6 shrink-0 place-items-center rounded-full bg-f-stamp text-[12px] leading-none font-bold text-f-land">
                {n}
              </span>
              {p.name}
            </li>
          ))}
      </ol>
    );
  }
  if (tab === "where-to-stay") return <p className={`${type} leading-relaxed`}>{(d.neighborhoods ?? []).map((h) => h.name).join(" · ")}</p>;
  if (tab === "food") {
    const photos = (d.food?.dishes ?? []).flatMap((x) => dishPhoto(x.name) ?? []).slice(0, 3);
    return photos.length ? (
      <div>
        <ul className="flex gap-2">
          {photos.map((p, i) => (
            <li key={p.key} className={`w-1/3 max-w-24 border border-f-ink/25 bg-f-land p-1 ${i % 2 ? "rotate-1" : "-rotate-1"}`}>
              <Pic photo={p} sizes="6rem" max={330} className="aspect-square w-full" />
            </li>
          ))}
        </ul>
        <CreditList photos={photos} className="mt-2 font-f-type text-[11px] leading-snug text-f-soft" />
      </div>
    ) : null;
  }
  if (tab === "getting-around") {
    const t = d.gettingThere?.transfers[0];
    return t ? (
      <div aria-hidden className="flex items-center">
        <span className="size-3.5 shrink-0 rounded-full border-[1.5px] border-f-ink bg-f-land" />
        <span className="h-0 flex-1 border-t-[1.5px] border-dashed border-f-ink" />
        <span className="mx-2 font-f-type text-[12.5px] font-bold whitespace-nowrap">{t.minutes} min</span>
        <span className="h-0 flex-1 border-t-[1.5px] border-dashed border-f-ink" />
        <span className="size-3.5 shrink-0 rounded-full bg-f-ink" />
      </div>
    ) : null;
  }
  if (tab === "costs") {
    const mid = midDay(d);
    return mid ? (
      <p>
        <span className="block text-[2.75rem] leading-none font-extrabold tabular-nums [font-stretch:80%]">{mid.local}</span>
        <span className="mt-1 block font-f-type text-[12px] text-f-soft">a mid-range day, per person{mid.usd ? ` (about ${mid.usd})` : ""}</span>
      </p>
    ) : null;
  }
  return null;
}

/** The guide's contents, with the short answer to each chapter's question written in. */
function ChapterRows({ d, list }: { d: Destination; list: Chapter[] }) {
  return (
    <ol>
      {list.map((c) => (
        <li key={c.tab} className="grid gap-x-8 gap-y-4 border-t border-dashed border-f-pencil py-6 first:border-t-0 first:pt-0 last:pb-0 md:grid-cols-[minmax(0,1fr)_13rem]">
          <div>
            <p className={`${type} flex items-center gap-2 text-f-soft`}>
              <Icon name={c.tab} className="size-[1.125rem] text-f-ink" />
              No. {c.no} · {c.label}
            </p>
            <h3 className="mt-2 text-[clamp(1.35rem,5vw,1.6rem)] leading-[1.1] font-bold tracking-[-0.01em] text-balance [font-stretch:88%]">
              <Link href={cGuide(2, d, c.tab)} className="hover:bg-f-sun">
                {c.question}
              </Link>
            </h3>
            <p className="mt-2 text-[1.0625rem] leading-relaxed">{c.answer}</p>
            <p className="mt-3 text-[0.9375rem] font-semibold">
              <Link href={cGuide(2, d, c.tab)} className={link}>
                Read: {c.label} <span aria-hidden>→</span>
              </Link>
            </p>
          </div>
          <div className="md:pt-7">
            <Taste d={d} tab={c.tab} />
          </div>
        </li>
      ))}
    </ol>
  );
}

function Overview({ d }: { d: Destination }) {
  const list = chapters(d);
  const note = ourNote(d.slug);
  const quote = d.travelerReviews?.find((r) => r.wouldReturn);
  const book = bookAheadPlaces(d.slug);
  const musts = numberedPlaces(d.slug).filter((x) => x.must);
  const hasMap = Boolean(MAPS[d.slug]);
  return (
    <div>
      <BreadcrumbLd d={d} />
      <div className="pt-4">
        <Crumbs d={d} />
      </div>
      <header className="mt-4 grid gap-x-12 gap-y-9 lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)] lg:items-start">
        <div>
          <BigName d={d} kicker={`The ${d.name} field guide`} />
          <p className="mt-4 text-[1.3rem] leading-[1.35] text-pretty sm:text-[1.45rem]">{d.summary}</p>
          <p className="mt-4">
            <Stamp>Sample guide · Checked {checkedOn(d.lastVerified)}</Stamp>
          </p>
          <Print photo={guidePhoto(d.slug)} lead sizes="(min-width: 1024px) 30rem, 100vw" max={1280} className="mt-8" />
        </div>
        {hasMap && (
          <section aria-label={`Map of ${d.name}`}>
            <SketchMapFig
              id={d.slug}
              pins={placePins(musts)}
              {...CITY_MAP[d.slug]}
              alt={`Sketch map of ${d.name} with ${musts.length} numbered pins for the sights not to miss. The list that follows names each one.`}
              caption={`The ${inWords(musts.length)} sights not to miss.`}
            />
            <ol className="mt-4 grid gap-x-6 gap-y-2 text-[0.975rem] leading-snug min-[440px]:grid-cols-2">
              {musts.map(({ p, n }) => (
                <li key={p.id} className="flex items-center gap-2">
                  <span aria-hidden className="grid size-6 shrink-0 place-items-center rounded-full bg-f-stamp text-[12px] leading-none font-bold text-f-land">
                    {n}
                  </span>
                  <Link href={`${cGuide(2, d, "things-to-do")}#${p.id}`} className={`${link} py-0.5`}>
                    {p.name}
                  </Link>
                </li>
              ))}
            </ol>
          </section>
        )}
      </header>

      <div className="mt-10">
        <Tabs d={d} chapters={list} current="" id="chapters" />
      </div>

      <div className="mt-9 lg:grid lg:grid-cols-[minmax(0,1fr)_18rem] lg:gap-x-10">
        <div className="lg:col-start-1 lg:row-start-1">
          {note && (
            <section aria-label="A note from us" className="relative max-w-[46rem]">
              <span aria-hidden className="absolute -top-2.5 right-10 z-10 h-5 w-20 rotate-2 bg-f-tape/90" />
              <div className={`${sheet} px-5 pt-5 pb-4 sm:px-8`}>
                <div className="f-ruled space-y-[2rem] text-[1.125rem]">
                  {note.map((p, i) => (
                    <p key={i}>{p}</p>
                  ))}
                </div>
                <p className={`${hand} mt-4 text-[1.125rem] text-f-stamp`}>From us at Somewhere Easy</p>
                <SampleNote className="mt-1">Sample copy, drawn from the guide below.</SampleNote>
              </div>
            </section>
          )}
          <div className="mt-10 max-w-[46rem]">
            <WhyGo d={d} />
          </div>
        </div>

        <aside className="mt-10 lg:col-start-2 lg:row-span-2 lg:row-start-1 lg:mt-0">
          <div className="space-y-6 lg:sticky lg:top-4">
          <Glance facts={glance(d).slice(0, 5)} />
          {book.length > 0 && (
            <section className={sheet}>
              <h2 className={`${type} border-b-[1.5px] border-f-ink px-4 py-2 font-bold`}>Book before you fly</h2>
              <ul className="px-4 py-1">
                {book.map((p) => (
                  <li key={p.id} className="border-b border-dashed border-f-pencil py-2.5 last:border-b-0">
                    <p className="text-[0.975rem] leading-snug font-semibold">{p.name}</p>
                    <p className={`${hand} mt-0.5 text-[0.9375rem] text-f-stamp`}>{p.bookAhead}</p>
                  </li>
                ))}
              </ul>
            </section>
          )}
          </div>
        </aside>

        <div className="mt-12 lg:col-start-1 lg:row-start-2">
          <section className={`${sheet} px-5 py-6 sm:px-8 sm:py-8`}>
            <Head kicker="In this guide" title={`${d.name}, chapter by chapter`} />
            <div className="mt-6">
              <ChapterRows d={d} list={list.slice(1)} />
            </div>
          </section>
          <AskUs d={d} className="mt-10 max-w-[44rem]" />
          {quote && (
            <figure className="mt-12 max-w-[40rem]">
              <blockquote className={`${hand} text-[clamp(1.5rem,5.5vw,2rem)] leading-[1.25] font-semibold text-balance`}>
                <span className="f-mark">“{quote.text}”</span>
              </blockquote>
              <figcaption className={`${type} mt-3 text-f-soft`}>
                {quote.author} · {travelerLabel(quote.travelerType)} · {reviewMonth(quote.month)} · Sample review
              </figcaption>
            </figure>
          )}
          <div className="mt-12">
            <Suits d={d} />
          </div>
        </div>
      </div>
    </div>
  );
}

function ChapterPage({ d, tab }: { d: Destination; tab: TabKey }) {
  const list = chapters(d);
  const c = chapterFor(d, tab);
  const { prev, next } = neighbors(d, tab);
  const stop = c.answer.indexOf(". ");
  // A one-word opening sentence ("Walk.") is too short to carry the highlighter, so it takes the next sentence too.
  const cut = stop > 0 && stop < 24 ? c.answer.indexOf(". ", stop + 1) : stop;
  const first = cut > 0 ? c.answer.slice(0, cut + 1) : c.answer;
  const rest = cut > 0 ? c.answer.slice(cut + 1) : "";
  return (
    <div>
      <BreadcrumbLd d={d} />
      <div className="pt-4">
        <Crumbs d={d} here={c.label} />
      </div>
      <header className="mt-5 grid gap-x-12 gap-y-8 lg:grid-cols-[minmax(0,1fr)_21rem] lg:items-start">
        <div>
          <p className={`${type} flex items-center gap-2 text-f-soft`}>
            <Icon name={tab} className="size-[1.125rem] text-f-ink" />
            The {d.name} field guide · Chapter {c.no} of {list.length}
          </p>
          <h1 className="mt-3 text-[clamp(2.2rem,9vw,4.25rem)] leading-[0.98] font-extrabold tracking-[-0.025em] text-balance [font-stretch:82%]">{c.question}</h1>
          <p className="mt-5 max-w-[42rem] text-[1.2rem] leading-[1.5] text-pretty sm:text-[1.35rem]">
            <span className="f-mark">{first}</span>
            {rest}
          </p>
          <p className="mt-5 flex flex-wrap items-center gap-x-4 gap-y-2">
            <Stamp>Sample guide · Checked {checkedOn(d.lastVerified)}</Stamp>
            <a href="#chapters" className={`${link} text-[0.9375rem] font-semibold`}>
              All chapters
            </a>
          </p>
        </div>
        <Print photo={tabPhoto(d.slug, tab)} lead sizes="(min-width: 1024px) 21rem, 100vw" tilt={list.indexOf(c)} className="mx-auto w-full max-w-[26rem] lg:mt-2" />
      </header>

      <Tabs d={d} chapters={list} current={tab} className="mt-9 hidden lg:block" />

      <article className="mt-9">
        <ChapterBody d={d} tab={tab} />
      </article>

      <AskUs d={d} tab={tab} className="mt-12 max-w-[44rem]" />

      <div className="mt-12">
        <p className={`${type} mb-2.5 text-f-soft`}>More in the {d.name} guide</p>
        <Tabs d={d} chapters={list} current={tab} id="chapters" label={`More in the ${d.name} guide`} />
      </div>
      <nav aria-label="Previous and next chapter" className="mt-6 grid gap-4 sm:grid-cols-2">
        {[
          { c: prev, word: "Previous chapter" },
          { c: next, word: "Next chapter" },
        ].map(({ c: x, word }) =>
          x ? (
            <Link key={word} href={cGuide(2, d, x.tab)} className={`${sheet} group block px-5 py-4 hover:bg-f-sun`}>
              <span className={`${type} text-f-soft group-hover:text-f-ink`}>
                {word} · {x.no}
              </span>
              <span className="mt-1.5 block text-[1.35rem] leading-tight font-bold [font-stretch:88%]">{x.question}</span>
            </Link>
          ) : (
            <span key={word} className="hidden sm:block" />
          ),
        )}
      </nav>
    </div>
  );
}

function PlaceRow({ d, n }: { d: Destination; n: number }) {
  const full = isFullGuide(d);
  const hub = d.level === "country";
  const list = chapters(d).slice(1, 6);
  return (
    <li className="grid grid-cols-[6.5rem_minmax(0,1fr)] gap-x-5 gap-y-4 border-t border-dashed border-f-pencil py-6 first:border-t-0 first:pt-0 last:pb-0 sm:grid-cols-[9rem_minmax(0,1fr)] sm:gap-x-7">
      <Link href={cGuide(2, d)} aria-hidden tabIndex={-1} className="block self-start">
        <Cover d={d} />
      </Link>
      <div>
        <p className={`${type} flex items-center gap-2 text-f-soft`}>
          <span aria-hidden className={`grid size-6 shrink-0 place-items-center rounded-full text-[12px] leading-none font-bold text-f-land ${full ? "bg-f-stamp" : "bg-f-ink"}`}>
            {n}
          </span>
          {hub ? "Country guide" : full ? "Full guide" : "In brief"}
        </p>
        <h3 className="mt-2 text-[clamp(1.6rem,6.5vw,2.25rem)] leading-none font-extrabold tracking-[-0.01em] uppercase [font-stretch:75%]">
          <Link href={cGuide(2, d)} className="hover:bg-f-sun">
            {d.name}
          </Link>
        </h3>
        <p className="mt-2 text-[1.0625rem] leading-relaxed">{d.summary}</p>
        {full && (
          <ul className="mt-2.5 flex flex-wrap gap-x-4 text-[0.9375rem]">
            {list.map((c) => (
              <li key={c.tab}>
                <Link href={cGuide(2, d, c.tab)} className={`${link} inline-block py-1.5`}>
                  {c.label}
                </Link>
              </li>
            ))}
          </ul>
        )}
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
  const region = d.level === "world-region";
  return (
    <div>
      <BreadcrumbLd d={d} />
      <div className="pt-4">
        <Crumbs d={d} />
      </div>
      <header className="mt-4 grid gap-x-12 gap-y-9 lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)] lg:items-start">
        <div>
          <BigName d={d} kicker={region ? "Field guides by region" : "Country field guide"} />
          <p className="mt-4 text-[1.3rem] leading-[1.35] text-pretty sm:text-[1.45rem]">{d.summary}</p>
          <p className="mt-4">
            <Stamp>
              {inWords(places.length)} {places.length === 1 ? "guide" : "guides"} · Sample content
            </Stamp>
          </p>
          <div className="mt-9">
            <WhyGo d={d} />
          </div>
        </div>
        {MAPS[d.slug] && (
          <SketchMapFig
            id={d.slug}
            pins={guidePins(places, "numbered")}
            alt={`Sketch map of ${d.name} with ${places.length} numbered pins: ${places.map((x) => x.name).join(", ")}.`}
            caption="Red pins have a full guide."
            className="mx-auto w-full max-w-[34rem]"
          />
        )}
      </header>

      <div className="mt-12 lg:grid lg:grid-cols-[minmax(0,1fr)_18rem] lg:gap-x-10">
        <section className={`${sheet} px-5 py-6 sm:px-8 sm:py-8`}>
          <Head kicker={`Where to go in ${d.name}`} title={region ? "Pick a country" : "Start with one of these"} />
          <ol className="mt-6">
            {places.map((x, i) => (
              <PlaceRow key={x.slug} d={x} n={i + 1} />
            ))}
          </ol>
        </section>
        <aside className="mt-8 space-y-6 lg:mt-0">
          <Glance facts={hubFacts(d)} />
          {a && (
            <section className={sheet}>
              <h2 className={`${type} border-b-[1.5px] border-f-ink px-4 py-2 font-bold`}>Travel advisory</h2>
              <div className="px-4 py-3">
                <p className="text-[0.975rem] leading-snug">
                  US State Department Level {a.level} of 4. {a.summary}
                </p>
                <p className="mt-2 font-f-type text-[12px] leading-snug text-f-soft">
                  Checked {checkedOn(a.asOf)}.{" "}
                  <a href={a.url} rel="noreferrer" className={link}>
                    Official advisory
                  </a>
                </p>
              </div>
            </section>
          )}
        </aside>
      </div>
      <div className="mt-12 grid items-start gap-x-12 gap-y-10 lg:grid-cols-[minmax(0,26rem)_minmax(0,1fr)]">
        <Print photo={guidePhoto(d.slug)} sizes="(min-width: 1024px) 26rem, 100vw" tilt={1} />
        <AskUs d={d} className="lg:mt-6" />
      </div>
    </div>
  );
}

/** A place we have only a short record for. It says so, and points to the full guides nearby. */
function InBrief({ d }: { d: Destination }) {
  const near = siblings(d);
  const country = ancestry(d).find((x) => x.level === "country");
  return (
    <div>
      <BreadcrumbLd d={d} />
      <div className="pt-4">
        <Crumbs d={d} />
      </div>
      <header className="mt-4 grid gap-x-12 gap-y-9 lg:grid-cols-[minmax(0,6fr)_minmax(0,5fr)] lg:items-start">
        <div>
          <BigName d={d} kicker="Field guide · In brief" />
          <p className="mt-4 text-[1.3rem] leading-[1.35] text-pretty sm:text-[1.45rem]">{d.summary}</p>
          <p className="mt-4">
            <Stamp>In brief · Sample content</Stamp>
          </p>
          <Note className="mt-5 max-w-[34rem] text-[1.125rem]">
            We&apos;re still writing the full {d.name} guide. Until it&apos;s ready, this is the short version, and we&apos;re happy to talk it through.
          </Note>
          <div className="mt-9">
            <WhyGo d={d} />
          </div>
        </div>
        <div className="space-y-9">
          <Print photo={guidePhoto(d.slug)} lead sizes="(min-width: 1024px) 28rem, 100vw" max={1280} />
          {country && MAPS[country.slug] && (
            <SketchMapFig
              id={country.slug}
              pins={[{ lat: d.coordinates.lat, lng: d.coordinates.lng, label: d.name, side: labelSide(d.slug), tone: "stamp" }]}
              alt={`Sketch map of ${country.name} with ${d.name} marked.`}
              caption={`Where ${d.name} is in ${country.name}.`}
              className="mx-auto w-full max-w-[22rem]"
            />
          )}
        </div>
      </header>
      <div className="mt-12 grid items-start gap-x-10 gap-y-8 lg:grid-cols-2">
        <Suits d={d} />
        <AskUs d={d} />
      </div>
      {near.length > 0 && (
        <section className="mt-14">
          <Head kicker="Nearby" title="More guides close by" />
          <ul className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4">
            {near.map((x) => (
              <li key={x.slug}>
                <Link href={cGuide(2, x)} className="group block">
                  <Cover d={x} />
                  <span className={`${link} mt-2 inline-block text-[0.9375rem] font-semibold group-hover:bg-f-sun`}>
                    {x.name}: {isFullGuide(x) ? "full guide" : "in brief"}
                  </span>
                </Link>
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
