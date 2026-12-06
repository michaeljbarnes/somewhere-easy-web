// Puts the listings and the map layer together from the files in src/content:
// our words (the seed files), the open-data facts (open-data.json and
// stations.json) and the area outlines. This is the only file that knows where
// the data is kept. Pages go through ./repository.ts; the SQL seed script
// reads the same output, so the database gets exactly what the site shows.

import { AREAS, areaSlug } from "@/content/geo/areas";
import { CITIES } from "@/content/geo/cities";
import { WALKS } from "@/content/geo/routes";
import { AREA_SHAPES } from "@/content/geo/shapes";
import stationData from "@/content/geo/stations.json";
import { SEEDS } from "@/content/listings";
import openData from "@/content/listings/open-data.json";
import { getDestination } from "@/lib/content";
import { placePhoto, type Photo } from "@/lib/photos";
import { centroid, line, lineKm, point, polygon } from "./geo";
import { parseOpeningHours } from "./hours";
import { CATEGORIES } from "./taxonomy";
import { LISTING_CATEGORIES, type Attribution, type Hours, type Listing, type ListingCategory, type ListingLink, type ListingSeed, type MapArea, type MapPoint, type MapRoute } from "./types";

interface OpenFacts {
  lng: number;
  lat: number;
  from: string;
  osm?: string;
  wikidata?: string;
  wikipedia?: string;
  near?: string;
  address?: string;
  hours?: string;
  website?: string;
  wheelchair?: string;
  image?: { file: string; path: string; w: number; h: number; by: string; license: string; href: string; label: string };
}

interface Station {
  id: string;
  name: string;
  kind: string;
  lng: number;
  lat: number;
  serves?: string;
}

const OPEN = openData as { retrieved: string; listings: Record<string, OpenFacts> };
const STATIONS = stationData as Record<string, Station[]>;

export const RETRIEVED = OPEN.retrieved;

const wikipediaUrl = (title: string) => `https://en.wikipedia.org/wiki/${encodeURIComponent(title.replace(/ /g, "_"))}`;

function build(city: string, category: ListingCategory, seed: ListingSeed): Listing | undefined {
  const id = `${city}/${category}/${seed.slug}`;
  const open = OPEN.listings[id];
  // A listing we could not place on the map is not shown.
  if (!open) return undefined;
  const info = CATEGORIES[category];

  let hours: Hours | undefined;
  if (seed.open === "always") hours = { kind: "always" };
  else if (info.filters.includes("open") && open.hours) hours = parseOpeningHours(open.hours);

  const curated = seed.placeId ? placePhoto(seed.placeId) : undefined;
  const fetched: Photo | undefined = open.image
    ? { key: `listing:${id}`, src: "commons", path: open.image.path, w: open.image.w, h: open.image.h, alt: open.image.label, caption: open.image.label, by: open.image.by, license: open.image.license, href: open.image.href }
    : undefined;
  const photo = curated ?? fetched;

  const links: ListingLink[] = [];
  if (open.website) links.push({ kind: "official", url: open.website });
  if (open.wikipedia) links.push({ kind: "wikipedia", url: wikipediaUrl(open.wikipedia) });

  const verifiedAt: string | null = null;
  const wheelchair = open.wheelchair === "yes" || open.wheelchair === "limited" || open.wheelchair === "no" ? open.wheelchair : undefined;

  const osmFields = [open.from === "osm" ? "position" : "", open.address ? "address" : "", hours && hours.kind !== "always" ? "opening hours" : "", wheelchair ? "wheelchair access" : "", open.website && !open.wikidata ? "website" : ""].filter(Boolean);
  const wikidataFields = [open.from === "wikidata" ? "position" : "", open.website && open.wikidata ? "website" : "", fetched && !curated ? "photo choice" : ""].filter(Boolean);
  const sources: Attribution[] = [{ source: "editorial", fields: ["name", "description", "good to know", "price level", "good for"] }];
  if (seed.placeId) sources.push({ source: "guide", fields: ["the original entry"] });
  if (open.osm && osmFields.length) sources.push({ source: "osm", fields: osmFields, url: `https://www.openstreetmap.org/${open.osm}` });
  if (open.wikidata && wikidataFields.length) sources.push({ source: "wikidata", fields: wikidataFields, url: `https://www.wikidata.org/wiki/${open.wikidata}` });
  if (photo) sources.push({ source: "commons", fields: ["photo"], url: photo.href });

  return {
    id,
    slug: seed.slug,
    city,
    category,
    type: seed.type,
    name: seed.name,
    localName: seed.localName,
    area: seed.area,
    tags: seed.tags,
    short: seed.short,
    long: seed.long,
    goodToKnow: seed.goodToKnow,
    goodFor: seed.goodFor,
    priceLevel: seed.priceLevel,
    pick: seed.pick,
    timeNeeded: seed.timeNeeded,
    bookAhead: seed.bookAhead,
    hours,
    when: seed.when,
    venue: seed.venue,
    address: open.near ? undefined : open.address,
    position: point(open.lng, open.lat),
    positionApprox: Boolean(open.near) || undefined,
    photo,
    links,
    wheelchair,
    sources,
    // Nothing here has been checked by an editor yet, so every listing is a sample.
    sample: verifiedAt === null,
    verifiedAt,
    retrievedAt: OPEN.retrieved,
    placeId: seed.placeId,
  };
}

function buildAreas(city: string): MapArea[] {
  const guide = new Set((getDestination(city)?.neighborhoods ?? []).map((h) => areaSlug(city, h.name)));
  return (AREAS[city] ?? []).map((a) => {
    const ring = AREA_SHAPES[city]?.[a.slug];
    const [lng, lat] = ring ? centroid(ring) : CITIES[city].center;
    return { id: `${city}/${a.slug}`, city, slug: a.slug, name: a.name, covers: a.covers, center: point(lng, lat), shape: ring ? polygon(ring) : undefined, inGuide: guide.has(a.slug) };
  });
}

function buildPoints(city: string): MapPoint[] {
  const d = getDestination(city);
  const airports: MapPoint[] = (d?.gettingThere?.airports ?? []).map((a) => ({
    id: `${city}/airport-${a.code.toLowerCase()}`,
    city,
    slug: `airport-${a.code.toLowerCase()}`,
    kind: "airport",
    name: `${a.name} (${a.code})`,
    position: point(a.lng, a.lat),
    sources: [{ source: "guide", fields: ["name", "position"] }],
  }));
  const seen = new Set<string>();
  const stations: MapPoint[] = (STATIONS[city] ?? []).map((s) => {
    let slug = `${s.kind}-${s.name.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "")}`;
    while (seen.has(slug)) slug += "-2";
    seen.add(slug);
    return {
      id: `${city}/${slug}`,
      city,
      slug,
      kind: s.kind === "metro" ? "metro" : "station",
      name: s.name,
      serves: s.serves,
      position: point(s.lng, s.lat),
      sources: [{ source: "osm", fields: ["name", "position"], url: `https://www.openstreetmap.org/${s.id}` }],
    };
  });
  return [...airports, ...stations];
}

function buildRoutes(city: string, listings: Listing[]): MapRoute[] {
  const byId = new Map(listings.map((l) => [l.id, l]));
  const byPlace = new Map(listings.filter((l) => l.placeId).map((l) => [l.placeId!, l]));
  const make = (slug: string, kind: MapRoute["kind"], name: string, summary: string, stops: Listing[]): MapRoute | undefined => {
    if (stops.length < 2) return undefined;
    const path = stops.map((l) => l.position.coordinates);
    return { id: `${city}/${slug}`, city, slug, kind, name, summary, stops: stops.map((l) => l.id), path: line(path), km: lineKm(path) };
  };
  const days = (getDestination(city)?.itineraries?.[0]?.plan ?? []).map((day, i) =>
    make(`day-${i + 1}`, "day", `Day ${i + 1}: ${day.title}`, day.notes ?? "", day.placeIds.map((p) => byPlace.get(p)).filter((l): l is Listing => Boolean(l))),
  );
  const walks = (WALKS[city] ?? []).map((w) => make(w.slug, "walk", w.name, w.summary, w.stops.map((s) => byId.get(`${city}/${s}`)).filter((l): l is Listing => Boolean(l))));
  return [...days, ...walks].filter((r): r is MapRoute => Boolean(r));
}

export interface Dataset {
  listings: Listing[];
  areas: MapArea[];
  points: MapPoint[];
  routes: MapRoute[];
}

let cache: Dataset | undefined;

export function dataset(): Dataset {
  if (cache) return cache;
  const listings: Listing[] = [];
  const areas: MapArea[] = [];
  const points: MapPoint[] = [];
  const routes: MapRoute[] = [];
  for (const city of Object.keys(SEEDS)) {
    const mine: Listing[] = [];
    for (const category of LISTING_CATEGORIES) {
      for (const seed of SEEDS[city][category] ?? []) {
        const l = build(city, category, seed);
        if (l) mine.push(l);
      }
    }
    listings.push(...mine);
    areas.push(...buildAreas(city));
    points.push(...buildPoints(city));
    routes.push(...buildRoutes(city, mine));
  }
  cache = { listings, areas, points, routes };
  return cache;
}
