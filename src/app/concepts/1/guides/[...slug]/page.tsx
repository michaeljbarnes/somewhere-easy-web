import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import type { Destination, TabKey } from "@/lib/types";
import { ancestry, bestMonths, children, descendants, guidePath, isFullGuide, reworded } from "@/app/concepts/_shared/content";
import { summarize } from "@/lib/ratings";
import { allRankings } from "@/lib/rankings";
import { SITE_URL } from "@/lib/site";
import { fullGuides, guideMetadata, guideParams, resolveGuide, tabLabel, type GuideParams } from "../../../_shared/guides";
import { cChat, cCompare, cGuide } from "../../../_shared/paths";
import { BriefBar, BriefRail, Stepper } from "../../_ui/brief";
import { decisionFor, DECISIONS, REFERENCES, type DecisionKey } from "../../_ui/decisions";
import { Arrow, Evidence, Label, lineButton, Mark, penButton, Reason, textLink, Verdict } from "../../_ui/kit";
import { answers, TabBody } from "../../_ui/tabs";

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
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: chain.map((x, i) => ({ "@type": "ListItem", position: i + 1, name: x.name, item: `${SITE_URL}${guidePath(x)}` })),
  };
  return (
    <nav aria-label="Breadcrumb" className="font-b-mono text-[11px] tracking-[0.08em] text-b-muted uppercase">
      <ol className="flex flex-wrap gap-x-2 gap-y-1">
        {chain.map((x, i) => (
          <li key={x.slug} className="flex gap-2">
            {i > 0 && <span aria-hidden>/</span>}
            {i === chain.length - 1 && !last ? (
              <span aria-current="page" className="text-b-ink">
                {x.name}
              </span>
            ) : (
              <Link href={cGuide(1, x)} className="hover:text-b-ink hover:underline">
                {x.name}
              </Link>
            )}
          </li>
        ))}
        {last && (
          <li className="flex gap-2">
            <span aria-hidden>/</span>
            <span aria-current="page" className="text-b-ink">
              {last}
            </span>
          </li>
        )}
      </ol>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
    </nav>
  );
}

const ASK: Record<TabKey, (name: string) => string> = {
  "": (n) => `Is ${n} right for us?`,
  "when-to-go": (n) => `When should we go to ${n}?`,
  "things-to-do": (n) => `How many days do we need in ${n}?`,
  events: (n) => `What's on in ${n} when we visit?`,
  "where-to-stay": (n) => `Where should we stay in ${n}?`,
  food: (n) => `What should we eat in ${n}?`,
  "getting-around": (n) => `How should we get around ${n}?`,
  costs: (n) => `What will ${n} cost us?`,
  safety: (n) => `Is ${n} safe for us?`,
  reviews: (n) => `What do travelers like us say about ${n}?`,
};

function GuidePage({ d, tab }: { d: Destination; tab: TabKey }) {
  const ratings = summarize(d);
  const dec = decisionFor(tab);
  const ref = REFERENCES.find((r) => r.tab === tab);
  const hrefs = Object.fromEntries(DECISIONS.map((x) => [x.key, cGuide(1, d, x.tab)])) as Record<DecisionKey, string>;
  const chatHref = cChat(1, d.slug);
  const next = dec ? DECISIONS[DECISIONS.indexOf(dec) + 1] : undefined;
  const other = fullGuides().find((x) => x.slug !== d.slug);
  const ask = ASK[tab](d.name);

  return (
    <>
      <div className="grid gap-x-14 pt-6 lg:grid-cols-[minmax(0,1fr)_19rem]">
        <div className="min-w-0">
          <Crumbs d={d} last={tab ? tabLabel(tab) : undefined} />

          <div className="sticky top-0 z-10 -mx-5 mt-4 bg-b-paper/95 px-5 py-2 backdrop-blur-sm">
            <Stepper slug={d.slug} name={d.name} hrefs={hrefs} active={dec?.key} />
          </div>
          <nav aria-label={`${d.name}: reference pages`} className="mt-1 text-sm text-b-muted">
            <ul className="flex flex-wrap gap-x-4 gap-y-1">
              <li className="font-b-mono text-[11px] leading-6 tracking-[0.14em] uppercase">Know before you go</li>
              {REFERENCES.map((r) => (
                <li key={r.tab}>
                  <Link
                    href={cGuide(1, d, r.tab)}
                    aria-current={r.tab === tab ? "page" : undefined}
                    className={`leading-6 underline-offset-[3px] hover:text-b-ink hover:underline ${r.tab === tab ? "font-medium text-b-ink underline" : ""}`}
                  >
                    {r.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          <article className="mt-10 space-y-12 sm:mt-14 sm:space-y-16">
            <header className="mb-3 sm:mb-4">
              <Label>{dec ? `Decision ${dec.n} of 05` : "Know before you go"}</Label>
              <h1 className="mt-1.5 font-b-display text-[1.5rem] leading-tight italic">
                {d.name}: {dec?.heading ?? ref?.heading}
              </h1>
            </header>

            <TabBody tab={tab} d={d} ratings={ratings} other={other} />

            <nav aria-label="What next" className="grid gap-3 border-t border-b-ink pt-5 sm:grid-cols-2">
              {next ? (
                <Link href={cGuide(1, d, next.tab)} className="group rounded-lg bg-b-ink p-5 text-b-paper">
                  <span className="font-b-mono text-[11px] tracking-[0.14em] text-b-line uppercase">Next decision · {next.n}</span>
                  <span className="mt-1.5 flex items-center justify-between gap-3 font-b-display text-[1.7rem] leading-tight">
                    {next.asks} <Arrow className="transition-transform group-hover:translate-x-1" />
                  </span>
                </Link>
              ) : dec ? (
                <Link href={chatHref} className="group rounded-lg bg-b-pen p-5 text-white">
                  <span className="font-b-mono text-[11px] tracking-[0.14em] text-b-pen-soft uppercase">That&apos;s all five</span>
                  <span className="mt-1.5 flex items-center justify-between gap-3 font-b-display text-[1.7rem] leading-tight">
                    Hand your brief to the planner <Arrow className="transition-transform group-hover:translate-x-1" />
                  </span>
                </Link>
              ) : (
                <Link href={cGuide(1, d)} className="group rounded-lg bg-b-ink p-5 text-b-paper">
                  <span className="font-b-mono text-[11px] tracking-[0.14em] text-b-line uppercase">Back to the decisions</span>
                  <span className="mt-1.5 flex items-center justify-between gap-3 font-b-display text-[1.7rem] leading-tight">
                    {d.name}: should you go? <Arrow className="transition-transform group-hover:translate-x-1" />
                  </span>
                </Link>
              )}
              <Link href={`${chatHref}?q=${encodeURIComponent(ask)}`} className="group rounded-lg border border-b-ink p-5 hover:bg-b-pen-soft">
                <span className="font-b-mono text-[11px] tracking-[0.14em] text-b-muted uppercase">Not sure yet? Ask the planner</span>
                <span className="mt-1.5 flex items-center justify-between gap-3 font-b-display text-[1.7rem] leading-tight">
                  &ldquo;{ask}&rdquo; <Arrow className="text-b-pen transition-transform group-hover:translate-x-1" />
                </span>
              </Link>
            </nav>
          </article>

          <p className="mt-8 text-sm text-b-muted">Last checked {d.lastVerified}. Sample content.</p>
        </div>

        <BriefRail slug={d.slug} name={d.name} hrefs={hrefs} chatHref={chatHref} />
      </div>
      <BriefBar slug={d.slug} name={d.name} chatHref={chatHref} />
    </>
  );
}

function OptionRow({ d, rank }: { d: Destination; rank?: number }) {
  const full = isFullGuide(d);
  const r = summarize(d);
  const a = full ? answers(d) : null;
  return (
    <li className="grid grid-cols-[2rem_minmax(0,1fr)] gap-x-2 py-5 sm:grid-cols-[3rem_minmax(0,1fr)]">
      <span className="pt-1.5 font-b-mono text-xs text-b-muted">{rank ? String(rank).padStart(2, "0") : "·"}</span>
      <div>
        <div className="flex flex-wrap items-baseline justify-between gap-x-4">
          <h3 className="font-b-display text-[2rem] leading-none font-medium tracking-[-0.01em]">
            <Link href={cGuide(1, d)} className="underline decoration-1 underline-offset-4 hover:decoration-2">
              {d.name}
            </Link>
          </h3>
          <p className="font-b-mono text-xs text-b-muted">
            {r.overall !== null && <>{r.overall.toFixed(1)} of 5 · </>}
            {full ? "Full guide" : "Guide coming soon"}
          </p>
        </div>
        <p className="mt-2 max-w-[40rem] text-[17px]">{d.summary}</p>
        {a && (
          <p className="mt-2 text-sm text-b-muted">
            {a.go}. Best in {bestMonths(d)}. {d.daysNeeded} days.
          </p>
        )}
      </div>
    </li>
  );
}

function HubPage({ d }: { d: Destination }) {
  const ranking = allRankings().find((r) => r.slug === `places-to-visit-in-${d.slug}`);
  const places = ranking ? ranking.items.map((x) => reworded(x.destination)) : descendants(d).filter((x) => x.level === "city" || x.level === "region");
  const top = places.find(isFullGuide) ?? places[0];
  const countries = d.level === "world-region" ? children(d) : [];
  const chatHref = cChat(1, d.slug);
  const pair = fullGuides();

  return (
    <div className="pt-6">
      <Crumbs d={d} />
      <article className="mt-10 max-w-[52rem] space-y-12 sm:mt-14 sm:space-y-16">
        <div className="space-y-5">
          <header>
            <Label>Before the five decisions: where</Label>
            <h1 className="mt-1.5 font-b-display text-[1.5rem] leading-tight italic">{d.name} travel guide</h1>
          </header>
          {top && (
            <Verdict>
              Start with <Mark>{top.name}</Mark>.
            </Verdict>
          )}
          <Reason>{d.summary}</Reason>
          {top && (
            <div className="flex flex-wrap gap-3">
              <Link href={cGuide(1, top)} className={penButton}>
                Open the {top.name} guide <Arrow />
              </Link>
              <Link href={`${chatHref}?q=${encodeURIComponent(`Where in ${d.name} should we go first?`)}`} className={lineButton}>
                Ask the planner instead
              </Link>
            </div>
          )}
        </div>

        {places.length > 0 && (
          <Evidence title={`Where in ${d.name}`} note={ranking ? "Ranked by expert and traveler ratings" : undefined}>
            <ol className="divide-y divide-b-line border-y border-b-line">
              {places.map((x, i) => (
                <OptionRow key={x.slug} d={x} rank={ranking ? i + 1 : undefined} />
              ))}
            </ol>
          </Evidence>
        )}

        {countries.length > 0 && (
          <Evidence title="By country">
            <ul className="divide-y divide-b-line border-y border-b-line">
              {countries.map((c) => (
                <li key={c.slug} className="grid gap-x-6 gap-y-1 py-4 sm:grid-cols-[14rem_minmax(0,1fr)] sm:items-baseline">
                  <Link href={cGuide(1, c)} className="font-b-display text-[1.6rem] leading-tight underline decoration-1 underline-offset-4 hover:decoration-2">
                    {c.name}
                  </Link>
                  <span className="text-[15px] text-b-muted">{c.summary}</span>
                </li>
              ))}
            </ul>
          </Evidence>
        )}

        <Evidence title="Why go">
          <ol className="space-y-3">
            {d.whyGo.map((w, i) => (
              <li key={w} className="grid grid-cols-[2rem_minmax(0,1fr)] items-baseline">
                <span className="font-b-mono text-[11px] text-b-muted">{String.fromCharCode(97 + i)}.</span>
                <span className="font-b-display text-xl leading-snug">{w}.</span>
              </li>
            ))}
          </ol>
        </Evidence>

        {d.advisory && (
          <Evidence title="Before you book" note={`Checked ${d.advisory.asOf}`}>
            <p className="max-w-[40rem] text-[17px] leading-relaxed">
              <strong className="font-semibold">US travel advisory: Level {d.advisory.level} of 4.</strong> {d.advisory.summary}{" "}
              <a href={d.advisory.url} target="_blank" rel="noreferrer" className={textLink}>
                State Department page
              </a>
            </p>
          </Evidence>
        )}

        {pair.length > 1 && (
          <Evidence title="Stuck between two?">
            <Link href={cCompare(1, pair[0].slug, pair[1].slug)} className="group flex items-center justify-between gap-4 rounded-lg border border-b-ink p-5 hover:bg-b-pen-soft">
              <span className="font-b-display text-[1.7rem] leading-tight">
                {pair[0].name} or {pair[1].name}?
              </span>
              <Arrow className="text-xl text-b-pen transition-transform group-hover:translate-x-1" />
            </Link>
          </Evidence>
        )}
      </article>
      <p className="mt-8 text-sm text-b-muted">Last checked {d.lastVerified}. Sample content.</p>
    </div>
  );
}

function ComingSoon({ d }: { d: Destination }) {
  const r = summarize(d);
  const parent = ancestry(d).at(-2);
  return (
    <div className="pt-6">
      <Crumbs d={d} />
      <article className="mt-10 max-w-[52rem] space-y-12 sm:mt-14">
        <div className="space-y-5">
          <header>
            <Label>Guide coming soon</Label>
            <h1 className="mt-1.5 font-b-display text-[1.5rem] leading-tight italic">{d.name} travel guide</h1>
          </header>
          <Verdict>
            The full guide is <Mark>on its way</Mark>.
          </Verdict>
          <Reason>{d.summary}</Reason>
          {r.overall !== null && (
            <p className="text-sm text-b-muted">
              Rated {r.overall.toFixed(1)} of 5 from {r.count} {r.count === 1 ? "review" : "reviews"}. The five decisions arrive with the full guide.
            </p>
          )}
          <div className="flex flex-wrap gap-3">
            <Link href={cChat(1, d.slug)} className={penButton}>
              Ask the planner about {d.name} <Arrow />
            </Link>
            {parent && (
              <Link href={cGuide(1, parent)} className={lineButton}>
                Back to {parent.name}
              </Link>
            )}
          </div>
        </div>
        <Evidence title="Why go">
          <ol className="space-y-3">
            {d.whyGo.map((w, i) => (
              <li key={w} className="grid grid-cols-[2rem_minmax(0,1fr)] items-baseline">
                <span className="font-b-mono text-[11px] text-b-muted">{String.fromCharCode(97 + i)}.</span>
                <span className="font-b-display text-xl leading-snug">{w}.</span>
              </li>
            ))}
          </ol>
        </Evidence>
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
