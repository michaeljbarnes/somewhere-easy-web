import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import type { ReactNode } from "react";
import type { Destination, TabKey } from "@/lib/types";
import { TABS } from "@/lib/types";
import { ancestry, destinations, getDestination, guidePath, isFullGuide } from "@/lib/content";
import { pairLink } from "@/lib/compare";
import { bookAheadPlaces, chapterFor, chapters, checkedOn, currencyName, fit, glance, neighbors, opening, ourNote, type Fact } from "@/lib/editorial";
import { guidePhoto, tabPhoto } from "@/lib/photos";
import { guidePins } from "@/lib/pins";
import { fullGuides, hubChildren, shown, siblings } from "@/lib/shown";
import { AskUs } from "@/components/AskUs";
import { ChapterBody, chapterHasMap } from "@/components/chapters";
import { Breadcrumbs, TabNav } from "@/components/Chrome";
import { BigName, Bullets, button, buttonQuiet, Facts, label, Lead, Note, Part, Print, prose, RowLink, Rows, SampleNote, Sheet, tapLink, title } from "@/components/kit";
import { hasMap, SketchMap } from "@/components/SketchMap";

type Params = { slug: string[] };

const TAB_KEYS = TABS.map((t) => t.key).filter(Boolean) as string[];

function resolve(segments: string[]): { d: Destination; tab: TabKey } | null {
  let tab: TabKey = "";
  let path = segments;
  if (TAB_KEYS.includes(segments[segments.length - 1])) {
    tab = segments[segments.length - 1] as TabKey;
    path = segments.slice(0, -1);
  }
  const d = getDestination(path[path.length - 1] ?? "");
  if (!d) return null;
  // The URL must match the destination's real path.
  if (ancestry(d).map((x) => x.slug).join("/") !== path.join("/")) return null;
  if (tab && !isFullGuide(d)) return null;
  return { d, tab };
}

export function generateStaticParams(): Params[] {
  const out: Params[] = [];
  for (const d of destinations) {
    const base = ancestry(d).map((x) => x.slug);
    out.push({ slug: base });
    if (isFullGuide(d)) for (const k of TAB_KEYS) out.push({ slug: [...base, k] });
  }
  return out;
}

export async function generateMetadata({ params }: { params: Promise<Params> }): Promise<Metadata> {
  const r = resolve((await params).slug);
  if (!r) return {};
  const { d, tab } = r;
  const tabLabel = TABS.find((t) => t.key === tab)?.label;
  const title = tab ? `${d.name}: ${tabLabel}` : `${d.name} travel guide`;
  return {
    title,
    description: d.summary,
    alternates: { canonical: guidePath(d, tab) },
    openGraph: { title, description: d.summary },
  };
}

const summary = "mt-4 max-w-[38rem] text-[1.25rem] leading-[1.45] text-pretty sm:text-[1.375rem]";

/** The top of a page: the words on the left, and at most one picture or map beside them. */
function Hero({ children, aside }: { children: ReactNode; aside?: ReactNode }) {
  return (
    <header className={`grid gap-x-12 gap-y-9 pt-6 pb-10 sm:pt-9 sm:pb-14 ${aside ? "lg:grid-cols-[minmax(0,1fr)_minmax(0,26rem)] lg:items-start" : ""}`}>
      <div>{children}</div>
      {aside}
    </header>
  );
}

function Suits({ d }: { d: Destination }) {
  const f = fit(d);
  return (
    <Part id="suits" title="Who it suits">
      <div className={`${prose} max-w-[42rem] space-y-3`}>
        <p>
          <strong>A good fit for:</strong> {f.good}.
        </p>
        {f.less && (
          <p>
            <strong>Think it through first:</strong> {f.less}. {f.note}
          </p>
        )}
      </div>
    </Part>
  );
}

function Checked({ d }: { d: Destination }) {
  return <SampleNote className="mt-8">Sample guide. Last checked {checkedOn(d.lastVerified)}.</SampleNote>;
}

function Overview({ d }: { d: Destination }) {
  const list = chapters(d).slice(1);
  const note = ourNote(d.slug);
  const book = bookAheadPlaces(d.slug);
  const others = fullGuides().filter((x) => x.slug !== d.slug);
  const photo = guidePhoto(d.slug);
  return (
    <>
      <Breadcrumbs d={d} />
      <TabNav d={d} active="" />
      <Hero aside={photo && <Print photo={photo} lead sizes="(min-width: 1024px) 26rem, 100vw" max={1280} />}>
        <BigName name={d.name} />
        <p className={summary}>{d.summary}</p>
      </Hero>
      <Sheet>
        {note && (
          <Part id="short" title="The short version">
            <div className={`${prose} max-w-[42rem] space-y-4`}>
              {note.map((p, i) => (
                <p key={i}>{p}</p>
              ))}
            </div>
            <Note className="mt-4">From us at Somewhere Easy</Note>
          </Part>
        )}
        <Part id="glance" title="At a glance">
          <Facts facts={glance(d)} className="max-w-[42rem]" />
        </Part>
        <Part id="why" title="Why go">
          <Bullets items={d.whyGo} />
        </Part>
        <Part id="guide" title="In this guide">
          <Rows className="max-w-[46rem]">
            {list.map((c) => (
              <RowLink key={c.tab} href={guidePath(d, c.tab)} title={c.label} text={opening(c.answer)[0]} />
            ))}
          </Rows>
        </Part>
        {book.length > 0 && (
          <Part id="book" title="Book before you fly" intro="These sell out or need a timed ticket. Everything else can wait until you're there.">
            <ul className={`${prose} max-w-[42rem] space-y-3`}>
              {book.map((p) => (
                <li key={p.id}>
                  <strong>{p.name}.</strong> {p.bookAhead}
                </li>
              ))}
            </ul>
          </Part>
        )}
        <Suits d={d} />
        {others.length > 0 && (
          <Part id="compare" title="Still deciding?">
            <Rows className="max-w-[46rem]">
              {others.map((o) => (
                <RowLink key={o.slug} {...pairLink(d.slug, o.slug)} text="The two side by side, on the questions people ask us most." />
              ))}
            </Rows>
          </Part>
        )}
      </Sheet>
      <AskUs d={d} />
      <Checked d={d} />
    </>
  );
}

function Chapter({ d, tab }: { d: Destination; tab: TabKey }) {
  const c = chapterFor(d, tab);
  const { prev, next } = neighbors(d, tab);
  const photo = chapterHasMap(d, tab) ? undefined : tabPhoto(d.slug, tab);
  return (
    <>
      <Breadcrumbs d={d} tabLabel={c.label} />
      <TabNav d={d} active={tab} />
      <Hero aside={photo && <Print photo={photo} lead sizes="(min-width: 1024px) 26rem, 100vw" />}>
        <p className={`${label} text-soft`}>
          {d.name} · {c.label}
        </p>
        <h1 className={`${title} mt-3`}>{c.question}</h1>
        <Lead text={c.answer} className="mt-5 max-w-[40rem]" />
      </Hero>
      <Sheet>
        <ChapterBody d={d} tab={tab} />
      </Sheet>
      <nav aria-label="Previous and next section" className="mt-8 grid gap-3 sm:grid-cols-2">
        {prev ? (
          <Link href={guidePath(d, prev.tab)} className={buttonQuiet}>
            <span aria-hidden>←</span> {prev.label}
          </Link>
        ) : (
          <span className="max-sm:hidden" />
        )}
        {next && (
          <Link href={guidePath(d, next.tab)} className={button}>
            Next: {next.label} <span aria-hidden>→</span>
          </Link>
        )}
      </nav>
      <AskUs d={d} tab={tab} />
      <Checked d={d} />
    </>
  );
}

function hubFacts(d: Destination): Fact[] {
  const f = fit(d);
  return [
    ...(d.currency ? [{ label: "Money", value: currencyName(d) }] : []),
    { label: "A good fit for", value: f.good },
    ...(f.less ? [{ label: "Think it through first", value: f.less }] : []),
  ];
}

function Hub({ d }: { d: Destination }) {
  const places = hubChildren(d);
  const region = d.level === "world-region";
  const a = d.advisory;
  const photo = guidePhoto(d.slug);
  const map = hasMap(d.slug);
  return (
    <>
      <Breadcrumbs d={d} />
      <Hero
        aside={
          hasMap(d.slug) && (
            <SketchMap
              id={d.slug}
              pins={guidePins(places, "numbered")}
              alt={`Sketch map of ${d.name} with ${places.length} numbered pins: ${places.map((x) => x.name).join(", ")}.`}
              caption={region ? "The numbers match the list of countries below." : "Red pins have a full guide. The numbers match the list below."}
            />
          )
        }
      >
        <BigName name={d.name} />
        <p className={summary}>{d.summary}</p>
      </Hero>
      <Sheet>
        <Part id="places" title={region ? "Pick a country" : `Where to go in ${d.name}`}>
          <Rows ordered className="max-w-[46rem]">
            {places.map((x, i) => (
              <RowLink
                key={x.slug}
                href={guidePath(x)}
                n={map ? i + 1 : undefined}
                tone={isFullGuide(x) ? "stamp" : "ink"}
                title={x.name}
                tag={x.level === "country" ? placeCount(x) : isFullGuide(x) ? "Full guide" : "In brief"}
                text={x.summary}
              />
            ))}
          </Rows>
        </Part>
        <Part id="why" title="Why go">
          <div className="grid gap-x-12 gap-y-9 md:grid-cols-[minmax(0,1fr)_20rem] md:items-start">
            <Bullets items={d.whyGo} />
            {photo && <Print photo={photo} sizes="(min-width: 768px) 20rem, 100vw" />}
          </div>
        </Part>
        <Part id="know" title="Good to know">
          <Facts facts={hubFacts(d)} className="max-w-[42rem]" />
          {a && (
            <div className="mt-6 max-w-[42rem]">
              <p className={prose}>
                <strong>US travel advisory: Level {a.level} of 4.</strong> {a.summary}
              </p>
              <SampleNote className="mt-2">Checked {checkedOn(a.asOf)}.</SampleNote>
              <a href={a.url} rel="noreferrer" className={`${tapLink} text-[1.0625rem] font-semibold`}>
                Read the official advisory
              </a>
            </div>
          )}
        </Part>
      </Sheet>
      <AskUs d={d} />
      <Checked d={d} />
    </>
  );
}

function placeCount(country: Destination): string {
  const n = hubChildren(country).length;
  return `${n} ${n === 1 ? "place" : "places"}`;
}

/** A place we have only a short record for. It says so, and points to the guides nearby. */
function InBrief({ d }: { d: Destination }) {
  const near = siblings(d);
  const photo = guidePhoto(d.slug);
  return (
    <>
      <Breadcrumbs d={d} />
      <Hero aside={photo && <Print photo={photo} lead sizes="(min-width: 1024px) 26rem, 100vw" max={1280} />}>
        <BigName name={d.name} />
        <p className={summary}>{d.summary}</p>
        <Note className="mt-5 max-w-[34rem]">
          We&apos;re still writing the full {d.name} guide. Until it&apos;s ready, this is the short version, and we&apos;re happy to talk it through.
        </Note>
      </Hero>
      <Sheet>
        <Part id="why" title="Why go">
          <Bullets items={d.whyGo} />
        </Part>
        <Suits d={d} />
        {near.length > 0 && (
          <Part id="near" title="More guides close by">
            <Rows className="max-w-[46rem]">
              {near.map((x) => (
                <RowLink key={x.slug} href={guidePath(x)} title={x.name} tag={isFullGuide(x) ? "Full guide" : "In brief"} text={x.summary} />
              ))}
            </Rows>
          </Part>
        )}
      </Sheet>
      <AskUs d={d} />
      <Checked d={d} />
    </>
  );
}

export default async function GuidePage({ params }: { params: Promise<Params> }) {
  const r = resolve((await params).slug);
  if (!r) notFound();
  const d = shown(r.d);
  const { tab } = r;
  if (d.level === "world-region" || d.level === "country") return <Hub d={d} />;
  if (!isFullGuide(d)) return <InBrief d={d} />;
  return tab ? <Chapter d={d} tab={tab} /> : <Overview d={d} />;
}
