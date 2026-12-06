import type { Destination, Neighborhood } from "./types";
import { destinations, getDestination, isFullGuide } from "./content";

// Comparisons: place vs place (cities and regions) and neighborhood vs neighborhood
// (in the same city or across cities). Pair URLs are static for SEO:
//   /compare/rome-vs-london
//   /compare/neighborhoods/rome-monti-vs-london-shoreditch

export const SEP = "-vs-";

/** Places that can be compared: cities and regions. Full guides first. */
export function comparablePlaces(): Destination[] {
  return destinations
    .filter((d) => d.level === "city" || d.level === "region")
    .sort((a, b) => Number(isFullGuide(b)) - Number(isFullGuide(a)) || a.name.localeCompare(b.name));
}

export function placePairPath(a: string, b: string): string {
  return `/compare/${a}${SEP}${b}`;
}

export function parsePair(pair: string): [string, string] | null {
  const i = pair.indexOf(SEP);
  if (i < 1) return null;
  const a = pair.slice(0, i);
  const b = pair.slice(i + SEP.length);
  return a && b && a !== b ? [a, b] : null;
}

export function placePairs(): [string, string][] {
  const list = comparablePlaces().map((d) => d.slug);
  const out: [string, string][] = [];
  // Every pair once, in a stable order (full guides first).
  for (let i = 0; i < list.length; i++) for (let j = i + 1; j < list.length; j++) out.push([list[i], list[j]]);
  return out;
}

/** A pair in the one order its page is published under, whichever way round it was asked for. */
export function canonicalPair(a: string, b: string): [string, string] {
  return placePairs().find(([x, y]) => (x === a && y === b) || (x === b && y === a)) ?? [a, b];
}

export function canonicalPlacePath(a: string, b: string): string {
  return placePairPath(...canonicalPair(a, b));
}

/** A link to a pair's page, named in the same order as the page's own title. */
export function pairLink(a: string, b: string): { href: string; title: string } {
  const [x, y] = canonicalPair(a, b);
  return { href: placePairPath(x, y), title: `${getDestination(x)?.name ?? x} or ${getDestination(y)?.name ?? y}?` };
}

export function resolvePlacePair(pair: string): [Destination, Destination] | null {
  const p = parsePair(pair);
  if (!p) return null;
  const a = getDestination(p[0]);
  const b = getDestination(p[1]);
  const ok = (d?: Destination) => d && (d.level === "city" || d.level === "region");
  return ok(a) && ok(b) ? [a!, b!] : null;
}

export const slugify = (s: string) =>
  s.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

export interface HoodRef {
  key: string;
  city: Destination;
  hood: Neighborhood;
}

export function allNeighborhoods(): HoodRef[] {
  return destinations.flatMap((city) =>
    (city.neighborhoods ?? []).map((hood) => ({ key: `${city.slug}-${slugify(hood.name)}`, city, hood })),
  );
}

export function getHood(key: string): HoodRef | undefined {
  return allNeighborhoods().find((h) => h.key === key);
}

export function hoodPairPath(a: string, b: string): string {
  return `/compare/neighborhoods/${a}${SEP}${b}`;
}

export function hoodPairs(): [string, string][] {
  const keys = allNeighborhoods().map((h) => h.key);
  const out: [string, string][] = [];
  for (let i = 0; i < keys.length; i++) for (let j = i + 1; j < keys.length; j++) out.push([keys[i], keys[j]]);
  return out;
}

export function resolveHoodPair(pair: string): [HoodRef, HoodRef] | null {
  const p = parsePair(pair);
  if (!p) return null;
  const a = getHood(p[0]);
  const b = getHood(p[1]);
  return a && b ? [a, b] : null;
}
