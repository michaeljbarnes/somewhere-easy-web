// Server-side lookups shared by the three directions. Mirrors the live guide
// route so each direction keeps one URL per tab.

import type { Metadata } from "next";
import type { Destination, Place, TabKey } from "@/lib/types";
import { TABS } from "@/lib/types";
import { ancestry, destinations, guidePath, isFullGuide, placesFor } from "@/lib/content";
import { placePairPath } from "@/lib/compare";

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
    description: `Compare ${a.name} and ${b.name} side by side: ease, best months, costs, flight time and who each suits.`,
    alternates: { canonical: placePairPath(a.slug, b.slug) },
    robots: { index: false, follow: false },
  };
}

/** Places that need a booking before the trip, soonest deadline last. */
export function bookAhead(slug: string): Place[] {
  return placesFor(slug).filter((p) => p.bookAhead);
}
