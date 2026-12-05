import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import type { Destination } from "@/lib/types";
import { TABS } from "@/lib/types";
import { ancestry, bestMonths, continentOf, isFullGuide } from "@/lib/content";
import { summarize } from "@/lib/ratings";
import { allRankings, rankBadge } from "@/lib/rankings";
import { SITE_URL } from "@/lib/site";
import { C3FolioMetrics, C3TabBody } from "@/components/concepts/c3/C3GuideViews";
import { C3ConciergeDock } from "@/components/concepts/c3/C3ConciergeDock";
import {
  bookAheadCount,
  conceptComparePath,
  conceptGuidePath,
  conceptSummary,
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
    title: tab ? `${d.name}: ${tabLabel} — Atlas Folio` : `${d.name} folio — Atlas Folio`,
    description: conceptSummary(d),
  };
}

function C3Breadcrumbs({ d, tabLabel }: { d: Destination; tabLabel?: string }) {
  const chain = ancestry(d);
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Atlas", item: `${SITE_URL}/concepts/3` },
      ...chain.map((x, i) => ({
        "@type": "ListItem",
        position: i + 2,
        name: x.name,
        item: `${SITE_URL}${conceptGuidePath(3, x)}`,
      })),
    ],
  };

  return (
    <nav aria-label="Breadcrumb" className="c3-mono text-[11px] uppercase tracking-wider text-[var(--c3-muted)]">
      <ol className="flex flex-wrap items-center gap-1.5">
        <li>
          <Link href="/concepts/3" className="hover:text-[var(--c3-accent)]">
            Atlas
          </Link>
        </li>
        {chain.map((x, i) => (
          <li key={x.slug} className="flex items-center gap-1.5">
            <span aria-hidden>/</span>
            {i === chain.length - 1 && !tabLabel ? (
              <span aria-current="page" className="text-[var(--c3-ink)]">
                {x.name}
              </span>
            ) : (
              <Link href={conceptGuidePath(3, x)} className="hover:text-[var(--c3-accent)]">
                {x.name}
              </Link>
            )}
          </li>
        ))}
        {tabLabel && (
          <li className="flex items-center gap-1.5">
            <span aria-hidden>/</span>
            <span aria-current="page" className="text-[var(--c3-accent)]">
              {tabLabel}
            </span>
          </li>
        )}
      </ol>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
    </nav>
  );
}

function C3ItalyMap({ ranked }: { ranked: { destination: Destination; score: number }[] }) {
  // Coordinate-accurate Italy schematic (lng 10.5..15.5, lat 46.2..40.0)
  const proj = (lat: number, lng: number) => ({
    x: 42 + ((lng - 10.5) / (15.5 - 10.5)) * 226,
    y: 26 + ((46.2 - lat) / (46.2 - 40.0)) * 218,
  });
  const venice = proj(45.4408, 12.3155);
  const florence = proj(43.7696, 11.2558);
  const rome = proj(41.9028, 12.4964);
  const amalfi = proj(40.634, 14.6027);

  return (
    <div className="rounded-2xl border border-[var(--c3-border)] bg-[var(--c3-surface)] p-4">
      <div className="c3-mono mb-2 text-[10px] uppercase tracking-wider text-[var(--c3-muted)]">
        Italy corridor · Geographic coordinates
      </div>
      <svg viewBox="0 0 310 268" className="mx-auto h-auto w-full max-w-[310px]" role="img" aria-label="Map of Italy showing Venice, Florence, Rome and Amalfi Coast">
        {[65, 135, 205].map((y) => (
          <line key={y} x1="16" y1={y} x2="294" y2={y} stroke="var(--c3-border)" strokeWidth="0.7" />
        ))}
        {/* High-speed rail spine */}
        <polyline
          points={`${venice.x},${venice.y} ${florence.x},${florence.y} ${rome.x},${rome.y}`}
          fill="none"
          stroke="var(--c3-accent)"
          strokeWidth="2.2"
        />
        <line
          x1={rome.x}
          y1={rome.y}
          x2={amalfi.x}
          y2={amalfi.y}
          stroke="var(--c3-brass)"
          strokeWidth="1.6"
          strokeDasharray="4 4"
        />
        <text x={(florence.x + rome.x) / 2 + 12} y={(florence.y + rome.y) / 2 - 2} fontSize="9" fill="var(--c3-accent)" className="c3-mono">
          1h 30m rail
        </text>

        {ranked.map(({ destination: d }) => {
          const pos = proj(d.coordinates.lat, d.coordinates.lng);
          const full = isFullGuide(d);
          return (
            <g key={d.slug}>
              {full && <circle cx={pos.x} cy={pos.y} r="12" fill="var(--c3-accent)" fillOpacity="0.16" />}
              <circle
                cx={pos.x}
                cy={pos.y}
                r={full ? 6 : 4.5}
                fill={full ? "var(--c3-accent)" : "var(--c3-surface)"}
                stroke="var(--c3-accent)"
                strokeWidth="2"
              />
              <text
                x={pos.x + (d.slug === "amalfi-coast" ? -10 : 10)}
                y={pos.y + (d.slug === "amalfi-coast" ? 16 : 4)}
                textAnchor={d.slug === "amalfi-coast" ? "end" : "start"}
                fontSize="11"
                fontWeight={full ? "600" : "500"}
                fill="var(--c3-ink)"
              >
                {d.name}
              </text>
            </g>
          );
        })}
      </svg>
    </div>
  );
}

export default async function Concept3GuidePage({ params }: { params: Promise<Params> }) {
  const r = resolveConceptGuide((await params).slug);
  if (!r) notFound();
  const { d, tab } = r;

  // Hub Page (Italy, Europe, UK, etc.)
  if (d.level === "world-region" || d.level === "country") {
    const ranking = allRankings().find((x) => x.slug === `places-to-visit-in-${d.slug}`);
    const ranked = ranking?.items ?? [];

    return (
      <div className="space-y-8">
        <header className="space-y-3 border-b border-[var(--c3-border)] pb-6">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <C3Breadcrumbs d={d} />
            <span className="c3-mono text-[11px] text-[var(--c3-muted)]">{formatCoords(d)}</span>
          </div>
          <h1 className="c3-serif text-4xl font-normal sm:text-5xl">{d.name}</h1>
          <p className="max-w-2xl text-base leading-relaxed text-[var(--c3-muted)]">{conceptSummary(d)}</p>
        </header>

        <div className={`grid gap-6 ${d.slug === "italy" ? "lg:grid-cols-[330px_1fr]" : ""} lg:items-start`}>
          {d.slug === "italy" && <C3ItalyMap ranked={ranked} />}

          <div className="space-y-5">
            {d.advisory && (
              <div className="rounded-xl border border-[var(--c3-accent)]/30 bg-[var(--c3-accent-soft)]/50 p-4 text-sm">
                <span className="c3-mono text-xs font-semibold uppercase text-[var(--c3-accent-ink)]">
                  US Advisory Level {d.advisory.level}
                </span>{" "}
                · {d.advisory.summary}{" "}
                <a href={d.advisory.url} target="_blank" rel="noreferrer" className="text-xs font-medium text-[var(--c3-accent)] underline">
                  Official details
                </a>
              </div>
            )}

            <section className="space-y-3">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <h2 className="c3-serif text-2xl font-medium">Places in {d.name}, ranked</h2>
                <Link href={conceptComparePath(3, "rome", "london")} className="c3-mono text-xs text-[var(--c3-accent)] underline">
                  Rome vs London →
                </Link>
              </div>
              <div className="space-y-3">
                {ranked.map((item, i) => {
                  const dest = item.destination;
                  const full = isFullGuide(dest);
                  const ahead = full ? bookAheadCount(dest) : 0;
                  return (
                    <article
                      key={dest.slug}
                      className="flex flex-col justify-between gap-3 rounded-xl border border-[var(--c3-border)] bg-[var(--c3-surface)] p-4 sm:flex-row sm:items-center"
                    >
                      <div className="space-y-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="c3-mono text-xs font-semibold text-[var(--c3-accent)]">0{i + 1}</span>
                          <h3 className="c3-serif text-xl font-medium">
                            <Link href={conceptGuidePath(3, dest)} className="hover:text-[var(--c3-accent)]">
                              {dest.name}
                            </Link>
                          </h3>
                          <span className="c3-mono rounded-full bg-[var(--c3-well)] px-2 py-0.5 text-[10px]">
                            Rating {item.score.toFixed(1)}
                          </span>
                          <span
                            className={`c3-mono rounded-full px-2 py-0.5 text-[10px] ${
                              full
                                ? "bg-[var(--c3-sage-soft)] text-[var(--c3-sage)]"
                                : "bg-[var(--c3-well)] text-[var(--c3-muted)]"
                            }`}
                          >
                            {full ? `${ahead} timed sights` : "Preview folio"}
                          </span>
                        </div>
                        <p className="text-xs leading-relaxed text-[var(--c3-muted)]">{conceptSummary(dest)}</p>
                      </div>
                      <Link
                        href={conceptGuidePath(3, dest)}
                        className="shrink-0 rounded-full border border-[var(--c3-accent)] px-4 py-1.5 text-center text-xs font-medium text-[var(--c3-accent)] hover:bg-[var(--c3-accent)] hover:text-white"
                      >
                        {full ? "Open folio →" : "Preview →"}
                      </Link>
                    </article>
                  );
                })}
              </div>
            </section>
          </div>
        </div>

        <C3ConciergeDock
          destinationSlug={d.slug}
          destinationName={d.name}
          stepTitle={`${d.name} country hub`}
          visitedSteps={[`${d.name} Hub`]}
          starters={[
            `How many days do I need to combine Rome and Florence?`,
            `Which city in ${d.name} makes the best base for a first visit?`,
            `Sketch a 7-day Rome + Florence + Amalfi Coast route with transfers handled`,
          ]}
        />
      </div>
    );
  }

  // Coming soon city
  if (!isFullGuide(d)) {
    const ratings = summarize(d);
    return (
      <div className="max-w-3xl space-y-6">
        <C3Breadcrumbs d={d} />
        <div className="flex flex-wrap items-baseline gap-3">
          <h1 className="c3-serif text-4xl font-normal sm:text-5xl">{d.name}</h1>
          <span className="c3-mono rounded-full bg-[var(--c3-well)] px-3 py-0.5 text-xs text-[var(--c3-muted)]">
            Full folio coming soon
          </span>
        </div>
        <p className="text-base text-[var(--c3-muted)]">{conceptSummary(d)}</p>
        {ratings.overall && (
          <p className="c3-mono text-xs text-[var(--c3-muted)]">Preliminary sample rating: {ratings.overall.toFixed(1)}/5</p>
        )}
        <div className="rounded-xl border border-[var(--c3-border)] bg-[var(--c3-surface)] p-5">
          <h2 className="c3-serif text-xl font-medium">Why go</h2>
          <ul className="mt-2.5 space-y-1.5 text-sm">
            {d.whyGo.map((w) => (
              <li key={w}>— {w}</li>
            ))}
          </ul>
        </div>
        <C3ConciergeDock
          destinationSlug={d.slug}
          destinationName={d.name}
          stepTitle="Preview"
          visitedSteps={[d.name]}
          starters={[`How should I pair ${d.name} with Rome?`, `How many days do I need in ${d.name}?`]}
        />
      </div>
    );
  }

  // Full City Folio (Rome / London)
  const ratings = summarize(d);
  const badge = rankBadge(d);
  const tabMeta = TABS.find((t) => t.key === tab)!;
  const tabIndex = TABS.findIndex((t) => t.key === tab) + 1;
  const quick = tabQuickAnswer(d, tab);

  return (
    <div className="space-y-6">
      <header className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <C3Breadcrumbs d={d} tabLabel={tab ? tabMeta.label : undefined} />
          <span className="c3-mono text-[11px] text-[var(--c3-muted)]">{formatCoords(d)}</span>
        </div>
        <div className="flex flex-wrap items-baseline gap-3">
          <h1 className="c3-serif text-4xl font-normal leading-tight sm:text-5xl">
            {tab ? `${d.name}: ${tabMeta.label}` : d.name}
          </h1>
          {badge && (
            <span className="c3-mono rounded-full bg-[var(--c3-brass-soft)] px-3 py-0.5 text-xs font-medium text-[var(--c3-brass)]">
              #{badge.rank} {badge.label}
            </span>
          )}
        </div>

        {/* Decision Summary Card right at the top for Google arrivals */}
        <div className="rounded-xl border border-[var(--c3-accent)]/30 bg-[var(--c3-surface)] p-4">
          <div className="c3-mono text-[10px] uppercase tracking-widest text-[var(--c3-accent)]">
            Decision {String(tabIndex).padStart(2, "0")} of {TABS.length} · {tabMeta.label}
          </div>
          <p className="c3-serif mt-1 text-xl font-medium leading-snug text-[var(--c3-ink)]">{quick.lead}</p>
          <p className="mt-1 text-sm text-[var(--c3-muted)]">{quick.detail}</p>
        </div>
      </header>

      <C3FolioMetrics
        d={d}
        ratings={ratings}
        continent={continentOf(d)}
        reviewsHref={conceptGuidePath(3, d, "reviews")}
      />

      {/* Sequential Wayfinding Step Rail (real SEO Links) */}
      <nav aria-label={`${d.name} decision sequence`} className="-mx-4 overflow-x-auto px-4 sm:mx-0 sm:px-0">
        <ol className="no-scrollbar flex gap-1.5 border-y border-[var(--c3-border)] py-2">
          {TABS.map((t, i) => {
            const on = t.key === tab;
            return (
              <li key={t.key} className="shrink-0">
                <Link
                  href={conceptGuidePath(3, d, t.key)}
                  aria-current={on ? "page" : undefined}
                  className={`flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs whitespace-nowrap transition-colors ${
                    on
                      ? "bg-[var(--c3-accent)] font-medium text-white"
                      : "text-[var(--c3-muted)] hover:bg-[var(--c3-surface)] hover:text-[var(--c3-ink)]"
                  }`}
                >
                  <span className={`c3-mono text-[10px] ${on ? "text-white/80" : "text-[var(--c3-accent)]"}`}>
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  <span>{t.label}</span>
                </Link>
              </li>
            );
          })}
        </ol>
      </nav>

      <C3TabBody tab={tab} d={d} ratings={ratings} />

      <div className="c3-mono flex flex-wrap items-center justify-between gap-2 border-t border-[var(--c3-border)] pt-4 text-[11px] text-[var(--c3-muted)]">
        <span>Last verified {d.lastVerified} · Sample folio · Best window: {bestMonths(d)}</span>
        <Link href={conceptComparePath(3, "rome", "london")} className="text-[var(--c3-accent)] underline">
          Compare Rome vs London →
        </Link>
      </div>

      <C3ConciergeDock
        destinationSlug={d.slug}
        destinationName={d.name}
        stepTitle={`${String(tabIndex).padStart(2, "0")} · ${tabMeta.label}`}
        visitedSteps={[d.name, tabMeta.label]}
        starters={tabStarters(d, tab)}
      />
    </div>
  );
}
