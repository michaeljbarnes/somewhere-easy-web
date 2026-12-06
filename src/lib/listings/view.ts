import { MONTH_LONG } from "@/lib/content";
import { joinList } from "@/lib/editorial";
import type { MapLine, MapPin, MapShape } from "@/components/map/types";
import { isOpenAt } from "./hours";
import { listingPath } from "./paths";
import { CATEGORIES, priceSigns, priceWords, typeOf } from "./taxonomy";
import type { Listing, MapArea, MapRoute } from "./types";

// How a listing is put into words and onto the map. Pages and the map share
// these, so a listing reads the same wherever it shows up.

export type AreaNames = Map<string, string>;

export const areaNames = (areas: MapArea[]): AreaNames => new Map(areas.map((a) => [a.slug, a.name]));

/** "Museum", "Pizzeria", "Festival" */
export const kindOf = (l: Listing): string => typeOf(l.category, l.type)?.one ?? CATEGORIES[l.category].label;

/** "Museum · Monti" */
export const kindLine = (l: Listing, names: AreaNames): string => `${kindOf(l)} · ${names.get(l.area) ?? "Further out"}`;

/** "Free", or the level in words with its signs: "Mid-priced (€€)". */
export function priceLine(l: Listing, symbol: string): string {
  const words = priceWords(l.category, l.priceLevel);
  return l.priceLevel === 0 ? words : `${words} (${priceSigns(l.priceLevel, symbol)})`;
}

/** "April", "June and July", "December to January" */
export function monthsText(months: number[]): string {
  if (months.length === 12) return "All year";
  const sorted = [...months].sort((a, b) => a - b);
  const run = sorted.every((m, i) => i === 0 || m === sorted[i - 1] + 1);
  if (sorted.length > 2 && run) return `${MONTH_LONG[sorted[0] - 1]} to ${MONTH_LONG[sorted[sorted.length - 1] - 1]}`;
  return joinList(months.map((m) => MONTH_LONG[m - 1]), "and");
}

/** Whether it is open at this moment, in words. Nothing when we don't know its hours. */
export function openLine(l: Listing, at: Date, timeZone: string): string | undefined {
  if (!l.hours || l.hours.kind === "text") return undefined;
  if (l.hours.kind === "always") return "Open at all hours";
  return isOpenAt(l.hours, at, timeZone) ? "Open now" : "Closed now";
}

export const pickLine = (l: Listing): string | undefined => (l.pick === "must" ? "Our pick" : l.pick === "worth" ? "Worth your time" : undefined);

/** A listing as a pin. With a number it matches a list beside the map; without one it shows its category. */
export function pinOf(l: Listing, names: AreaNames, n?: number): MapPin {
  const [lng, lat] = l.position.coordinates;
  return { id: l.id, lng, lat, n, icon: l.category, tone: l.pick === "must" ? "stamp" : "ink", title: l.name, kind: kindLine(l, names), text: l.short, href: listingPath(l) };
}

export const shapeOf = (a: MapArea): MapShape | undefined => (a.shape ? { id: a.id, name: a.name, ring: a.shape.coordinates[0].slice(0, -1), center: a.center.coordinates } : undefined);

export const shapesOf = (areas: MapArea[]): MapShape[] => areas.map(shapeOf).filter((s): s is MapShape => Boolean(s));

export const lineOf = (r: MapRoute): MapLine => ({ id: r.id, name: r.name, path: r.path.coordinates });
