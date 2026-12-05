import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import type { Destination, TabKey } from "@/lib/types";
import { ancestry, children, isFullGuide } from "@/lib/content";
import { distanceKm } from "@/lib/geo";
import { summarize } from "@/lib/ratings";
import { SITE_URL } from "@/lib/site";
import { easeWord } from "../../../_shared/data";
import { crumbsJsonLd, fullGuides, guideMetadata, guideParams, hubPlaces, resolveGuide, TAB_QUESTION, type GuideParams } from "../../../_shared/guides";
import { cChat, cCompare, cGuide } from "../../../_shared/paths";
import { miles } from "../../_ui/charts";
import { Arrow, blackButton, boxButton, h2, Leg, Line, LineBadge, lineStyle, link, mono, Stop, stopTitle } from "../../_ui/line";
import { stopIndex, STOPS } from "../../_ui/stops";
import { TabBody } from "../../_ui/tabs";

export const dynamicParams = false;

export function generateStaticParams(): GuideParams[] {
  return guideParams();
}

export async function generateMetadata({ params }: { params: Promise<GuideParams> }): Promise<Metadata> {
  const r = resolveGuide((await params).slug);
  return r ? guideMetadata(r.d, r.tab) : {};
}

function Crumbs({ d, last }: { d: Destination; last?: string }) {
  const chain = ancestry(d);
  return (
    <nav aria-label="Breadcrumb" className={`${mono} text-t-muted`}>
      <ol className="flex flex-wrap gap-x-2 gap-y-1">
        {chain.map((x, i) => (
          <li key={x.slug} className="flex gap-2">
            {i > 0 && <span aria-hidden>→</span>}
            {i === chain.length - 1 && !last ? (
              <span aria-current="page" className="text-t-ink">
                {x.name}
              </span>
            ) : (
              <Link href={cGuide(3, x)} className="hover:text-t-ink hover:underline">
                {x.name}
              </Link>
            )}
          </li>
        ))}
        {last && (
          <li className="flex gap-2">
            <span aria-hidden>→</span>
            <span aria-current="page" className="text-t-ink">
              {last}
            </span>
          </li>
        )}
      </ol>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: crumbsJsonLd(d, SITE_URL) }} />
    </nav>
  );
}

/** The whole line as a list of stops, with a "you are here" marker. */
function StopsNav({ d, tab, id }: { d: Destination; tab: TabKey; id?: string }) {
  let phase = "";
  return (
    <nav id={id} aria-label={`All stops on the ${d.name} line`} className="scroll-mt-6">
      <p className="mb-3">
        <LineBadge>{d.name} line</LineBadge>
      </p>
      <Line>
        {STOPS.map((s, i) => {
          const head = s.phase !== phase && s.phase !== "Start";
          phase = s.phase;
          const here = s.tab === tab;
          return (
            <Stop key={s.tab} first={i === 0} mark={here ? "here" : "stop"} pad="pb-2.5">
              {head && <p className={`${mono} pt-1 text-[10px] text-t-muted`}>{s.phase}</p>}
              <Link
                href={cGuide(3, d, s.tab)}
                aria-current={here ? "page" : undefined}
                className={`block leading-6 ${here ? "font-extrabold" : "font-medium underline-offset-[3px] hover:underline"} ${head ? "-mt-0.5" : ""}`}
              >
                {s.name}
                {here && <span className="sr-only"> (you are here)</span>}
              </Link>
            </Stop>
          );
        })}
        <Stop mark="terminal" last>
          <Link href={cChat(3, d.slug)} className="block leading-6 font-medium underline-offset-[3px] hover:underline">
            The planner
          </Link>
        </Stop>
      </Line>
    </nav>
  );
}

function GuidePage({ d, tab }: { d: Destination; tab: TabKey }) {
  const ratings = summarize(d);
  const i = stopIndex(tab);
  const stop = STOPS[i];
  const prev = STOPS[i - 1];
  const next = STOPS[i + 1];
  const other = fullGuides().find((x) => x.slug !== d.slug);
  const ask = TAB_QUESTION[tab](d.name);
  const chatHref = cChat(3, d.slug);
  const nextHref = next ? cGuide(3, d, next.tab) : chatHref;
  const nextName = next ? next.name : "The planner";

  return (
    <div style={lineStyle(d.slug)}>
      <div className="grid gap-x-12 pt-5 lg:grid-cols-[13.5rem_minmax(0,1fr)]">
        <aside className="hidden lg:block">
          <div className="sticky top-6">
            <StopsNav d={d} tab={tab} />
          </div>
        </aside>

        <div className="min-w-0">
          <Crumbs d={d} last={tab ? stop.name : undefined} />
          <article className="mt-6 space-y-12 sm:space-y-14">
            <header className="space-y-3">
              <p className="flex flex-wrap items-center gap-x-3 gap-y-1.5">
                <LineBadge>{d.name} line</LineBadge>
                <span className={`${mono} text-t-muted`}>
                  Stop {i + 1} of {STOPS.length}
                  {stop.phase !== "Start" ? ` · ${stop.phase}` : ""}
                </span>
                <a href="#stops" className={`${mono} underline underline-offset-2 lg:hidden`}>
                  All stops
                </a>
              </p>
              <h1 className="text-[clamp(2.4rem,11vw,4.75rem)] leading-[0.92] font-black tracking-[-0.04em] text-balance">{stop.title(d.name)}</h1>
              {tab === "" && <p className="max-w-[40rem] text-[1.125rem] leading-snug sm:text-[1.3rem]">{d.summary}</p>}
            </header>

            <TabBody tab={tab} d={d} ratings={ratings} other={other} />

            <nav aria-label="Next on the line" className="border-t-4 border-t-ink">
              <Link href={nextHref} className="group flex items-center justify-between gap-4 border-b-2 border-t-ink py-5">
                <span>
                  <span className={`block ${mono} text-t-muted`}>{next ? "Next stop" : "End of the line"}</span>
                  <span className="text-[clamp(1.75rem,8vw,2.75rem)] leading-none font-black tracking-[-0.03em]">{nextName}</span>
                </span>
                <span className="inline-flex h-12 w-12 shrink-0 items-center justify-center bg-t-ink text-white group-hover:bg-(--line)">
                  <Arrow />
                </span>
              </Link>
              <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-2 py-4 text-[15px]">
                {prev ? (
                  <Link href={cGuide(3, d, prev.tab)} className={`inline-flex items-center gap-2 ${link}`}>
                    <Arrow back /> {prev.name}
                  </Link>
                ) : (
                  <span />
                )}
                <Link href={`${chatHref}?q=${encodeURIComponent(ask)}`} className={link}>
                  Skip to the planner: “{ask}”
                </Link>
              </div>
            </nav>

            <div className="lg:hidden">
              <StopsNav d={d} tab={tab} id="stops" />
            </div>
          </article>
          <p className="mt-8 text-sm text-t-muted">Last checked {d.lastVerified}. Sample content.</p>
        </div>
      </div>

      <div className="fixed inset-x-0 bottom-0 z-30 border-t-4 border-t-ink bg-t-bg lg:hidden">
        <div className="flex items-stretch">
          <Link href={nextHref} className="flex min-h-14 min-w-0 flex-1 items-center gap-3 px-4">
            <span aria-hidden className="h-8 w-1.5 shrink-0 bg-(--line)" />
            <span className="min-w-0 flex-1">
              <span className={`block ${mono} text-[10px] text-t-muted`}>{next ? "Next stop" : "End of the line"}</span>
              <span className="block truncate leading-tight font-extrabold">{nextName}</span>
            </span>
            <Arrow />
          </Link>
          <Link href={`${chatHref}?q=${encodeURIComponent(ask)}`} className="flex min-h-14 items-center bg-t-ink px-4 text-[15px] font-bold text-white">
            Ask
          </Link>
        </div>
      </div>
    </div>
  );
}

function HubPage({ d }: { d: Destination }) {
  const places = [...hubPlaces(d, undefined)].sort((a, b) => b.coordinates.lat - a.coordinates.lat);
  const countries = d.level === "world-region" ? children(d) : [];
  const pair = fullGuides();

  return (
    <div className="pt-5">
      <Crumbs d={d} />
      <article className="mt-6 space-y-12 sm:space-y-14">
        <header className="space-y-3">
          <p className={`${mono} text-t-muted`}>{d.level === "country" ? "Country map" : "Region map"}</p>
          <h1 className="text-[clamp(2.4rem,11vw,4.75rem)] leading-[0.92] font-black tracking-[-0.04em] text-balance">{d.name} travel guide</h1>
          <p className="max-w-[40rem] text-[1.125rem] leading-snug sm:text-[1.3rem]">{d.summary}</p>
        </header>

        {places.length > 0 && (
          <section>
            <h2 className={h2}>{d.name}, north to south</h2>
            <p className="mt-1.5 mb-6 max-w-[40rem] text-[15px] text-t-muted">
              Each stop is a place you can base yourself. Distances are straight lines between them, in miles, to show what pairs well. Dashed track means the guide is still
              being built.
            </p>
            <Line label={`Places in ${d.name}, north to south`}>
              {places.flatMap((x, i) => {
                const full = isFullGuide(x);
                const r = summarize(x);
                const next = places[i + 1];
                return [
                  <Stop key={x.slug} first={i === 0} last={!next} dashed={!full} mark={full ? "major" : "stop"} pad="pb-3">
                    <h3 className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[1.6rem] leading-tight font-extrabold tracking-[-0.02em]">
                      <Link href={cGuide(3, x)} className={link}>
                        {x.name}
                      </Link>
                      {full && (
                        <span style={lineStyle(x.slug)}>
                          <LineBadge>Full guide</LineBadge>
                        </span>
                      )}
                    </h3>
                    <p className="font-t-mono text-xs text-t-muted">
                      {d.level === "world-region" ? `${ancestry(x).at(-2)?.name} · ` : ""}
                      {full && x.ease ? `Ease ${x.ease.overall}/5, ${easeWord(x.ease.overall).toLowerCase()} · ${x.daysNeeded} days` : "Guide on the way"}
                      {r.overall !== null ? ` · rated ${r.overall.toFixed(1)}/5` : ""}
                    </p>
                    <p className="mt-1 max-w-[38rem] text-[16px]">{x.summary}</p>
                  </Stop>,
                  next && (
                    <Leg key={`${x.slug}-leg`} dashed={!full || !isFullGuide(next)}>
                      {miles(distanceKm(x.coordinates, next.coordinates))} miles
                    </Leg>
                  ),
                ];
              })}
            </Line>
          </section>
        )}

        {countries.length > 0 && (
          <section>
            <h2 className={`${h2} mb-5`}>By country</h2>
            <ul className="grid gap-x-8 border-t-2 border-t-ink sm:grid-cols-2">
              {countries.map((c) => (
                <li key={c.slug} className="border-b border-t-rule py-4">
                  <h3 className={stopTitle}>
                    <Link href={cGuide(3, c)} className={link}>
                      {c.name}
                    </Link>
                  </h3>
                  <p className="mt-1 text-[15px] text-t-muted">{c.summary}</p>
                </li>
              ))}
            </ul>
          </section>
        )}

        <section>
          <h2 className={`${h2} mb-5`}>Why go to {d.name}</h2>
          <ul className="max-w-[40rem] space-y-2 text-[17px]">
            {d.whyGo.map((w) => (
              <li key={w} className="grid grid-cols-[1.5rem_minmax(0,1fr)]">
                <span aria-hidden className="mt-[0.7em] h-1 w-3 bg-t-ink" />
                {w}
              </li>
            ))}
          </ul>
        </section>

        {d.advisory && (
          <section className="border-2 border-t-ink">
            <p className={`bg-t-ink px-3 py-1.5 text-white ${mono}`}>Before you book · checked {d.advisory.asOf}</p>
            <p className="px-3 py-3 text-[17px]">
              <strong>US travel advisory: level {d.advisory.level} of 4.</strong> {d.advisory.summary}{" "}
              <a href={d.advisory.url} target="_blank" rel="noreferrer" className={link}>
                State Department page
              </a>
            </p>
          </section>
        )}

        <p className="flex flex-wrap gap-2">
          <Link href={`${cChat(3, d.slug)}?q=${encodeURIComponent(`Where in ${d.name} should we go first?`)}`} className={blackButton}>
            Ask the planner where to start <Arrow />
          </Link>
          {pair.length > 1 && (
            <Link href={cCompare(3, pair[0].slug, pair[1].slug)} className={boxButton}>
              {pair[0].name} or {pair[1].name}?
            </Link>
          )}
        </p>
      </article>
      <p className="mt-8 text-sm text-t-muted">Last checked {d.lastVerified}. Sample content.</p>
    </div>
  );
}

function ComingSoon({ d }: { d: Destination }) {
  const r = summarize(d);
  const parent = ancestry(d).at(-2);
  return (
    <div className="pt-5">
      <Crumbs d={d} />
      <article className="mt-6 max-w-[46rem] space-y-10">
        <header className="space-y-3">
          <p className={`${mono} text-t-muted`}>Line under construction</p>
          <h1 className="text-[clamp(2.4rem,11vw,4.75rem)] leading-[0.92] font-black tracking-[-0.04em] text-balance">{d.name} travel guide</h1>
          <p className="text-[1.125rem] leading-snug sm:text-[1.3rem]">{d.summary}</p>
        </header>
        <Line label={`What we have on ${d.name} so far`}>
          <Stop first dashed mark="major">
            <p className={`${mono} text-t-muted`}>Open now</p>
            <h2 className={stopTitle}>Why go</h2>
            <ul className="mt-1 space-y-1 text-[16px]">
              {d.whyGo.map((w) => (
                <li key={w}>{w}.</li>
              ))}
            </ul>
            {r.overall !== null && (
              <p className="mt-2 text-[15px] text-t-muted">
                Rated {r.overall.toFixed(1)} of 5 from {r.count} {r.count === 1 ? "review" : "reviews"} so far.
              </p>
            )}
          </Stop>
          <Stop dashed>
            <p className={`${mono} text-t-muted`}>Being built</p>
            <h2 className={stopTitle}>The other nine stops</h2>
            <p className="mt-1 text-[16px]">When to go, costs, where to stay and the rest arrive with the full guide.</p>
          </Stop>
          <Stop last mark="terminal">
            <p className={`${mono} text-t-muted`}>Open now</p>
            <h2 className={stopTitle}>The planner</h2>
            <p className="mt-1 text-[16px]">It can already answer questions about {d.name}.</p>
            <p className="mt-3 flex flex-wrap gap-2">
              <Link href={cChat(3, d.slug)} className={blackButton}>
                Ask about {d.name} <Arrow />
              </Link>
              {parent && (
                <Link href={cGuide(3, parent)} className={boxButton}>
                  Back to {parent.name}
                </Link>
              )}
            </p>
          </Stop>
        </Line>
      </article>
    </div>
  );
}

export default async function Page({ params }: { params: Promise<GuideParams> }) {
  const r = resolveGuide((await params).slug);
  if (!r) notFound();
  const { d, tab } = r;
  if (d.level === "world-region" || d.level === "country") return <HubPage d={d} />;
  if (!isFullGuide(d)) return <ComingSoon d={d} />;
  return <GuidePage d={d} tab={tab} />;
}
