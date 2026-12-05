import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import type { Destination, TabKey } from "@/lib/types";
import { TABS } from "@/lib/types";
import {
  ancestry,
  bestMonths,
  children,
  continentOf,
  descendants,
  destinations,
  getDestination,
  guidePath,
  isFullGuide,
} from "@/lib/content";
import { summarize } from "@/lib/ratings";
import { allRankings, rankBadge } from "@/lib/rankings";
import { Breadcrumbs, Card, Pill, RankBadge, TabNav } from "@/components/Chrome";
import { KeyFacts } from "@/components/KeyFacts";
import { TabContent } from "@/components/tabs";
import { ChatPanel } from "@/components/ChatPanel";
import { DestinationCard } from "@/components/DestinationCard";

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

function HubPage({ d }: { d: Destination }) {
  const kids = children(d);
  const rankings = allRankings().filter((r) => r.slug === `places-to-visit-in-${d.slug}`);
  const ranked = rankings[0]?.items;
  return (
    <div className="space-y-10">
      <div className="space-y-3">
        <Breadcrumbs d={d} />
        <h1 className="text-4xl md:text-5xl">{d.name}</h1>
        <p className="max-w-3xl text-lg text-muted">{d.summary}</p>
      </div>
      {d.advisory && (
        <div className={`rounded-xl p-4 ${d.advisory.level >= 3 ? "bg-alert-soft" : "bg-sea-soft"}`}>
          <span className="font-semibold">US travel advisory: Level {d.advisory.level}.</span> {d.advisory.summary}{" "}
          <a href={d.advisory.url} className="text-sea underline" target="_blank" rel="noreferrer">
            Details
          </a>
        </div>
      )}
      <Card className="max-w-3xl">
        <h2 className="mb-2 text-2xl">Why go</h2>
        <ul className="space-y-1">
          {d.whyGo.map((w) => (
            <li key={w} className="flex gap-2">
              <span className="text-sea">✓</span>
              {w}
            </li>
          ))}
        </ul>
      </Card>
      {ranked && ranked.length > 1 && (
        <section className="space-y-3">
          <div className="flex items-baseline justify-between gap-3">
            <h2 className="text-2xl">Best places to visit in {d.name}</h2>
            <Link href={`/best/${rankings[0].slug}`} className="text-sm text-sea underline">
              Full ranking
            </Link>
          </div>
          <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-3">
            {ranked.slice(0, 6).map((x, i) => (
              <DestinationCard key={x.destination.slug} d={x.destination} rank={i + 1} />
            ))}
          </div>
        </section>
      )}
      {d.level === "world-region" && (
        <section className="space-y-3">
          <h2 className="text-2xl">Countries</h2>
          <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-4">
            {kids.map((k) => (
              <DestinationCard key={k.slug} d={k} note={`${descendants(k).length} places`} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}

function ComingSoon({ d }: { d: Destination }) {
  const r = summarize(d);
  return (
    <div className="max-w-3xl space-y-6">
      <Breadcrumbs d={d} />
      <h1 className="text-4xl md:text-5xl">{d.name}</h1>
      <p className="text-lg text-muted">{d.summary}</p>
      {r.overall !== null && <p>Overall rating {r.overall.toFixed(1)} from {r.count} reviews.</p>}
      <Card>
        <h2 className="mb-2 text-xl">Why go</h2>
        <ul className="list-disc space-y-1 pl-5">
          {d.whyGo.map((w) => (
            <li key={w}>{w}</li>
          ))}
        </ul>
      </Card>
      <p className="text-muted">
        The full {d.name} guide is on its way. <Pill tone="plain">Coming soon</Pill>
      </p>
      <ChatPanel slug={d.slug} name={d.name} />
    </div>
  );
}

export default async function GuidePage({ params }: { params: Promise<Params> }) {
  const r = resolve((await params).slug);
  if (!r) notFound();
  const { d, tab } = r;

  if (d.level === "world-region" || d.level === "country") return <HubPage d={d} />;
  if (!isFullGuide(d)) return <ComingSoon d={d} />;

  const ratings = summarize(d);
  const badge = rankBadge(d);
  const tabLabel = TABS.find((t) => t.key === tab)?.label;

  return (
    <div className="space-y-6">
      <div className="space-y-3">
        <Breadcrumbs d={d} tabLabel={tab ? tabLabel : undefined} />
        <div className="flex flex-wrap items-center gap-3">
          <h1 className="text-4xl md:text-5xl">{d.name}</h1>
          {badge && <RankBadge {...badge} />}
        </div>
        <p className="max-w-3xl text-lg text-muted">{d.summary}</p>
      </div>

      <KeyFacts
        d={d}
        ratings={ratings}
        bestMonths={bestMonths(d)}
        continent={continentOf(d)}
        reviewsHref={guidePath(d, "reviews")}
      />

      <TabNav d={d} active={tab} />

      <div className="pt-2">
        {tab && <h2 className="mb-6 text-3xl">{tabLabel}</h2>}
        <TabContent tab={tab} d={d} ratings={ratings} />
      </div>

      <p className="pt-6 text-sm text-muted">Last checked {d.lastVerified}.</p>
      <ChatPanel slug={d.slug} name={d.name} />
    </div>
  );
}
