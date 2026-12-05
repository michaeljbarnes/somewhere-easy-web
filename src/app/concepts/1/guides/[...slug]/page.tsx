import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import type { Destination, TabKey } from "@/lib/types";
import { TABS, TRAVELER_TYPE_LABELS } from "@/lib/types";
import { ancestry, bestMonths, children, continentOf, descendants, isFullGuide } from "@/lib/content";
import { summarize } from "@/lib/ratings";
import { allRankings, rankBadge } from "@/lib/rankings";
import { SITE_URL } from "@/lib/site";
import { C1DeskLayout } from "@/components/concepts/c1/C1Desk";
import { C1KeyFacts } from "@/components/concepts/c1/C1KeyFacts";
import { C1TabBody } from "@/components/concepts/c1/C1Tabs";
import { C1ItalyCorridor, C1Pips } from "@/components/concepts/c1/C1Visuals";
import {
  conceptComparePath,
  conceptGuidePath,
  formatCoords,
  generateConceptGuideParams,
  resolveConceptGuide,
  tabQuickAnswer,
  tabStarters,
} from "@/components/concepts/shared";

type Params = { slug: string[] };

export function generateStaticParams(): Params[] {
  return generateConceptGuideParams();
}

export async function generateMetadata({ params }: { params: Promise<Params> }): Promise<Metadata> {
  const r = resolveConceptGuide((await params).slug);
  if (!r) return {};
  const { d, tab } = r;
  const tabLabel = TABS.find((t) => t.key === tab)?.label;
  return {
    title: tab ? `${d.name}: ${tabLabel} — The Dispatch` : `${d.name} guide — The Dispatch`,
    description: d.summary,
  };
}

function C1Breadcrumbs({ d, tabLabel }: { d: Destination; tabLabel?: string }) {
  const chain = ancestry(d);
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: `${SITE_URL}/concepts/1` },
      ...chain.map((x, i) => ({
        "@type": "ListItem",
        position: i + 2,
        name: x.name,
        item: `${SITE_URL}${conceptGuidePath(1, x)}`,
      })),
    ],
  };

  return (
    <nav aria-label="Breadcrumb" className="c1-mono text-[11px] uppercase tracking-wider text-[var(--c1-muted)]">
      <ol className="flex flex-wrap items-center gap-1.5">
        <li>
          <Link href="/concepts/1" className="hover:text-[var(--c1-accent)]">
            Almanac
          </Link>
        </li>
        {chain.map((x, i) => (
          <li key={x.slug} className="flex items-center gap-1.5">
            <span aria-hidden>/</span>
            {i === chain.length - 1 && !tabLabel ? (
              <span aria-current="page" className="text-[var(--c1-ink)]">
                {x.name}
              </span>
            ) : (
              <Link href={conceptGuidePath(1, x)} className="hover:text-[var(--c1-accent)]">
                {x.name}
              </Link>
            )}
          </li>
        ))}
        {tabLabel && (
          <li className="flex items-center gap-1.5">
            <span aria-hidden>/</span>
            <span aria-current="page" className="text-[var(--c1-accent)]">
              {tabLabel}
            </span>
          </li>
        )}
      </ol>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
    </nav>
  );
}

function C1HubPage({ d }: { d: Destination }) {
  const kids = children(d);
  const ranking = allRankings().find((r) => r.slug === `places-to-visit-in-${d.slug}`);
  const ranked = ranking?.items ?? [];

  return (
    <C1DeskLayout
      destinationSlug={d.slug}
      destinationName={d.name}
      sectionLabel={`${d.name} country dossier`}
      localCurrency={d.currency}
      starters={[
        `How should I split 7 days in ${d.name}?`,
        `Which city in ${d.name} is easiest for a first visit?`,
        d.slug === "italy"
          ? "Should I pair Rome with Florence or Venice?"
          : `What is the best time of year to visit ${d.name}?`,
      ]}
    >
      <header className="space-y-3 border-b border-[var(--c1-rule-strong)] pb-6">
        <C1Breadcrumbs d={d} />
        <div className="flex flex-wrap items-baseline justify-between gap-3">
          <h1 className="c1-serif text-4xl font-normal leading-tight sm:text-5xl">{d.name}</h1>
          <span className="c1-mono text-[11px] uppercase tracking-wider text-[var(--c1-muted)]">
            {formatCoords(d)} · {d.currency ?? "Multi-currency"}
          </span>
        </div>
        <p className="max-w-2xl text-base leading-relaxed text-[var(--c1-muted)] sm:text-lg">{d.summary}</p>
      </header>

      {/* Editorial Short Answer / Advisory */}
      {d.advisory && (
        <div className="border-l-2 border-[var(--c1-teal)] bg-[var(--c1-teal-soft)]/60 p-4 text-sm">
          <span className="c1-mono text-xs font-semibold uppercase tracking-wider text-[var(--c1-teal-ink)]">
            US Advisory Level {d.advisory.level}
          </span>{" "}
          <span>{d.advisory.summary}</span>{" "}
          <a href={d.advisory.url} target="_blank" rel="noreferrer" className="text-xs font-medium text-[var(--c1-teal-ink)] underline">
            State Dept ({d.advisory.asOf})
          </a>
        </div>
      )}

      {d.slug === "italy" && <C1ItalyCorridor />}

      {/* Why go & fit */}
      <section className="grid gap-4 md:grid-cols-5">
        <div className="border border-[var(--c1-rule)] bg-[var(--c1-surface)] p-4 md:col-span-3">
          <h2 className="c1-serif text-xl font-medium">Why go to {d.name}</h2>
          <ul className="mt-3 space-y-2 text-sm">
            {d.whyGo.map((w, i) => (
              <li key={w} className="flex gap-2.5">
                <span className="c1-mono text-xs text-[var(--c1-accent)]">0{i + 1}</span>
                <span>{w}</span>
              </li>
            ))}
          </ul>
        </div>
        <div className="space-y-3 border border-[var(--c1-rule)] bg-[var(--c1-surface)] p-4 md:col-span-2">
          <div>
            <h3 className="c1-mono text-[11px] uppercase tracking-wider text-[var(--c1-teal-ink)]">Best suited to</h3>
            <div className="mt-2 flex flex-wrap gap-1.5">
              {d.goodFor.map((t) => (
                <span key={t} className="bg-[var(--c1-teal-soft)] px-2 py-0.5 text-xs text-[var(--c1-teal-ink)]">
                  {TRAVELER_TYPE_LABELS[t]}
                </span>
              ))}
            </div>
          </div>
          {d.notFor.length > 0 && (
            <div className="border-t border-[var(--c1-rule)] pt-2.5">
              <h3 className="c1-mono text-[11px] uppercase tracking-wider text-[var(--c1-accent-ink)]">Harder for</h3>
              <div className="mt-1.5 flex flex-wrap gap-1.5">
                {d.notFor.map((t) => (
                  <span key={t} className="bg-[var(--c1-accent-soft)] px-2 py-0.5 text-xs text-[var(--c1-accent-ink)]">
                    {TRAVELER_TYPE_LABELS[t]}
                  </span>
                ))}
              </div>
            </div>
          )}
        </div>
      </section>

      {/* Ranked destinations ledger */}
      {ranked.length > 0 && (
        <section className="space-y-4 border-t border-[var(--c1-rule-strong)] pt-6">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <h2 className="c1-serif text-2xl font-medium">Ranked places in {d.name}</h2>
            <Link href={conceptComparePath(1, "rome", "london")} className="c1-mono text-xs text-[var(--c1-accent)] underline">
              Compare Rome vs London →
            </Link>
          </div>

          <div className="divide-y divide-[var(--c1-rule)] border border-[var(--c1-rule)] bg-[var(--c1-surface)]">
            {ranked.map((item, idx) => {
              const dest = item.destination;
              const full = isFullGuide(dest);
              const easeScore = dest.ease?.overall ?? dest.expertReviews?.[0]?.scores.ease;
              return (
                <article
                  key={dest.slug}
                  className="grid gap-3 p-4 sm:grid-cols-[40px_1fr_auto] sm:items-start"
                >
                  <div className="c1-serif text-2xl font-medium text-[var(--c1-accent)]">#{idx + 1}</div>
                  <div className="space-y-1.5">
                    <div className="flex flex-wrap items-baseline gap-2">
                      <h3 className="c1-serif text-xl font-medium">
                        <Link href={conceptGuidePath(1, dest)} className="hover:text-[var(--c1-accent)]">
                          {dest.name}
                        </Link>
                      </h3>
                      <span
                        className={`c1-mono px-2 py-0.5 text-[10px] uppercase ${
                          full
                            ? "bg-[var(--c1-teal-soft)] text-[var(--c1-teal-ink)]"
                            : "bg-[var(--c1-well)] text-[var(--c1-muted)]"
                        }`}
                      >
                        {full ? "Full 10-tab guide" : "Summary preview"}
                      </span>
                    </div>
                    <p className="text-sm text-[var(--c1-muted)]">{dest.summary}</p>
                    <div className="flex flex-wrap items-center gap-x-4 gap-y-1 pt-1 text-xs">
                      <span className="c1-mono">
                        Rating <strong className="text-[var(--c1-ink)]">{item.score.toFixed(1)}</strong>/5
                      </span>
                      {easeScore != null && (
                        <span className="inline-flex items-center gap-1.5">
                          <span className="c1-mono text-[var(--c1-muted)]">Ease</span>
                          <C1Pips value={easeScore} tone={easeScore <= 2 ? "accent" : "teal"} />
                        </span>
                      )}
                      {full && (
                        <span className="c1-mono text-[var(--c1-muted)]">Best: {bestMonths(dest)}</span>
                      )}
                    </div>
                  </div>
                  <div className="flex sm:flex-col sm:items-end gap-2">
                    <Link
                      href={conceptGuidePath(1, dest)}
                      className="border border-[var(--c1-ink)] px-3 py-1.5 text-xs font-medium text-[var(--c1-ink)] hover:bg-[var(--c1-ink)] hover:text-white"
                    >
                      {full ? "Open guide" : "Preview"}
                    </Link>
                  </div>
                </article>
              );
            })}
          </div>
        </section>
      )}

      {d.level === "world-region" && kids.length > 0 && (
        <section className="space-y-3 border-t border-[var(--c1-rule-strong)] pt-6">
          <h2 className="c1-serif text-2xl font-medium">Countries in {d.name}</h2>
          <div className="grid gap-3 sm:grid-cols-2">
            {kids.map((k) => (
              <Link
                key={k.slug}
                href={conceptGuidePath(1, k)}
                className="border border-[var(--c1-rule)] bg-[var(--c1-surface)] p-4 hover:border-[var(--c1-accent)]"
              >
                <div className="flex items-baseline justify-between gap-2">
                  <span className="c1-serif text-xl font-medium">{k.name}</span>
                  <span className="c1-mono text-xs text-[var(--c1-muted)]">{descendants(k).length} places</span>
                </div>
                <p className="mt-1 text-sm text-[var(--c1-muted)]">{k.summary}</p>
              </Link>
            ))}
          </div>
        </section>
      )}
    </C1DeskLayout>
  );
}

function C1ComingSoon({ d }: { d: Destination }) {
  const r = summarize(d);
  return (
    <C1DeskLayout
      destinationSlug={d.slug}
      destinationName={d.name}
      sectionLabel="Summary preview"
      localCurrency={d.currency}
      starters={[
        `How does ${d.name} pair with Rome in one week?`,
        `How many days do I need in ${d.name}?`,
        `Is ${d.name} easy without a car?`,
      ]}
    >
      <header className="space-y-3 border-b border-[var(--c1-rule-strong)] pb-6">
        <C1Breadcrumbs d={d} />
        <div className="flex flex-wrap items-baseline gap-3">
          <h1 className="c1-serif text-4xl font-normal sm:text-5xl">{d.name}</h1>
          <span className="c1-mono bg-[var(--c1-well)] px-2.5 py-0.5 text-xs uppercase text-[var(--c1-muted)]">
            Full almanac coming soon
          </span>
        </div>
        <p className="text-base leading-relaxed text-[var(--c1-muted)]">{d.summary}</p>
      </header>
      {r.overall && (
        <p className="c1-mono text-xs text-[var(--c1-muted)]">
          Preliminary rating: <strong className="text-[var(--c1-ink)]">{r.overall.toFixed(1)}/5</strong> ({r.count}{" "}
          sample assessment)
        </p>
      )}
      <div className="border border-[var(--c1-rule)] bg-[var(--c1-surface)] p-5">
        <h2 className="c1-serif text-xl font-medium">Why go</h2>
        <ul className="mt-3 space-y-2 text-sm">
          {d.whyGo.map((w, i) => (
            <li key={w} className="flex gap-2.5">
              <span className="c1-mono text-xs text-[var(--c1-accent)]">0{i + 1}</span>
              <span>{w}</span>
            </li>
          ))}
        </ul>
      </div>
    </C1DeskLayout>
  );
}

export default async function Concept1GuidePage({ params }: { params: Promise<Params> }) {
  const r = resolveConceptGuide((await params).slug);
  if (!r) notFound();
  const { d, tab } = r;

  if (d.level === "world-region" || d.level === "country") return <C1HubPage d={d} />;
  if (!isFullGuide(d)) return <C1ComingSoon d={d} />;

  const ratings = summarize(d);
  const badge = rankBadge(d);
  const tabMeta = TABS.find((t) => t.key === tab)!;
  const tabIdx = TABS.findIndex((t) => t.key === tab) + 1;
  const quick = tabQuickAnswer(d, tab);

  return (
    <C1DeskLayout
      destinationSlug={d.slug}
      destinationName={d.name}
      sectionLabel={tabMeta.label}
      localCurrency={d.currency}
      starters={tabStarters(d, tab)}
    >
      {/* Dateline + Title */}
      <header className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <C1Breadcrumbs d={d} tabLabel={tab ? tabMeta.label : undefined} />
          <span className="c1-mono text-[11px] text-[var(--c1-muted)]">{formatCoords(d)}</span>
        </div>

        <div className="flex flex-wrap items-baseline gap-3">
          <h1 className="c1-serif text-4xl font-normal leading-tight text-[var(--c1-ink)] sm:text-5xl">
            {tab ? `${d.name}: ${tabMeta.label}` : d.name}
          </h1>
          {badge && (
            <span className="c1-mono border border-[var(--c1-accent)]/40 bg-[var(--c1-accent-soft)] px-2.5 py-0.5 text-xs font-medium text-[var(--c1-accent-ink)]">
              #{badge.rank} {badge.label}
            </span>
          )}
        </div>

        {/* Immediate Short Answer box — designed for travelers arriving straight from Google */}
        <div className="border-l-2 border-[var(--c1-accent)] bg-[var(--c1-surface)] px-4 py-3.5">
          <div className="c1-mono text-[10px] font-medium uppercase tracking-widest text-[var(--c1-accent)]">
            Short answer · Section {String(tabIdx).padStart(2, "0")}
          </div>
          <p className="c1-serif mt-1 text-lg font-medium leading-snug text-[var(--c1-ink)] sm:text-xl">
            {quick.lead}
          </p>
          <p className="mt-1 text-sm leading-relaxed text-[var(--c1-muted)]">{quick.detail}</p>
        </div>
      </header>

      {/* Ruled Key Facts Ledger */}
      <C1KeyFacts
        d={d}
        ratings={ratings}
        bestMonthsLabel={bestMonths(d)}
        continent={continentOf(d)}
        reviewsHref={conceptGuidePath(1, d, "reviews")}
      />

      {/* Numbered SEO Section Navigation (every tab is a real link & URL) */}
      <nav
        aria-label={`${d.name} guide sections`}
        className="sticky top-0 z-10 -mx-4 border-y border-[var(--c1-rule-strong)] bg-[var(--c1-bg)]/95 px-4 backdrop-blur sm:mx-0 sm:px-0"
      >
        <ul className="no-scrollbar flex gap-1 overflow-x-auto">
          {TABS.map((t, i) => {
            const on = t.key === tab;
            return (
              <li key={t.key} className="shrink-0">
                <Link
                  href={conceptGuidePath(1, d, t.key)}
                  aria-current={on ? "page" : undefined}
                  className={`flex items-baseline gap-1.5 border-b-2 px-3 py-3 text-xs whitespace-nowrap transition-colors sm:text-sm ${
                    on
                      ? "border-[var(--c1-accent)] font-semibold text-[var(--c1-ink)]"
                      : "border-transparent text-[var(--c1-muted)] hover:text-[var(--c1-ink)]"
                  }`}
                >
                  <span className="c1-mono text-[10px] text-[var(--c1-accent)]">{String(i + 1).padStart(2, "0")}</span>
                  <span>{t.label}</span>
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>

      {/* Tab Body */}
      <div className="pt-1">
        <C1TabBody tab={tab} d={d} ratings={ratings} />
      </div>

      {/* Colophon footer for this guide */}
      <div className="c1-mono flex flex-wrap items-center justify-between gap-2 border-t border-[var(--c1-rule)] pt-4 text-[11px] text-[var(--c1-muted)]">
        <span>Last checked {d.lastVerified} · Sample data</span>
        <Link href={conceptComparePath(1, d.slug, d.slug === "rome" ? "london" : "rome")} className="text-[var(--c1-accent)] underline">
          Compare {d.name} vs {d.slug === "rome" ? "London" : "Rome"} →
        </Link>
      </div>
    </C1DeskLayout>
  );
}
