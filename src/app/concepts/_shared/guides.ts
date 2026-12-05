// Server-side lookups shared by the three directions. Mirrors the live guide
// route so each direction keeps one URL per tab.

import type { Metadata } from "next";
import type { Destination, Place, TabKey } from "@/lib/types";
import { TABS } from "@/lib/types";
import { ancestry, children, destinations, guidePath, isFullGuide, placesFor } from "@/app/concepts/_shared/content";
import { placePairPath } from "@/lib/compare";
import { SITE_URL } from "@/lib/site";

const TAB_KEYS = TABS.map((t) => t.key).filter(Boolean) as string[];

export type GuideParams = { slug: string[] };

export function resolveGuide(segments: string[]): { d: Destination; tab: TabKey } | null {
  let tab: TabKey = "";
  let path = segments;
  if (TAB_KEYS.includes(segments[segments.length - 1])) {
    tab = segments[segments.length - 1] as TabKey;
    path = segments.slice(0, -1);
  }
  const d = destinations.find((x) => x.slug === (path[path.length - 1] ?? ""));
  if (!d) return null;
  if (ancestry(d).map((x) => x.slug).join("/") !== path.join("/")) return null;
  if (tab && !isFullGuide(d)) return null;
  return { d, tab };
}

export function guideParams(): GuideParams[] {
  const out: GuideParams[] = [];
  for (const d of destinations) {
    const base = ancestry(d).map((x) => x.slug);
    out.push({ slug: base });
    if (isFullGuide(d)) for (const k of TAB_KEYS) out.push({ slug: [...base, k] });
  }
  return out;
}

export const tabLabel = (tab: TabKey) => TABS.find((t) => t.key === tab)?.label ?? "Overview";

/** Concept pages point their canonical at the live URL and stay out of the index. */
export function guideMetadata(d: Destination, tab: TabKey): Metadata {
  const title = tab ? `${d.name}: ${tabLabel(tab)}` : `${d.name} travel guide`;
  return {
    title,
    description: d.summary,
    alternates: { canonical: guidePath(d, tab) },
    robots: { index: false, follow: false },
  };
}

export const fullGuides = () => destinations.filter(isFullGuide);
export const visitable = () => destinations.filter((d) => d.level === "city" || d.level === "region");

/** The comparison each direction builds: full guides only, one canonical order. */
export function fullPairs(): [Destination, Destination][] {
  const full = fullGuides();
  const out: [Destination, Destination][] = [];
  for (let i = 0; i < full.length; i++) for (let j = i + 1; j < full.length; j++) out.push([full[i], full[j]]);
  return out;
}

export function resolveFullPair(pair: string): [Destination, Destination] | null {
  return fullPairs().find(([a, b]) => `${a.slug}-vs-${b.slug}` === pair) ?? null;
}

export function pairMetadata(a: Destination, b: Destination): Metadata {
  return {
    title: `${a.name} vs ${b.name}: which is better for your trip?`,
    description: `${a.name} or ${b.name}? A friendly comparison: when to go, what you'll do, what it costs and who each suits.`,
    alternates: { canonical: placePairPath(a.slug, b.slug) },
    robots: { index: false, follow: false },
  };
}

/** Places that need a booking before the trip, soonest deadline last. */
export function bookAhead(slug: string): Place[] {
  return placesFor(slug).filter((p) => p.bookAhead);
}

/** BreadcrumbList structured data, pointing at the live URLs. */
export function crumbsJsonLd(d: Destination, siteUrl: string = SITE_URL): string {
  return JSON.stringify({
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: ancestry(d).map((x, i) => ({ "@type": "ListItem", position: i + 1, name: x.name, item: `${siteUrl}${guidePath(x)}` })),
  });
}

/** A starter question for the chat, per tab. */
export const TAB_QUESTION: Record<TabKey, (name: string) => string> = {
  "": (n) => `Is ${n} right for us?`,
  "when-to-go": (n) => `When should we go to ${n}?`,
  "things-to-do": (n) => `What should we do in ${n}?`,
  events: (n) => `What's on in ${n} when we visit?`,
  "where-to-stay": (n) => `Where should we stay in ${n}?`,
  food: (n) => `What should we eat in ${n}?`,
  "getting-around": (n) => `How should we get around ${n}?`,
  costs: (n) => `What will ${n} cost us?`,
  safety: (n) => `Is ${n} safe for us?`,
  reviews: (n) => `What do travelers like us say about ${n}?`,
};

/** The places under a hub, in the order the hub itself lists them. Editorial order, not a ranking. */
export function hubChildren(d: Destination): Destination[] {
  const listed = (d.topDestinations ?? []).flatMap((slug) => destinations.filter((x) => x.slug === slug));
  return listed.length ? listed : children(d);
}

/** Other guides under the same parent, full guides first. */
export function siblings(d: Destination): Destination[] {
  return destinations.filter((x) => x.parent === d.parent && x.slug !== d.slug).sort((a, b) => Number(isFullGuide(b)) - Number(isFullGuide(a)));
}

/** Countries with the places we cover in each, for an index of every guide. */
export function atlas(): { country: Destination; places: Destination[] }[] {
  return destinations.filter((d) => d.level === "country").map((country) => ({ country, places: hubChildren(country) }));
}
