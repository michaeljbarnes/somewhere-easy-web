import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import type { Destination } from "@/lib/types";
import { TABS } from "@/lib/types";
import { ancestry, continentOf, isFullGuide } from "@/lib/content";
import { summarize } from "@/lib/ratings";
import { allRankings, rankBadge } from "@/lib/rankings";
import { SITE_URL } from "@/lib/site";
import { C2LensBar } from "@/components/concepts/c2/C2Shell";
import { C2PersonalVerdict, C2TabContent } from "@/components/concepts/c2/C2GuideViews";
import { C2HubClient } from "@/components/concepts/c2/C2HubClient";
import {
  conceptGuidePath,
  conceptSummary,
  generateConceptGuideParams,
  resolveConceptGuide,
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
    title: tab ? `${d.name}: ${tabLabel} — The Trip Brief` : `${d.name} guide — The Trip Brief`,
    description: conceptSummary(d),
  };
}

function C2Breadcrumbs({ d, tabLabel }: { d: Destination; tabLabel?: string }) {
  const chain = ancestry(d);
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: `${SITE_URL}/concepts/2` },
      ...chain.map((x, i) => ({
        "@type": "ListItem",
        position: i + 2,
        name: x.name,
        item: `${SITE_URL}${conceptGuidePath(2, x)}`,
      })),
    ],
  };

  return (
    <nav aria-label="Breadcrumb" className="text-xs text-[var(--c2-muted)]">
      <ol className="flex flex-wrap items-center gap-1.5">
        <li>
          <Link href="/concepts/2" className="hover:text-[var(--c2-accent)]">
            Home
          </Link>
        </li>
        {chain.map((x, i) => (
          <li key={x.slug} className="flex items-center gap-1.5">
            <span aria-hidden>/</span>
            {i === chain.length - 1 && !tabLabel ? (
              <span aria-current="page" className="font-medium text-[var(--c2-ink)]">
                {x.name}
              </span>
            ) : (
              <Link href={conceptGuidePath(2, x)} className="hover:text-[var(--c2-accent)]">
                {x.name}
              </Link>
            )}
          </li>
        ))}
        {tabLabel && (
          <li className="flex items-center gap-1.5">
            <span aria-hidden>/</span>
            <span aria-current="page" className="font-medium text-[var(--c2-accent-ink)]">
              {tabLabel}
            </span>
          </li>
        )}
      </ol>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
    </nav>
  );
}

export default async function Concept2GuidePage({ params }: { params: Promise<Params> }) {
  const r = resolveConceptGuide((await params).slug);
  if (!r) notFound();
  const { d, tab } = r;

  // Hub (Europe, Italy, UK, etc.)
  if (d.level === "world-region" || d.level === "country") {
    const ranking = allRankings().find((x) => x.slug === `places-to-visit-in-${d.slug}`);
    return (
      <div className="space-y-6">
        <header className="space-y-2.5">
          <C2Breadcrumbs d={d} />
          <h1 className="c2-editorial text-4xl sm:text-5xl">{d.name}</h1>
          <p className="max-w-2xl text-base text-[var(--c2-muted)]">{conceptSummary(d)}</p>
        </header>
        {d.advisory && (
          <div className="rounded-2xl border border-[var(--c2-border)] bg-[var(--c2-surface)] p-4 text-xs text-[var(--c2-muted)]">
            <strong className="text-[var(--c2-ink)]">US Advisory Level {d.advisory.level}:</strong> {d.advisory.summary}{" "}
            <a href={d.advisory.url} target="_blank" rel="noreferrer" className="font-semibold text-[var(--c2-accent)] underline">
              Details ({d.advisory.asOf})
            </a>
          </div>
        )}
        <C2HubClient hub={d} ranked={ranking?.items ?? []} />
      </div>
    );
  }

  // Coming soon
  if (!isFullGuide(d)) {
    const ratings = summarize(d);
    return (
      <div className="max-w-3xl space-y-5">
        <C2Breadcrumbs d={d} />
        <div className="flex flex-wrap items-center gap-3">
          <h1 className="c2-editorial text-4xl sm:text-5xl">{d.name}</h1>
          <span className="rounded-full bg-[var(--c2-well)] px-3 py-1 text-xs font-medium text-[var(--c2-muted)]">
            Full guide coming soon
          </span>
        </div>
        <p className="text-base text-[var(--c2-muted)]">{conceptSummary(d)}</p>
        {ratings.overall && (
          <p className="text-sm font-medium">Sample rating: {ratings.overall.toFixed(1)}/5</p>
        )}
        <div className="rounded-2xl border border-[var(--c2-border)] bg-[var(--c2-surface)] p-5">
          <h2 className="text-lg font-semibold">Why go</h2>
          <ul className="mt-2 space-y-1.5 text-sm">
            {d.whyGo.map((w) => (
              <li key={w} className="flex gap-2">
                <span className="font-bold text-[var(--c2-accent)]">✓</span>
                <span>{w}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    );
  }

  const ratings = summarize(d);
  const badge = rankBadge(d);
  const tabLabel = TABS.find((t) => t.key === tab)?.label ?? "Overview";

  return (
    <div className="space-y-6">
      <header className="space-y-2.5">
        <C2Breadcrumbs d={d} tabLabel={tab ? tabLabel : undefined} />
        <div className="flex flex-wrap items-center gap-3">
          <h1 className="c2-editorial text-4xl leading-tight sm:text-5xl">
            {tab ? `${d.name}: ${tabLabel}` : d.name}
          </h1>
          {badge && (
            <span className="rounded-full bg-[var(--c2-amber-soft)] px-3 py-1 text-xs font-semibold text-[var(--c2-amber)]">
              #{badge.rank} {badge.label}
            </span>
          )}
        </div>
        <p className="max-w-3xl text-base text-[var(--c2-muted)]">{conceptSummary(d)}</p>
      </header>

      {/* Compact Trip Profile Bar right on every spoke tab so Google arrivals tailor instantly */}
      <C2LensBar localCurrency={d.currency} compact />

      {/* Live Trip-Brief Fit Verdict + 5 Metric Tiles */}
      <C2PersonalVerdict d={d} ratings={ratings} continent={continentOf(d)} tab={tab} />

      {/* Real SEO Pill Tab Navigation */}
      <nav aria-label={`${d.name} guide tabs`} className="-mx-4 overflow-x-auto px-4 sm:mx-0 sm:px-0">
        <ul className="no-scrollbar flex gap-1.5 pb-1">
          {TABS.map((t) => {
            const on = t.key === tab;
            return (
              <li key={t.key} className="shrink-0">
                <Link
                  href={conceptGuidePath(2, d, t.key)}
                  aria-current={on ? "page" : undefined}
                  className={`block rounded-full px-3.5 py-2 text-xs font-semibold whitespace-nowrap transition-colors sm:text-sm ${
                    on
                      ? "bg-[var(--c2-ink)] text-white"
                      : "border border-[var(--c2-border)] bg-[var(--c2-surface)] text-[var(--c2-muted)] hover:border-[var(--c2-accent)] hover:text-[var(--c2-ink)]"
                  }`}
                >
                  {t.label}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>

      {/* Tab Body */}
      <C2TabContent tab={tab} d={d} ratings={ratings} />

      <p className="pt-4 text-xs text-[var(--c2-muted)]">Last checked {d.lastVerified} · Sample content.</p>
    </div>
  );
}
