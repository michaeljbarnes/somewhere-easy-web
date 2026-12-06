// The listings model: every thing to do, place to eat, place to stay and
// event we list, plus the map layer they sit on (areas, transit points and
// routes). Pages never read the seed files directly; they go through the
// repository in ./repository.ts, so the data can move to Postgres later
// without page changes. Geometry is GeoJSON, longitude first.

import type { Photo } from "@/lib/photos";

/** The category key is also the URL segment and the guide tab it belongs to. */
export const LISTING_CATEGORIES = ["things-to-do", "food", "where-to-stay", "events"] as const;
export type ListingCategory = (typeof LISTING_CATEGORIES)[number];

/** 0 is free. What 1 to 4 mean depends on the category (see taxonomy.ts). */
export type PriceLevel = 0 | 1 | 2 | 3 | 4;

export const GOOD_FOR = ["kids", "rainy-day", "date-night", "first-visit", "groups", "solo", "views", "late-night", "outdoors"] as const;
export type GoodFor = (typeof GOOD_FOR)[number];

export interface Point {
  type: "Point";
  /** [longitude, latitude] */
  coordinates: [number, number];
}
export interface Polygon {
  type: "Polygon";
  coordinates: [number, number][][];
}
export interface LineString {
  type: "LineString";
  coordinates: [number, number][];
}

/** One opening span in local time, "HH:MM" to "HH:MM". A close before the open runs past midnight. */
export type Span = [open: string, close: string];

export type Hours =
  /** A street, square or other public space with no gate. */
  | { kind: "always" }
  /**
   * Seven days, Monday first, read from OpenStreetMap's opening_hours. Not checked by us.
   * `dates` are days of the year with their own hours; no spans means closed that day.
   */
  | { kind: "weekly"; week: Span[][]; dates?: { month: number; day: number; spans: Span[] }[]; raw: string }
  /** An OpenStreetMap value too irregular to read as a weekly table (seasons, holidays). */
  | { kind: "text"; raw: string };

/** Events repeat every year. We never store a made-up date: only the rule, and a day when the calendar fixes one. */
export interface EventWhen {
  /** Months it usually falls in, 1 to 12. */
  months: number[];
  /** In words: "Every year on 21 April", "A Saturday in mid-June". */
  rule: string;
  /** Only when the date is the same every year. */
  fixed?: { month: number; day: number; endMonth?: number; endDay?: number };
}

export interface ListingLink {
  kind: "official" | "booking" | "wikipedia";
  url: string;
}

export type SourceKey = "editorial" | "guide" | "osm" | "wikidata" | "commons";

/** Where a listing's facts came from, and under what terms. */
export interface Attribution {
  source: SourceKey;
  /** What this source supplied. */
  fields: string[];
  /** The record at the source, when there is one. */
  url?: string;
}

export interface Listing {
  /** Stable id: "<city>/<category>/<slug>". */
  id: string;
  slug: string;
  /** Destination slug. */
  city: string;
  category: ListingCategory;
  /** Subcategory key from taxonomy.ts. */
  type: string;
  name: string;
  /** The name as locals write it, when it differs. */
  localName?: string;
  /** Area slug in the map layer. */
  area: string;
  tags: string[];
  /** One sentence, in our voice. */
  short: string;
  /** Our take: a short paragraph, in our voice. */
  long: string;
  /** Practical notes. Never a score. */
  goodToKnow: string[];
  goodFor: GoodFor[];
  priceLevel: PriceLevel;
  /** Our picks: the ones a trip is built around, and the ones worth the time. */
  pick?: "must" | "worth";
  timeNeeded?: string;
  bookAhead?: string;
  hours?: Hours;
  /** Events only. */
  when?: EventWhen;
  /** Events only: where it happens. */
  venue?: string;
  address?: string;
  position: Point;
  /** Set when the pin marks a starting point or a general area, not a front door. */
  positionApprox?: boolean;
  photo?: Photo;
  links: ListingLink[];
  /** OpenStreetMap's wheelchair tag, as mapped. Not checked by us. */
  wheelchair?: "yes" | "limited" | "no";
  sources: Attribution[];
  /** Every listing is sample content until an editor has checked it. */
  sample: boolean;
  /** The day an editor last checked the facts. Null means never. */
  verifiedAt: string | null;
  /** The day the open data was fetched. */
  retrievedAt?: string;
  /** The guide's own Place record this listing grew from. */
  placeId?: string;
}

/**
 * What an editor writes for a listing. Facts that can be looked up (position,
 * address, hours, links, photo) are not written here: scripts/listings/enrich.ts
 * fetches them from OpenStreetMap, Wikidata and Wikimedia Commons.
 */
export interface ListingSeed {
  slug: string;
  name: string;
  localName?: string;
  type: string;
  area: string;
  tags: string[];
  short: string;
  long: string;
  goodToKnow: string[];
  goodFor: GoodFor[];
  priceLevel: PriceLevel;
  pick?: "must" | "worth";
  timeNeeded?: string;
  bookAhead?: string;
  /** "always" only for a street, square, bridge or other space with no gate. */
  open?: "always";
  when?: EventWhen;
  venue?: string;
  placeId?: string;
  /** Matching hints for the open-data lookup. Never shown. */
  find?: {
    /** English Wikipedia article title, only when one certainly exists for this exact place. */
    wikipedia?: string;
    /** The name to search OpenStreetMap for, when it differs from `name` and `localName`. */
    name?: string;
    /** Street it is on, to tell apart places with the same name. */
    street?: string;
    /** For a walk, tour or event: a real, named place to put the pin on. */
    anchor?: string;
  };
}

/* The map layer */

export interface MapArea {
  id: string;
  city: string;
  slug: string;
  name: string;
  /** What the area takes in, in words. */
  covers?: string;
  center: Point;
  /** A rough outline we drew ourselves. Not a legal or official boundary. "Further out" has none. */
  shape?: Polygon;
  /** Whether the guide's Stay page describes it. */
  inGuide: boolean;
}

export type MapPointKind = "airport" | "station" | "metro" | "landmark";

export interface MapPoint {
  id: string;
  city: string;
  slug: string;
  kind: MapPointKind;
  name: string;
  /** Lines or services that call here, in words. */
  serves?: string;
  position: Point;
  sources: Attribution[];
}

export interface MapRoute {
  id: string;
  city: string;
  slug: string;
  kind: "day" | "walk";
  name: string;
  summary: string;
  /** Listing ids, in order. */
  stops: string[];
  /** Straight lines between the stops, in order. A sketch of the order, not walking directions. */
  path: LineString;
  /** Length of `path`, so the real walk is longer. */
  km: number;
}

/* Queries */

export type ListingSort = "picks" | "name" | "price";

export interface ListingQuery {
  city: string;
  /** Leave out to search every category. */
  category?: ListingCategory;
  q?: string;
  types?: string[];
  areas?: string[];
  price?: PriceLevel[];
  free?: boolean;
  goodFor?: GoodFor[];
  /** Things to do, food and stays: open at `at`. Listings with no known hours never match. */
  openAt?: Date;
  /** Events: usually on in this month (1 to 12). */
  month?: number;
  sort?: ListingSort;
  page?: number;
  perPage?: number;
}

export interface FacetOption {
  value: string;
  /** How many results there would be with this option switched on, keeping the other filters. */
  count: number;
}

export interface ListingFacets {
  /** Matches in each category, with the same filters. For a search across the whole city. */
  categories: FacetOption[];
  types: FacetOption[];
  areas: FacetOption[];
  price: FacetOption[];
  goodFor: FacetOption[];
  months: FacetOption[];
  free: number;
  openNow: number;
  /** Listings in this category that have hours we can read. */
  withHours: number;
}

export interface ListingResult {
  items: Listing[];
  /** Matches for the query, before paging. */
  total: number;
  /** Listings in the city and category, before filters. */
  all: number;
  page: number;
  pages: number;
  perPage: number;
  facets: ListingFacets;
}

export interface NearbyListing {
  listing: Listing;
  meters: number;
}

export interface ListingRepository {
  list(query: ListingQuery): Promise<ListingResult>;
  get(city: string, category: ListingCategory, slug: string): Promise<Listing | undefined>;
  /** By id, in the order asked for. Unknown ids are skipped. */
  byIds(ids: string[]): Promise<Listing[]>;
  /** The listing a guide Place record became. */
  forPlace(placeId: string): Promise<Listing | undefined>;
  near(city: string, position: Point, options?: { limit?: number; exclude?: string; category?: ListingCategory }): Promise<NearbyListing[]>;
  /** How many listings a city has in each category. */
  counts(city: string): Promise<Record<ListingCategory, number>>;
  /** Every listing's address on the site, for static pages and the sitemap. */
  keys(): Promise<{ city: string; category: ListingCategory; slug: string }[]>;
  /** Cities that have listings. */
  cities(): Promise<string[]>;
}

export interface MapRepository {
  areas(city: string): Promise<MapArea[]>;
  area(city: string, slug: string): Promise<MapArea | undefined>;
  points(city: string, kinds?: MapPointKind[]): Promise<MapPoint[]>;
  routes(city: string): Promise<MapRoute[]>;
  /** The closest transit point to a position. */
  nearestPoint(city: string, position: Point, kinds: MapPointKind[]): Promise<{ point: MapPoint; meters: number } | undefined>;
}

export interface Repository {
  listings: ListingRepository;
  map: MapRepository;
}
