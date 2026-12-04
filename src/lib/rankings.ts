import type { Destination, TravelerType } from "./types";
import { TRAVELER_TYPE_LABELS } from "./types";
import { ancestry, destinations, descendants, getDestination, MONTH_LONG } from "./content";
import { summarize } from "./ratings";

export interface Ranking {
  slug: string;
  title: string;
  /** Short label used in the badge, e.g. "place to visit in Italy". */
  badge: string;
  intro: string;
  items: { destination: Destination; score: number; note?: string }[];
}

const places = () => destinations.filter((d) => d.level === "city" || d.level === "region");

function byOverall(list: Destination[]) {
  return list
    .map((d) => ({ destination: d, score: summarize(d).overall ?? 0, n: summarize(d).count }))
    .filter((x) => x.score > 0)
    .sort((a, b) => b.score - a.score || b.n - a.n)
    .map(({ destination, score }) => ({ destination, score }));
}

function inHub(hubSlug: string): Ranking | null {
  const hub = getDestination(hubSlug);
  if (!hub) return null;
  const items = byOverall(descendants(hub).filter((d) => d.level === "city" || d.level === "region"));
  if (items.length < 2) return null;
  return {
    slug: `places-to-visit-in-${hub.slug}`,
    title: `Best places to visit in ${hub.name}`,
    badge: `place to visit in ${hub.name}`,
    intro: `Ranked by overall rating from expert and traveler reviews.`,
    items,
  };
}

function forTraveler(type: TravelerType): Ranking {
  const items = places()
    .map((d) => ({ destination: d, score: d.travelerFit?.[type] ?? 0 }))
    .filter((x) => x.score > 0)
    .sort((a, b) => b.score - a.score || (summarize(b.destination).overall ?? 0) - (summarize(a.destination).overall ?? 0));
  const label = TRAVELER_TYPE_LABELS[type].toLowerCase();
  return {
    slug: `for-${type}`,
    title: `Best places for ${label}`,
    badge: `pick for ${label}`,
    intro: `Ranked by how well each place fits ${label}, then by overall rating.`,
    items,
  };
}

function forMonth(m: number): Ranking {
  const items = places()
    .filter((d) => d.months)
    .map((d) => ({ destination: d, score: d.months![m].rating, note: d.months![m].note }))
    .sort((a, b) => b.score - a.score || (summarize(b.destination).overall ?? 0) - (summarize(a.destination).overall ?? 0));
  return {
    slug: `in-${MONTH_LONG[m].toLowerCase()}`,
    title: `Best places to go in ${MONTH_LONG[m]}`,
    badge: `place to go in ${MONTH_LONG[m]}`,
    intro: `Ranked by weather, crowds and prices in ${MONTH_LONG[m]}.`,
    items,
  };
}

export function allRankings(): Ranking[] {
  const hubs = destinations.filter((d) => d.level === "world-region" || d.level === "country");
  const out: Ranking[] = [];
  for (const h of hubs) {
    const r = inHub(h.slug);
    if (r) out.push(r);
  }
  out.push(forTraveler("first-trip-abroad"), forTraveler("couple"), forTraveler("young-kids"));
  for (let m = 0; m < 12; m++) out.push(forMonth(m));
  return out.filter((r) => r.items.length > 1);
}

export function getRanking(slug: string): Ranking | undefined {
  return allRankings().find((r) => r.slug === slug);
}

/** The best badge a destination earns, checking its nearest hub first. */
export function rankBadge(d: Destination): { rank: number; label: string; href: string } | null {
  const hubs = ancestry(d).slice(0, -1).reverse();
  for (const hub of hubs) {
    const r = inHub(hub.slug);
    if (!r) continue;
    const i = r.items.findIndex((x) => x.destination.slug === d.slug);
    if (i === 0 || (i > 0 && i < 3 && r.items.length >= 5)) {
      return { rank: i + 1, label: r.badge, href: `/best/${r.slug}` };
    }
  }
  return null;
}
