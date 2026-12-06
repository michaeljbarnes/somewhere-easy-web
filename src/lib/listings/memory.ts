// The repository, answered from memory. It reads the dataset built in
// ./data.ts and does the filtering, sorting, paging and counting a database
// would do. A Postgres version can replace it behind the same interface
// (see supabase/migrations and docs/HANDOFF.md).

import { CITIES } from "@/content/geo/cities";
import type { Dataset } from "./data";
import { metersBetween } from "./geo";
import { isOpenAt } from "./hours";
import { CATEGORIES, typeOf } from "./taxonomy";
import { plain, words } from "./text";
import {
  LISTING_CATEGORIES,
  type FacetOption,
  type Listing,
  type ListingCategory,
  type ListingFacets,
  type ListingQuery,
  type ListingRepository,
  type ListingResult,
  type MapPointKind,
  type MapRepository,
  type Point,
  type Repository,
} from "./types";

type Test = (l: Listing) => boolean;

const PICK_ORDER = { must: 0, worth: 1, none: 2 };
const byName = (a: Listing, b: Listing) => plain(a.name).localeCompare(plain(b.name));
const byPicks = (a: Listing, b: Listing) => PICK_ORDER[a.pick ?? "none"] - PICK_ORDER[b.pick ?? "none"] || byName(a, b);

/** How well a listing answers a search. Every word must be found somewhere; the name counts most. */
function relevance(l: Listing, terms: string[], areaName: string): number {
  const name = words(`${l.name} ${l.localName ?? ""}`);
  const kind = words(`${typeOf(l.category, l.type)?.label ?? ""} ${typeOf(l.category, l.type)?.one ?? ""} ${CATEGORIES[l.category].label} ${l.tags.join(" ")}`);
  const area = words(areaName);
  const rest = words(`${l.short} ${l.venue ?? ""}`);
  let score = 0;
  for (const t of terms) {
    const starts = (w: string) => w.startsWith(t);
    if (name.some(starts)) score += 10;
    else if (kind.some(starts)) score += 5;
    else if (area.some(starts)) score += 4;
    else if (t.length >= 3 && name.some((w) => w.includes(t))) score += 3;
    else if (rest.some(starts)) score += 1;
    else return 0;
  }
  return score;
}

export function memoryRepository(data: Dataset): Repository {
  const byId = new Map(data.listings.map((l) => [l.id, l]));
  const areaNames = new Map(data.areas.map((a) => [a.id, a.name]));
  const areaName = (l: Listing) => areaNames.get(`${l.city}/${l.area}`) ?? "";

  const listings: ListingRepository = {
    async list(query: ListingQuery): Promise<ListingResult> {
      const inCity = data.listings.filter((l) => l.city === query.city);
      const base = query.category ? inCity.filter((l) => l.category === query.category) : inCity;
      const zone = CITIES[query.city]?.timeZone ?? "UTC";
      const terms = query.q ? words(query.q) : [];
      const scores = new Map<string, number>();
      if (terms.length) for (const l of inCity) scores.set(l.id, relevance(l, terms, areaName(l)));

      const tests: Record<string, Test | undefined> = {
        q: terms.length ? (l) => (scores.get(l.id) ?? 0) > 0 : undefined,
        types: query.types?.length ? (l) => query.types!.includes(l.type) : undefined,
        areas: query.areas?.length ? (l) => query.areas!.includes(l.area) : undefined,
        price: query.price?.length ? (l) => query.price!.includes(l.priceLevel) : undefined,
        free: query.free ? (l) => l.priceLevel === 0 : undefined,
        goodFor: query.goodFor?.length ? (l) => query.goodFor!.every((g) => l.goodFor.includes(g)) : undefined,
        open: query.openAt ? (l) => Boolean(isOpenAt(l.hours, query.openAt!, zone)) : undefined,
        month: query.month ? (l) => Boolean(l.when?.months.includes(query.month!)) : undefined,
      };
      const pass = (l: Listing, skip?: string) => Object.entries(tests).every(([key, test]) => key === skip || !test || test(l));
      const matches = base.filter((l) => pass(l));

      // Counts for each choice. Within one group the choices widen the list ("museums or churches"),
      // so a group's counts leave that group's own filter out. "Good for" narrows, so its counts keep everything.
      const tally = (skip: string, key: (l: Listing) => string | string[] | undefined, extra?: Test): Map<string, number> => {
        const m = new Map<string, number>();
        for (const l of base) {
          if (!pass(l, skip) || (extra && !extra(l))) continue;
          const k = key(l);
          for (const v of Array.isArray(k) ? k : k === undefined ? [] : [k]) m.set(v, (m.get(v) ?? 0) + 1);
        }
        return m;
      };
      const options = (m: Map<string, number>, order: string[]): FacetOption[] => order.map((value) => ({ value, count: m.get(value) ?? 0 }));
      const info = query.category ? CATEGORIES[query.category] : undefined;
      const now = query.openAt ?? new Date();
      const perCategory = new Map<string, number>();
      for (const l of inCity) if (pass(l)) perCategory.set(l.category, (perCategory.get(l.category) ?? 0) + 1);
      const facets: ListingFacets = {
        categories: options(perCategory, [...LISTING_CATEGORIES]),
        types: options(tally("types", (l) => l.type), info ? info.types.map((t) => t.key) : []),
        areas: options(tally("areas", (l) => l.area), data.areas.filter((a) => a.city === query.city).map((a) => a.slug)),
        price: options(tally("price", (l) => String(l.priceLevel)), ["0", "1", "2", "3", "4"]),
        goodFor: options(tally("", (l) => l.goodFor), info ? info.goodFor : []),
        months: options(tally("month", (l) => l.when?.months.map(String)), ["1", "2", "3", "4", "5", "6", "7", "8", "9", "10", "11", "12"]),
        free: base.filter((l) => pass(l, "free") && l.priceLevel === 0).length,
        openNow: base.filter((l) => pass(l, "open") && isOpenAt(l.hours, now, zone)).length,
        withHours: base.filter((l) => l.hours && l.hours.kind !== "text").length,
      };

      const sort = query.sort ?? "picks";
      const sorted = [...matches].sort(
        sort === "name"
          ? byName
          : sort === "price"
            ? (a, b) => a.priceLevel - b.priceLevel || byPicks(a, b)
            : terms.length
              ? (a, b) => (scores.get(b.id) ?? 0) - (scores.get(a.id) ?? 0) || byPicks(a, b)
              : byPicks,
      );
      const perPage = Math.max(0, query.perPage ?? 20);
      const pages = perPage ? Math.max(1, Math.ceil(sorted.length / perPage)) : 1;
      const page = Math.min(Math.max(1, query.page ?? 1), pages);
      return { items: perPage ? sorted.slice((page - 1) * perPage, page * perPage) : [], total: sorted.length, all: base.length, page, pages, perPage, facets };
    },

    async get(city, category, slug) {
      return byId.get(`${city}/${category}/${slug}`);
    },

    async byIds(ids) {
      return ids.map((id) => byId.get(id)).filter((l): l is Listing => Boolean(l));
    },

    async forPlace(placeId) {
      return data.listings.find((l) => l.placeId === placeId);
    },

    async near(city, position, options = {}) {
      return data.listings
        .filter((l) => l.city === city && l.id !== options.exclude && (!options.category || l.category === options.category) && l.category !== "events" && !l.positionApprox)
        .map((listing) => ({ listing, meters: Math.round(metersBetween(position.coordinates, listing.position.coordinates)) }))
        .sort((a, b) => a.meters - b.meters)
        .slice(0, options.limit ?? 6);
    },

    async counts(city) {
      const out = Object.fromEntries(LISTING_CATEGORIES.map((c) => [c, 0])) as Record<ListingCategory, number>;
      for (const l of data.listings) if (l.city === city) out[l.category]++;
      return out;
    },

    async keys() {
      return data.listings.map((l) => ({ city: l.city, category: l.category, slug: l.slug }));
    },

    async cities() {
      return [...new Set(data.listings.map((l) => l.city))];
    },
  };

  const map: MapRepository = {
    async areas(city) {
      return data.areas.filter((a) => a.city === city);
    },
    async area(city, slug) {
      return data.areas.find((a) => a.city === city && a.slug === slug);
    },
    async points(city, kinds) {
      return data.points.filter((p) => p.city === city && (!kinds || kinds.includes(p.kind)));
    },
    async routes(city) {
      return data.routes.filter((r) => r.city === city);
    },
    async nearestPoint(city: string, position: Point, kinds: MapPointKind[]) {
      let best: { point: (typeof data.points)[number]; meters: number } | undefined;
      for (const p of data.points) {
        if (p.city !== city || !kinds.includes(p.kind)) continue;
        const meters = Math.round(metersBetween(position.coordinates, p.position.coordinates));
        if (!best || meters < best.meters) best = { point: p, meters };
      }
      return best;
    },
  };

  return { listings, map };
}
