import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import type { Destination, TabKey } from "@/lib/types";
import { TABS } from "@/lib/types";
import { ancestry, children, isFullGuide, reworded } from "@/app/concepts/_shared/content";
import { summarize } from "@/lib/ratings";
import { allRankings } from "@/lib/rankings";
import { SITE_URL } from "@/lib/site";
import { TRAVELER_SHORT } from "../../../_shared/data";
import { crumbsJsonLd, fullGuides, guideMetadata, guideParams, hubPlaces, resolveGuide, tabLabel, TAB_QUESTION, type GuideParams } from "../../../_shared/guides";
import { cCompare, cGuide } from "../../../_shared/paths";
import { AskButton } from "../../_ui/AskDock";
import { fitSource } from "../../_ui/fit";
import { FitMatrix, RankedPlaces, type RankItem } from "../../_ui/islands";
import { Arrow, card, Eyebrow, h3, link, lineButton, Section, solidButton, Tag } from "../../_ui/kit";
import { FitHero, LensBar, LensSentence } from "../../_ui/lens";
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
    <nav aria-label="Breadcrumb" className="text-[13px] text-l-muted">
      <ol className="flex flex-wrap gap-x-1.5 gap-y-1">
        {chain.map((x, i) => (
          <li key={x.slug} className="flex gap-1.5">
            {i > 0 && <span aria-hidden>›</span>}
            {i === chain.length - 1 && !last ? (
              <span aria-current="page" className="font-semibold text-l-ink">
                {x.name}
              </span>
            ) : (
              <Link href={cGuide(2, x)} className="hover:text-l-ink hover:underline">
                {x.name}
              </Link>
            )}
          </li>
        ))}
        {last && (
          <li className="flex gap-1.5">
            <span aria-hidden>›</span>
            <span aria-current="page" className="font-semibold text-l-ink">
              {last}
            </span>
          </li>
        )}
      </ol>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: crumbsJsonLd(d, SITE_URL) }} />
    </nav>
  );
}

const TITLE: Record<TabKey, (n: string) => string> = {
  "": (n) => `${n} travel guide`,
  "when-to-go": (n) => `When to go to ${n}`,
  "things-to-do": (n) => `Things to do in ${n}`,
  events: (n) => `Events in ${n}`,
  "where-to-stay": (n) => `Where to stay in ${n}`,
  food: (n) => `What to eat in ${n}`,
  "getting-around": (n) => `Getting to and around ${n}`,
  costs: (n) => `What ${n} costs`,
  safety: (n) => `Safety in ${n}`,
  reviews: (n) => `${n} reviews`,
};

const DEK: Record<TabKey, (d: Destination) => string> = {
  "": (d) => d.summary,
  "when-to-go": () => "Twelve months, each scored for weather, crowds and prices together. Pick yours and the rest of the guide follows.",
  "things-to-do": () => "Everything worth your time, filtered for who's going.",
  events: () => "What happens through the year, starting with your month.",
  "where-to-stay": () => "Each neighborhood, with the ones that suit your trip first.",
  food: () => "What to order, and how eating out works here.",
  "getting-around": () => "From your airport to the door, then around town.",
  costs: () => "A day's spend per person, at the level you travel.",
  safety: () => "The official advisory, then what it's like on the ground.",
  reviews: () => "Experts and travelers, with trips like yours first.",
};

function GuidePage({ d, tab }: { d: Destination; tab: TabKey }) {
  const ratings = summarize(d);
  const other = fullGuides().find((x) => x.slug !== d.slug);
  const i = TABS.findIndex((t) => t.key === tab);
  const next = TABS[i + 1];
  const ask = TAB_QUESTION[tab](d.name);
  const src = fitSource(d);

  return (
    <div className="pt-2">
      <Crumbs d={d} last={tab ? tabLabel(tab) : undefined} />
      <LensBar src={src} name={d.name} />
      <div className="mt-6 grid gap-x-10 lg:grid-cols-[minmax(0,1fr)_21rem]">
        <article className="min-w-0 space-y-8 sm:space-y-10">
          <header className="space-y-4">
            <h1 className="font-l-display text-[clamp(2.4rem,11vw,4.5rem)] leading-[0.95] font-extrabold tracking-[-0.04em] text-balance">{TITLE[tab](d.name)}</h1>
            <p className="max-w-[40rem] text-[1.125rem] leading-snug text-l-muted sm:text-[1.25rem]">{DEK[tab](d)}</p>
            <nav aria-label={`${d.name} guide sections`}>
              <ul className="flex flex-wrap gap-1.5">
                {TABS.map((t) => (
                  <li key={t.key}>
                    <Link
                      href={cGuide(2, d, t.key)}
                      aria-current={t.key === tab ? "page" : undefined}
                      className={`inline-flex min-h-9 items-center rounded-full px-3.5 text-sm font-semibold ${t.key === tab ? "bg-l-ink text-white" : "bg-l-card hover:shadow-[inset_0_0_0_2px_var(--color-l-ink)]"}`}
                    >
                      {t.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          </header>

          <TabBody tab={tab} d={d} ratings={ratings} other={other} />

          <nav aria-label="What next" className="grid gap-2.5 sm:grid-cols-2">
            <AskButton question={ask} className="rounded-3xl bg-l-ink p-5 text-left text-white">
              <span className="block text-[13px] font-semibold text-white/75">Ask the planner, with your lens</span>
              <span className="mt-1 flex items-center justify-between gap-3 font-l-display text-[1.35rem] leading-tight font-bold tracking-[-0.015em]">
                “{ask}” <Arrow />
              </span>
            </AskButton>
            {next ? (
              <Link href={cGuide(2, d, next.key)} className="rounded-3xl bg-l-card p-5 hover:shadow-[inset_0_0_0_2px_var(--color-l-ink)]">
                <span className="block text-[13px] font-semibold text-l-muted">Keep reading</span>
                <span className="mt-1 flex items-center justify-between gap-3 font-l-display text-[1.35rem] leading-tight font-bold tracking-[-0.015em]">
                  {TITLE[next.key](d.name)} <Arrow />
                </span>
              </Link>
            ) : (
              <Link href={cGuide(2, d)} className="rounded-3xl bg-l-card p-5 hover:shadow-[inset_0_0_0_2px_var(--color-l-ink)]">
                <span className="block text-[13px] font-semibold text-l-muted">Back to the start</span>
                <span className="mt-1 flex items-center justify-between gap-3 font-l-display text-[1.35rem] leading-tight font-bold tracking-[-0.015em]">
                  {TITLE[""](d.name)} <Arrow />
                </span>
              </Link>
            )}
          </nav>
          <p className="text-sm text-l-muted">Last checked {d.lastVerified}. Sample content.</p>
        </article>

        <aside aria-label="Your fit" className="hidden lg:block">
          <div className="sticky top-16 space-y-3">
            <FitHero src={src} name={d.name} notFor={d.notFor} notForNote={d.notForNote} />
          </div>
        </aside>
      </div>
    </div>
  );
}

const rankItem = (d: Destination): RankItem => ({
  slug: d.slug,
  name: d.name,
  where: ancestry(d).at(-2)?.name ?? "",
  href: cGuide(2, d),
  summary: d.summary,
  src: fitSource(d),
  goodFor: d.goodFor,
  notFor: d.notFor,
  target: { coordinates: d.coordinates, gettingThere: d.gettingThere ? { directFrom: d.gettingThere.directFrom } : undefined },
  days: d.daysNeeded,
});

function HubPage({ d }: { d: Destination }) {
  const ranking = allRankings().find((r) => r.slug === `places-to-visit-in-${d.slug}`);
  const places = hubPlaces(d, ranking?.items.map((x) => reworded(x.destination)));
  const countries = d.level === "world-region" ? children(d) : [];
  const full = places.filter(isFullGuide);
  const pair = fullGuides();

  return (
    <div className="pt-2">
      <Crumbs d={d} />
      <LensBar />
      <article className="mt-6 space-y-10">
        <header className="space-y-4">
          <h1 className="font-l-display text-[clamp(2.4rem,11vw,4.5rem)] leading-[0.95] font-extrabold tracking-[-0.04em] text-balance">{d.name} travel guide</h1>
          <p className="max-w-[40rem] text-[1.125rem] leading-snug text-l-muted sm:text-[1.25rem]">{d.summary}</p>
        </header>

        <section aria-label="Your lens" className={card}>
          <Eyebrow>Who&apos;s going, and when?</Eyebrow>
          <LensSentence className="mt-2 text-[clamp(1.5rem,6.6vw,2.5rem)]" />
        </section>

        {places.length > 0 && (
          <Section title={`Where in ${d.name}, ranked for your trip`} note="Full guides are scored for your lens. The rest tell you if they suit who's going.">
            <RankedPlaces items={places.map(rankItem)} />
          </Section>
        )}

        {full.length > 0 && (
          <Section title="Who each place suits" note="Fit out of 5. Tap a row to plan as that traveler.">
            <div className={`${card} max-w-[34rem]`}>
              <FitMatrix cols={full.map((x) => ({ name: x.name, href: cGuide(2, x), who: x.travelerFit ?? {} }))} caption={`How well places in ${d.name} suit each kind of traveler`} />
            </div>
          </Section>
        )}

        {countries.length > 0 && (
          <Section title="By country">
            <ul className="grid gap-2.5 sm:grid-cols-2">
              {countries.map((c) => (
                <li key={c.slug}>
                  <Link href={cGuide(2, c)} className="block h-full rounded-3xl bg-l-card p-5 hover:shadow-[inset_0_0_0_2px_var(--color-l-ink)]">
                    <h3 className="font-l-display text-[1.5rem] leading-tight font-bold tracking-[-0.02em]">{c.name}</h3>
                    <p className="mt-1.5 text-[15px] text-l-muted">{c.summary}</p>
                  </Link>
                </li>
              ))}
            </ul>
          </Section>
        )}

        <Section title={`Why go to ${d.name}`}>
          <ul className="grid gap-2.5 lg:grid-cols-3">
            {d.whyGo.map((w) => (
              <li key={w} className="rounded-3xl bg-l-card p-5 text-[17px] leading-snug">
                {w}
              </li>
            ))}
          </ul>
        </Section>

        {d.advisory && (
          <Section title="Before you book" note={`Checked ${d.advisory.asOf}`}>
            <p className={`${card} text-[17px] leading-relaxed`}>
              <strong className="font-bold">US travel advisory: Level {d.advisory.level} of 4.</strong> {d.advisory.summary}{" "}
              <a href={d.advisory.url} target="_blank" rel="noreferrer" className={link}>
                State Department page
              </a>
            </p>
          </Section>
        )}

        <div className="flex flex-wrap gap-2.5">
          <AskButton question={`Where in ${d.name} should we go first?`} className={solidButton}>
            Ask the planner where to start <Arrow />
          </AskButton>
          {pair.length > 1 && (
            <Link href={cCompare(2, pair[0].slug, pair[1].slug)} className={lineButton}>
              {pair[0].name} or {pair[1].name}?
            </Link>
          )}
        </div>
      </article>
      <p className="mt-8 text-sm text-l-muted">Last checked {d.lastVerified}. Sample content.</p>
    </div>
  );
}

function ComingSoon({ d }: { d: Destination }) {
  const r = summarize(d);
  const parent = ancestry(d).at(-2);
  return (
    <div className="pt-2">
      <Crumbs d={d} />
      <LensBar />
      <article className="mt-6 max-w-[46rem] space-y-8">
        <header className="space-y-4">
          <Tag>Guide on the way</Tag>
          <h1 className="font-l-display text-[clamp(2.4rem,11vw,4.5rem)] leading-[0.95] font-extrabold tracking-[-0.04em] text-balance">{d.name} travel guide</h1>
          <p className="text-[1.125rem] leading-snug text-l-muted sm:text-[1.25rem]">{d.summary}</p>
        </header>
        <section className={card} aria-label="Who it suits">
          <h2 className={h3}>Who it suits, so far</h2>
          <p className="mt-3 flex flex-wrap gap-1.5">
            {d.goodFor.map((t) => (
              <Tag key={t} tone="match">
                {TRAVELER_SHORT[t]}
              </Tag>
            ))}
            {d.notFor.map((t) => (
              <Tag key={t} tone="warn">
                Less suited to: {TRAVELER_SHORT[t]}
              </Tag>
            ))}
          </p>
          <p className="mt-3 text-sm text-l-muted">
            A fit score for your trip arrives with the full guide.
            {r.overall !== null && ` Rated ${r.overall.toFixed(1)} of 5 from ${r.count} ${r.count === 1 ? "review" : "reviews"} so far.`}
          </p>
        </section>
        <Section title={`Why go to ${d.name}`}>
          <ul className="grid gap-2.5 sm:grid-cols-3">
            {d.whyGo.map((w) => (
              <li key={w} className="rounded-3xl bg-l-card p-5 text-[17px] leading-snug">
                {w}
              </li>
            ))}
          </ul>
        </Section>
        <div className="flex flex-wrap gap-2.5">
          <AskButton className={solidButton}>
            Ask the planner about {d.name} <Arrow />
          </AskButton>
          {parent && (
            <Link href={cGuide(2, parent)} className={lineButton}>
              Back to {parent.name}
            </Link>
          )}
        </div>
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
