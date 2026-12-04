import type { Destination, Place } from "./types";
import { rome } from "@/content/destinations/rome";
import { london } from "@/content/destinations/london";
import { hubs } from "@/content/destinations/hubs";
import { places } from "@/content/places";

export const destinations: Destination[] = [...hubs, rome, london];

const bySlug = new Map(destinations.map((d) => [d.slug, d]));

export function getDestination(slug: string): Destination | undefined {
  return bySlug.get(slug);
}

/** Root first, the destination itself last. */
export function ancestry(d: Destination): Destination[] {
  const chain: Destination[] = [d];
  let cur = d;
  while (cur.parent) {
    const p = bySlug.get(cur.parent);
    if (!p) break;
    chain.unshift(p);
    cur = p;
  }
  return chain;
}

export function guidePath(d: Destination, tab = ""): string {
  const base = "/guides/" + ancestry(d).map((x) => x.slug).join("/");
  return tab ? `${base}/${tab}` : base;
}

export function children(d: Destination): Destination[] {
  return destinations.filter((x) => x.parent === d.slug || x.alsoIn?.includes(d.slug));
}

/** Every city or region under a hub, at any depth. */
export function descendants(d: Destination): Destination[] {
  const out: Destination[] = [];
  for (const c of children(d)) {
    out.push(c, ...descendants(c));
  }
  return out;
}

/** A guide is "full" when it has the data to fill the tabs. */
export function isFullGuide(d: Destination): boolean {
  return Boolean(d.ease && d.months && d.budget);
}

export function placesFor(slug: string): Place[] {
  return places.filter((p) => p.destination === slug);
}

export function placeById(id: string): Place | undefined {
  return places.find((p) => p.id === id);
}

export function continentOf(d: Destination): string {
  const root = ancestry(d)[0];
  return root.slug === "europe" ? "europe" : root.slug;
}

export const MONTH_NAMES = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
export const MONTH_LONG = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
];

/** "Apr to Jun, Sep to Oct" style summary of the months rated 5 (or 4 if none). */
export function bestMonths(d: Destination): string {
  if (!d.months) return "Any time";
  const top = Math.max(...d.months.map((m) => m.rating));
  const good = d.months.map((m) => m.rating >= top);
  const ranges: string[] = [];
  let start = -1;
  for (let i = 0; i <= 12; i++) {
    if (i < 12 && good[i]) {
      if (start < 0) start = i;
    } else if (start >= 0) {
      ranges.push(start === i - 1 ? MONTH_NAMES[start] : `${MONTH_NAMES[start]} to ${MONTH_NAMES[i - 1]}`);
      start = -1;
    }
  }
  return ranges.join(", ");
}
