import { CATEGORIES } from "./taxonomy";
import { GOOD_FOR, type GoodFor, type ListingCategory, type ListingQuery, type ListingSort, type PriceLevel } from "./types";

// The filters live in the URL, so a filtered list can be shared, bookmarked
// and crawled. Lists are written as "type=museum,church"; a plain HTML form
// sends "type=museum&type=church", and both are read the same way.

export type SearchParams = Record<string, string | string[] | undefined>;

export interface BrowseState {
  q: string;
  types: string[];
  areas: string[];
  price: PriceLevel[];
  goodFor: GoodFor[];
  free: boolean;
  open: boolean;
  /** 1 to 12, or 0 for any. */
  month: number;
  sort: ListingSort;
  page: number;
  view: "list" | "map";
}

export const PER_PAGE = 20;

const list = (v: string | string[] | undefined): string[] =>
  (Array.isArray(v) ? v : v ? [v] : [])
    .flatMap((x) => x.split(","))
    .map((x) => x.trim())
    .filter(Boolean);
const one = (v: string | string[] | undefined): string => (Array.isArray(v) ? (v[0] ?? "") : (v ?? ""));
const uniq = <T>(xs: T[]): T[] => [...new Set(xs)];
/** The allowed values that were asked for, in the allowed order, so the same choices always make the same URL. */
const chosen = <T extends string>(allowed: readonly T[], asked: string[]): T[] => allowed.filter((a) => asked.includes(a));

export function readState(params: SearchParams, category: ListingCategory | undefined, areaSlugs: string[]): BrowseState {
  const info = category ? CATEGORIES[category] : undefined;
  const typeKeys = info ? info.types.map((t) => t.key) : [];
  const forKeys: readonly GoodFor[] = info ? info.goodFor : GOOD_FOR;
  const month = Number(one(params.month));
  const page = Number(one(params.page));
  const sort = one(params.sort);
  return {
    q: one(params.q).trim().slice(0, 80),
    types: chosen(typeKeys, list(params.type)),
    areas: chosen(areaSlugs, list(params.area)),
    price: uniq(list(params.price).map(Number)).filter((n): n is PriceLevel => [0, 1, 2, 3, 4].includes(n)).sort(),
    goodFor: chosen(forKeys, list(params.for)),
    free: Boolean(info?.filters.includes("free")) && one(params.free) === "1",
    open: Boolean(info?.filters.includes("open")) && one(params.open) === "1",
    month: category === "events" && month >= 1 && month <= 12 ? Math.floor(month) : 0,
    sort: sort === "name" || sort === "price" ? sort : "picks",
    page: page >= 1 ? Math.floor(page) : 1,
    view: one(params.view) === "map" ? "map" : "list",
  };
}

/** The query string for a state, in one fixed order so the same filters always make the same URL. */
export function stateQuery(s: Partial<BrowseState>): string {
  const p: [string, string][] = [];
  if (s.q) p.push(["q", s.q]);
  if (s.types?.length) p.push(["type", s.types.join(",")]);
  if (s.areas?.length) p.push(["area", s.areas.join(",")]);
  if (s.price?.length) p.push(["price", s.price.join(",")]);
  if (s.goodFor?.length) p.push(["for", s.goodFor.join(",")]);
  if (s.free) p.push(["free", "1"]);
  if (s.open) p.push(["open", "1"]);
  if (s.month) p.push(["month", String(s.month)]);
  if (s.sort && s.sort !== "picks") p.push(["sort", s.sort]);
  if (s.view === "map") p.push(["view", "map"]);
  if (s.page && s.page > 1) p.push(["page", String(s.page)]);
  // Commas stay readable; everything else is escaped.
  return p.map(([k, v]) => `${k}=${encodeURIComponent(v).replace(/%2C/g, ",")}`).join("&");
}

export const withQuery = (path: string, s: Partial<BrowseState>): string => {
  const q = stateQuery(s);
  return q ? `${path}?${q}` : path;
};

/** How many filter choices are switched on. Sorting, paging and the view are not filters. */
export const filterCount = (s: BrowseState): number => s.types.length + s.areas.length + s.price.length + s.goodFor.length + (s.free ? 1 : 0) + (s.open ? 1 : 0) + (s.month ? 1 : 0);

export function toQuery(city: string, category: ListingCategory | undefined, s: BrowseState, now: Date, perPage = PER_PAGE): ListingQuery {
  return {
    city,
    category,
    q: s.q || undefined,
    types: s.types,
    areas: s.areas,
    price: s.price,
    goodFor: s.goodFor,
    free: s.free,
    openAt: s.open ? now : undefined,
    month: s.month || undefined,
    sort: s.sort,
    page: s.page,
    perPage,
  };
}
