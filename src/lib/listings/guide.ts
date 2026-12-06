import type { Destination } from "@/lib/types";
import { areaSlug } from "@/content/geo/areas";
import { placesFor } from "@/lib/shown";
import type { MapPin } from "@/components/map/types";
import { browsePath } from "./paths";
import { withQuery } from "./query";
import { repo } from "./repository";
import { plain } from "./text";
import type { Listing, ListingCategory, MapArea, MapRoute } from "./types";
import { areaNames, pinOf, type AreaNames } from "./view";

// What a city guide needs from the listings: which of its curated picks have
// a listing page, how many listings each category holds, and the map layer.
// The guide's own words stay where they are; this only joins them up.

export interface GuideListings {
  /** Whether the city has listings at all. Guides without them look as they did. */
  has: boolean;
  counts: Record<ListingCategory, number>;
  areas: MapArea[];
  names: AreaNames;
  /** The guide's day plan as routes, one a day, in order. */
  days: MapRoute[];
  /** Suggested walks, with the listings they stop at. */
  walks: { route: MapRoute; stops: Listing[] }[];
  /** The listing for one of the guide's curated places, by the place's id. */
  forPlace: (placeId: string) => Listing | undefined;
  /** The listing for one of the guide's events, by the event's name. */
  forEvent: (name: string) => Listing | undefined;
  /** The map area for one of the guide's neighborhoods, by its name. */
  forHood: (name: string) => MapArea | undefined;
  /** How many places to stay we list in each area. */
  staysIn: (area: string) => number;
}

const EMPTY: Record<ListingCategory, number> = { "things-to-do": 0, food: 0, "where-to-stay": 0, events: 0 };

export async function guideListings(d: Destination): Promise<GuideListings> {
  const { listings, map } = repo();
  if (!(await listings.cities()).includes(d.slug)) {
    return { has: false, counts: EMPTY, areas: [], names: new Map(), days: [], walks: [], forPlace: () => undefined, forEvent: () => undefined, forHood: () => undefined, staysIn: () => 0 };
  }
  const areas = await map.areas(d.slug);
  const byPlace = new Map<string, Listing>();
  for (const p of placesFor(d.slug)) {
    const l = await listings.forPlace(p.id);
    if (l) byPlace.set(p.id, l);
  }
  const events = await listings.list({ city: d.slug, category: "events", perPage: 500 });
  const byEvent = new Map(events.items.map((l) => [plain(l.name), l]));
  const stays = await listings.list({ city: d.slug, category: "where-to-stay", perPage: 0 });
  const stayCounts = new Map(stays.facets.areas.map((o) => [o.value, o.count]));
  const routes = await map.routes(d.slug);
  const walks = [];
  for (const route of routes.filter((r) => r.kind === "walk")) walks.push({ route, stops: await listings.byIds(route.stops) });
  return {
    has: areas.length > 0,
    counts: await listings.counts(d.slug),
    areas,
    names: areaNames(areas),
    days: routes.filter((r) => r.kind === "day"),
    walks,
    forPlace: (id) => byPlace.get(id),
    forEvent: (name) => byEvent.get(plain(name)),
    forHood: (name) => areas.find((a) => a.slug === areaSlug(d.slug, name)),
    staysIn: (area) => stayCounts.get(area) ?? 0,
  };
}

/** The guide's picks in a category that are listings and not already among its curated places. */
export async function topPicks(city: string, category: ListingCategory): Promise<Listing[]> {
  const result = await repo().listings.list({ city, category, perPage: 500 });
  return result.items.filter((l) => l.pick === "must");
}

/** A numbered pin for a listing, colored as the guide's list colors it. */
export const guidePin = (l: Listing, names: AreaNames, n: number, tone: "stamp" | "ink" = "ink"): MapPin => ({ ...pinOf(l, names, n), tone });

/** The stays in one neighborhood, on the full list. */
export const staysPath = (city: string, area: string): string => withQuery(browsePath(city, "where-to-stay"), { areas: [area] });
