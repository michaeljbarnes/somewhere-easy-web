// Looks up the facts for every listing in open data, and writes them to
// src/content/listings/open-data.json and src/content/geo/stations.json.
//
//   npx tsx scripts/listings/enrich.ts [--city rome] [--cache /tmp/listings-cache] [--offline]
//
// Sources, and what each one gives us:
//   Wikidata (CC0)               coordinates, official website, the name of a representative image
//   Wikimedia Commons            that image's size, author and license (only freely licensed files are kept)
//   OpenStreetMap (ODbL)         coordinates, address, opening hours, website, wheelchair tag, stations
//     via the Overpass API (a few bounding-box queries per city) and Nominatim (one search per
//     walk, tour or event starting point, and one reverse lookup per missing address)
//
// The script says who it is in its User-Agent, makes one request at a time, waits between
// requests, caches every answer on disk, and stops if a service turns it away. It never
// touches Google, Tripadvisor, Expedia or any other commercial listing site.

import { createHash } from "node:crypto";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";
import { AREAS } from "../../src/content/geo/areas";
import { CITIES } from "../../src/content/geo/cities";
import { AREA_SHAPES } from "../../src/content/geo/shapes";
import { centroid, inRing, metersBetween, round } from "../../src/lib/listings/geo";
import { LISTING_CATEGORIES, type ListingCategory, type ListingSeed } from "../../src/lib/listings/types";
import { OVERRIDES } from "./overrides";

const UA = "SomewhereEasyGuides/0.1 (listing seed; https://github.com/michaeljbarnes/somewhere-easy-web)";
const ROOT = path.resolve(__dirname, "../..");
const args = process.argv.slice(2);
const arg = (name: string) => (args.includes(name) ? args[args.indexOf(name) + 1] : undefined);
const CACHE = arg("--cache") ?? "/tmp/listings-cache";
const OFFLINE = args.includes("--offline");
const ONLY = arg("--city");
mkdirSync(CACHE, { recursive: true }); // pragma: allowlist secret

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));
const lastCall: Record<string, number> = {};

/** One polite request: cached on disk, spaced out per host, and never retried past a refusal. */
async function fetchCached(url: string, options: { body?: string; gap: number; label: string }): Promise<string> {
  const key = createHash("sha1").update(url + (options.body ?? "")).digest("hex");
  const file = path.join(CACHE, `${key}.txt`);
  if (existsSync(file)) return readFileSync(file, "utf8");
  if (OFFLINE) throw new Error(`not in cache (offline): ${options.label}`);
  const host = new URL(url).host;
  const wait = (lastCall[host] ?? 0) + options.gap - Date.now();
  if (wait > 0) await sleep(wait);
  for (let attempt = 1; ; attempt++) {
    const res = await fetch(url, {
      method: options.body ? "POST" : "GET",
      headers: { "User-Agent": UA, ...(options.body ? { "Content-Type": "application/x-www-form-urlencoded" } : {}) },
      body: options.body,
    });
    lastCall[host] = Date.now();
    if (res.ok) {
      const text = await res.text();
      writeFileSync(file, text);
      console.log(`  fetched ${options.label}`);
      return text;
    }
    // A busy server asks us to come back later. We do, once or twice, slowly; anything else is a stop.
    if ([429, 502, 503, 504].includes(res.status) && attempt < 3) {
      console.log(`  ${host} is busy (${res.status}); waiting ${attempt} min`);
      await sleep(60_000 * attempt);
      continue;
    }
    throw new Error(`${host} answered ${res.status} for ${options.label}. Stopping.`);
  }
}

/* Names */

const strip = (s: string) =>
  s
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/&/g, " and ")
    .replace(/['’`.]/g, "")
    .replace(/[^a-z0-9]+/g, " ")
    .trim();

const FILLER = new Set(["the", "a", "al", "da", "di", "il", "la", "le", "lo", "ristorante", "trattoria", "osteria", "pizzeria", "hotel", "restaurant", "bar", "caffe", "cafe", "pub", "antica", "antico", "roma", "rome", "london", "and", "of", "hostel", "albergo", "enoteca", "gelateria", "pasticceria", "forno", "house"]);
const core = (s: string) =>
  strip(s)
    .split(" ")
    .filter((w) => !FILLER.has(w))
    .join(" ");

/* OpenStreetMap elements */

interface Element {
  type: "node" | "way" | "relation";
  id: number;
  lat?: number;
  lon?: number;
  center?: { lat: number; lon: number };
  tags?: Record<string, string>;
}
const at = (e: Element): [number, number] => [e.lon ?? e.center?.lon ?? 0, e.lat ?? e.center?.lat ?? 0];
const ref = (e: Element) => `${e.type}/${e.id}`;

async function overpass(query: string, label: string): Promise<Element[]> {
  const text = await fetchCached("https://overpass-api.de/api/interpreter", { body: `data=${encodeURIComponent(query)}`, gap: 8000, label: `Overpass: ${label}` });
  return (JSON.parse(text) as { elements: Element[] }).elements;
}

const boxOf = (city: string, grow = 0) => {
  const [w, s, e, n] = CITIES[city].box;
  return `${s - grow},${w - grow},${n + grow},${e + grow}`;
};

interface Found {
  lng: number;
  lat: number;
  from: "wikidata" | "osm";
  osm?: string;
  wikidata?: string;
  wikipedia?: string;
  /** Set when the pin marks a starting point or the general area: the name of that point. */
  near?: string;
  address?: string;
  hours?: string;
  website?: string;
  wheelchair?: string;
  image?: { file: string; path: string; w: number; h: number; by: string; license: string; href: string; label: string };
}

function addressOf(city: string, a: { street?: string; number?: string; postcode?: string }): string | undefined {
  if (!a.street) return undefined;
  const place = CITIES[city].localName;
  if (city === "london") return `${a.number ? `${a.number} ` : ""}${a.street}, ${place}${a.postcode ? ` ${a.postcode}` : ""}`;
  return `${a.street}${a.number ? ` ${a.number}` : ""}, ${a.postcode ? `${a.postcode} ` : ""}${place}`;
}

function factsOf(city: string, tags: Record<string, string> = {}): Partial<Found> {
  const website = tags.website ?? tags["contact:website"] ?? tags.url;
  const wheel = tags.wheelchair;
  return {
    address: addressOf(city, { street: tags["addr:street"] ?? tags["addr:place"], number: tags["addr:housenumber"], postcode: tags["addr:postcode"] }),
    hours: tags.opening_hours,
    website: website && /^https?:\/\//.test(website) ? website : website ? `https://${website}` : undefined,
    wheelchair: wheel === "yes" || wheel === "limited" || wheel === "no" ? wheel : undefined,
  };
}

/* Matching a seed to an OpenStreetMap element by name */

/** What an element must be to stand for a listing in a category. Categories not named here take anything. */
const KINDS: Partial<Record<ListingCategory, (t: Record<string, string>) => boolean>> = {
  food: (t) => Boolean(t.amenity && /^(restaurant|cafe|bar|pub|fast_food|ice_cream|biergarten|marketplace|food_court)$/.test(t.amenity)) || Boolean(t.shop),
  "where-to-stay": (t) => Boolean(t.tourism && /^(hotel|hostel|guest_house|apartment|motel)$/.test(t.tourism)),
};

interface Match {
  e: Element;
  score: number;
  why: string;
  /** The names only overlap, and the street does not confirm it: never enough on its own. */
  loose: boolean;
}

function matchByName(city: string, category: ListingCategory, seed: ListingSeed, pool: Element[]): Match[] {
  const names = [seed.find?.name, seed.name, seed.localName].filter((x): x is string => Boolean(x));
  const full = new Set(names.map(strip));
  const cores = new Set(names.map(core).filter((c) => c.length >= 3));
  const ring = AREA_SHAPES[city]?.[seed.area];
  const middle = ring ? centroid(ring) : CITIES[city].center;
  const street = seed.find?.street ? core(seed.find.street) : "";
  const out: Match[] = [];
  for (const e of pool) {
    const t = e.tags ?? {};
    if (KINDS[category]?.(t) === false) continue;
    const theirs = [t.name, t["name:en"], t["name:it"], t.official_name, t.alt_name, t.short_name].filter(Boolean) as string[];
    let score = 0;
    let why = "";
    for (const n of theirs) {
      const f = strip(n);
      const c = core(n);
      if (full.has(f)) [score, why] = [Math.max(score, 100), "same name"];
      else if (c && cores.has(c)) [score, why] = score < 90 ? [90, "same name without filler words"] : [score, why];
      else if (c.length >= 5) {
        for (const mine of cores) {
          if (mine.length >= 5 && (c.includes(mine) || mine.includes(c))) {
            const ratio = Math.min(c.length, mine.length) / Math.max(c.length, mine.length);
            if (ratio >= 0.5 && 60 + ratio * 25 > score) [score, why] = [60 + ratio * 25, `name contains (${n})`];
          }
        }
      }
    }
    if (!score) continue;
    const p = at(e);
    const sameStreet = Boolean(street && t["addr:street"] && (core(t["addr:street"]).includes(street) || street.includes(core(t["addr:street"]))));
    const loose = score < 90 && !sameStreet;
    if (sameStreet) {
      score += 20;
      why += ", street matches";
    }
    if (ring && inRing(p, ring)) {
      score += 12;
      why += ", inside the area";
    } else {
      const km = metersBetween(p, middle) / 1000;
      score -= Math.min(25, km * 4);
      why += `, ${km.toFixed(1)} km from the area`;
    }
    out.push({ e, score, why, loose });
  }
  return out.sort((a, b) => b.score - a.score);
}

/* Wikipedia, Wikidata and Commons */

async function qidsFor(titles: string[], report: string[]): Promise<Map<string, string>> {
  const out = new Map<string, string>();
  for (let i = 0; i < titles.length; i += 40) {
    const batch = titles.slice(i, i + 40);
    const url = `https://en.wikipedia.org/w/api.php?action=query&prop=pageprops&ppprop=wikibase_item&redirects=1&format=json&formatversion=2&titles=${encodeURIComponent(batch.join("|"))}`;
    const data = JSON.parse(await fetchCached(url, { gap: 1500, label: `Wikipedia titles ${i + 1} to ${i + batch.length}` })) as {
      query: { normalized?: { from: string; to: string }[]; redirects?: { from: string; to: string }[]; pages: { title: string; missing?: boolean; pageprops?: { wikibase_item?: string } }[] };
    };
    const hop = new Map<string, string>();
    for (const n of data.query.normalized ?? []) hop.set(n.from, n.to);
    for (const r of data.query.redirects ?? []) {
      hop.set(r.from, r.to);
      report.push(`- Wikipedia sends "${r.from}" to "${r.to}": check it is the same place`);
    }
    const byTitle = new Map(data.query.pages.map((p) => [p.title, p.pageprops?.wikibase_item]));
    for (const t of batch) {
      let end = t;
      for (let n = 0; n < 3 && hop.has(end); n++) end = hop.get(end)!;
      const q = byTitle.get(end);
      if (q) out.set(t, q);
    }
  }
  return out;
}

interface Entity {
  label?: string;
  lng?: number;
  lat?: number;
  website?: string;
  image?: string;
  wikipedia?: string;
}

/** The parts of a Wikidata item this script reads. */
interface WikidataClaim {
  rank: string;
  mainsnak?: { datavalue?: { value: unknown } };
}
interface WikidataItem {
  labels?: { en?: { value: string } };
  claims?: Record<string, WikidataClaim[]>;
  sitelinks?: { enwiki?: { title: string } };
}

async function entitiesFor(ids: string[]): Promise<Map<string, Entity>> {
  const out = new Map<string, Entity>();
  for (let i = 0; i < ids.length; i += 40) {
    const batch = ids.slice(i, i + 40);
    const url = `https://www.wikidata.org/w/api.php?action=wbgetentities&props=labels|claims|sitelinks&languages=en&sitefilter=enwiki&format=json&ids=${batch.join("|")}`;
    const data = JSON.parse(await fetchCached(url, { gap: 1500, label: `Wikidata items ${i + 1} to ${i + batch.length}` })) as { entities?: Record<string, WikidataItem> };
    for (const [id, e] of Object.entries(data.entities ?? {})) {
      const best = (prop: string): unknown => {
        const claims = (e.claims?.[prop] ?? []).filter((c) => c.rank !== "deprecated" && c.mainsnak?.datavalue);
        return (claims.find((c) => c.rank === "preferred") ?? claims[0])?.mainsnak?.datavalue?.value;
      };
      const text = (prop: string) => {
        const value = best(prop);
        return typeof value === "string" ? value : undefined;
      };
      const coord = best("P625") as { longitude?: number; latitude?: number } | undefined;
      out.set(id, { label: e.labels?.en?.value, lng: coord?.longitude, lat: coord?.latitude, website: text("P856"), image: text("P18"), wikipedia: e.sitelinks?.enwiki?.title });
    }
  }
  return out;
}

const OPEN_LICENSE = /^(CC0|CC BY(-SA)? \d\.\d|Public domain)/i;
const text = (html: string) =>
  html
    .replace(/<[^>]+>/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&quot;/g, '"')
    .replace(/&#0?39;/g, "'")
    .replace(/&nbsp;/g, " ")
    .replace(/\s+/g, " ")
    .trim();

async function imagesFor(files: string[]): Promise<Map<string, NonNullable<Found["image"]>>> {
  const out = new Map<string, NonNullable<Found["image"]>>();
  for (let i = 0; i < files.length; i += 30) {
    const batch = files.slice(i, i + 30);
    const url = `https://commons.wikimedia.org/w/api.php?action=query&prop=imageinfo&iiprop=url|size|mime|extmetadata&iiextmetadatafilter=LicenseShortName|Artist&format=json&formatversion=2&titles=${encodeURIComponent(batch.map((f) => `File:${f}`).join("|"))}`;
    const data = JSON.parse(await fetchCached(url, { gap: 1500, label: `Commons files ${i + 1} to ${i + batch.length}` })) as {
      query: { normalized?: { from: string; to: string }[]; pages: { title: string; imageinfo?: { url: string; width: number; height: number; mime: string; extmetadata?: Record<string, { value: string }> }[] }[] };
    };
    const norm = new Map((data.query.normalized ?? []).map((n) => [n.to, n.from]));
    for (const p of data.query.pages) {
      const info = p.imageinfo?.[0];
      if (!info) continue;
      const file = (norm.get(p.title) ?? p.title).replace(/^File:/, "");
      const license = (info.extmetadata?.LicenseShortName?.value ?? "").replace(/^CC-/, "CC ").replace(/^CC BY SA/, "CC BY-SA");
      const by = text(info.extmetadata?.Artist?.value ?? "");
      // The address may carry tracking parameters; the file's path ends before them.
      const m = info.url.match(/\/wikipedia\/commons\/([^?#]+)/);
      // Only photographs we may reuse, at a useful size, with someone to credit.
      if (!m || !/^image\/(jpeg|png)$/.test(info.mime) || info.width < 900 || !OPEN_LICENSE.test(license) || /NC|ND/.test(license)) continue;
      if (!by && !/^(CC0|Public domain)/i.test(license)) continue;
      out.set(file, {
        file,
        path: m[1],
        w: info.width,
        h: info.height,
        by: by.length > 80 ? `${by.slice(0, 77)}...` : by || "Unknown author",
        license: /^public domain/i.test(license) ? "Public domain" : license,
        href: `https://commons.wikimedia.org/wiki/File:${encodeURIComponent(file.replace(/ /g, "_"))}`,
        label: "",
      });
    }
  }
  return out;
}

/* Nominatim: one search per starting point, one reverse lookup per missing address */

interface Place {
  osm_type: string;
  osm_id: number;
  lat: string;
  lon: string;
  display_name: string;
  name?: string;
  category?: string;
  type?: string;
  address?: Record<string, string>;
  extratags?: Record<string, string> | null;
}

async function search(city: string, q: string): Promise<Place | undefined> {
  const [w, s, e, n] = CITIES[city].box;
  const url = `https://nominatim.openstreetmap.org/search?format=jsonv2&limit=1&addressdetails=1&extratags=1&viewbox=${w - 0.15},${n + 0.1},${e + 0.15},${s - 0.1}&bounded=1&q=${encodeURIComponent(q)}`;
  const list = JSON.parse(await fetchCached(url, { gap: 1600, label: `Nominatim search: ${q}` })) as Place[];
  return list[0];
}

async function reverse(lng: number, lat: number): Promise<Place | undefined> {
  const url = `https://nominatim.openstreetmap.org/reverse?format=jsonv2&zoom=18&addressdetails=1&lat=${lat}&lon=${lng}`;
  const place = JSON.parse(await fetchCached(url, { gap: 1600, label: `Nominatim reverse: ${lat},${lng}` })) as Place & { error?: string };
  return place.error ? undefined : place;
}

const placeAddress = (city: string, p: Place | undefined) =>
  p?.address ? addressOf(city, { street: p.address.road ?? p.address.pedestrian ?? p.address.square ?? p.address.footway, number: p.address.house_number, postcode: p.address.postcode }) : undefined;

/* Stations */

interface Station {
  id: string;
  name: string;
  kind: "metro" | "station";
  lng: number;
  lat: number;
  serves?: string;
}

async function stationsFor(city: string): Promise<Station[]> {
  const els = await overpass(`[out:json][timeout:90];(node["railway"="station"](${boxOf(city, 0.02)});node["railway"="halt"](${boxOf(city, 0.02)}););out tags center;`, `${city} stations`);
  const out: Station[] = [];
  for (const e of els) {
    const t = e.tags ?? {};
    const name = t["name:en"] ?? t.name;
    if (!name || t.disused === "yes" || t.abandoned === "yes" || t.tourism || t.historic) continue;
    const metro = t.station === "subway" || t.station === "light_rail" || t.subway === "yes" || t.light_rail === "yes";
    const kind = metro ? "metro" : "station";
    const [lng, lat] = at(e);
    if (out.some((s) => s.kind === kind && strip(s.name) === strip(name) && metersBetween([s.lng, s.lat], [lng, lat]) < 400)) continue;
    const serves = (t.line ?? t.network ?? "").split(";").map((x) => x.trim()).filter(Boolean).slice(0, 6).join(", ");
    out.push({ id: ref(e), name, kind, lng: round(lng), lat: round(lat), ...(serves && serves.length <= 90 ? { serves } : {}) });
  }
  return out.sort((a, b) => a.name.localeCompare(b.name));
}

/* One city */

async function seedsFor(city: string): Promise<{ category: ListingCategory; seed: ListingSeed }[]> {
  const out: { category: ListingCategory; seed: ListingSeed }[] = [];
  for (const category of LISTING_CATEGORIES) {
    const file = path.join(ROOT, "src/content/listings", city, `${category}.ts`);
    if (!existsSync(file)) continue;
    const seeds: ListingSeed[] = (await import(pathToFileURL(file).href)).default;
    for (const seed of seeds) out.push({ category, seed });
  }
  return out;
}

async function enrichCity(city: string): Promise<{ found: Record<string, Found>; stations: Station[]; report: string[] }> {
  console.log(`\n${city}`);
  const all = await seedsFor(city);
  const report: string[] = [`# ${city}`, ""];
  const found: Record<string, Found> = {};
  const idOf = (category: ListingCategory, seed: ListingSeed) => `${city}/${category}/${seed.slug}`;

  // 1. Wikipedia titles to Wikidata ids.
  const titles = [...new Set(all.map((x) => x.seed.find?.wikipedia).filter((x): x is string => Boolean(x)))];
  const qids = await qidsFor(titles, report);
  for (const t of titles) if (!qids.has(t)) report.push(`- no Wikipedia article called "${t}"`);

  // 2. OpenStreetMap: places to eat and stay in the central box, and anything tagged with one of our Wikidata ids.
  const box = boxOf(city);
  const food = await overpass(`[out:json][timeout:120];(nwr["amenity"~"^(restaurant|cafe|bar|pub|fast_food|ice_cream|biergarten|marketplace|food_court)$"]["name"](${box});nwr["shop"~"^(bakery|pastry|deli|confectionery|chocolate|coffee|wine|tea)$"]["name"](${box}););out tags center;`, `${city} food and drink`);
  const stays = await overpass(`[out:json][timeout:120];nwr["tourism"~"^(hotel|hostel|guest_house|apartment|motel)$"]["name"](${box});out tags center;`, `${city} places to stay`);
  const pools: Record<ListingCategory, Element[]> = { food, "where-to-stay": stays, "things-to-do": [], events: [] };

  const byName = new Map<string, Element>();
  for (const { category, seed } of all) {
    const id = idOf(category, seed);
    const forced = OVERRIDES[id];
    if (forced?.skip) continue;
    if (forced?.osm) {
      // A hand-picked element can come from either set: a market is a thing to do and a place to eat.
      const hit = [...food, ...stays].find((e) => ref(e) === forced.osm);
      if (hit) byName.set(id, hit);
      else report.push(`- ${id}: override ${forced.osm} is not in the data we fetched`);
      continue;
    }
    if (category !== "food" && category !== "where-to-stay") continue;
    if (seed.find?.wikipedia && qids.has(seed.find.wikipedia)) continue;
    const pool = pools[category];
    const matches = matchByName(city, category, seed, pool);
    const [best, second] = matches;
    if (best && !best.loose && best.score >= 84 && (!second || best.score - second.score >= 6)) {
      byName.set(id, best.e);
      report.push(`- ${id}: matched ${ref(best.e)} "${best.e.tags?.name}" (${Math.round(best.score)}: ${best.why})`);
    } else if (best) {
      report.push(`- ${id}: UNSURE. Candidates: ${matches.slice(0, 4).map((m) => `${ref(m.e)} "${m.e.tags?.name}" ${m.e.tags?.["addr:street"] ?? ""} (${Math.round(m.score)}: ${m.why})`).join("; ")}`);
    } else report.push(`- ${id}: NOT FOUND in OpenStreetMap by name`);
  }

  const wanted = new Set<string>(qids.values());
  for (const e of byName.values()) if (e.tags?.wikidata) wanted.add(e.tags.wikidata);
  const tagged = wanted.size
    ? await overpass(`[out:json][timeout:120];nwr["wikidata"~"^(${[...wanted].sort().join("|")})$"](${boxOf(city, 0.25)});out tags center;`, `${city} features tagged with our Wikidata ids`)
    : [];
  const byQid = new Map<string, Element>();
  const rank = (e: Element) => (e.tags?.opening_hours ? 4 : 0) + (e.tags?.["addr:street"] ? 2 : 0) + (e.type === "relation" ? 1.5 : e.type === "way" ? 1 : 0);
  for (const e of tagged) {
    const q = e.tags!.wikidata;
    if (!byQid.has(q) || rank(e) > rank(byQid.get(q)!)) byQid.set(q, e);
  }

  // 3. Wikidata facts and Commons photo details.
  const entities = await entitiesFor([...wanted].sort());
  const files = [...new Set([...entities.values()].map((e) => e.image).filter((x): x is string => Boolean(x)))].sort();
  const images = await imagesFor(files);

  // 4. Put each listing together.
  const known = new Map<string, Found>();
  for (const { category, seed } of all) {
    const id = idOf(category, seed);
    const forced = OVERRIDES[id];
    if (forced?.skip) {
      report.push(`- ${id}: skipped (${forced.skip})`);
      continue;
    }
    const named = byName.get(id);
    const qid = (seed.find?.wikipedia && qids.get(seed.find.wikipedia)) || named?.tags?.wikidata;
    const entity = qid ? entities.get(qid) : undefined;
    const tagged = qid ? byQid.get(qid) : undefined;
    const osm = named ?? tagged;
    const facts = factsOf(city, osm?.tags);
    let f: Found | undefined;

    const anchor = seed.find?.anchor;
    const roams = category === "events" || ["walk", "tour", "show"].includes(seed.type);
    const ring = AREA_SHAPES[city]?.[seed.area];
    // A search result far from the neighborhood the listing is filed under is another place with the same name.
    const plausible = (place: Place | undefined, what: string): Place | undefined => {
      if (!place) return undefined;
      const km = ring ? metersBetween([Number(place.lon), Number(place.lat)], centroid(ring)) / 1000 : 0;
      if (km <= 3) return place;
      report.push(`- ${id}: ${what} gave "${place.display_name}", ${km.toFixed(1)} km from ${seed.area}. Not used.`);
      return undefined;
    };
    if (anchor && (roams || !entity?.lng)) {
      // The starting point is often a place we already list: use its position.
      const listed = forced?.search ? undefined : known.get(strip(anchor));
      if (listed) f = { lng: listed.lng, lat: listed.lat, from: listed.from, osm: listed.osm, near: anchor };
      else {
        const place = plausible(await search(city, forced?.search ?? `${anchor}, ${CITIES[city].localName}`), `starting point "${anchor}"`);
        if (place) {
          f = { lng: round(Number(place.lon)), lat: round(Number(place.lat)), from: "osm", osm: `${place.osm_type}/${place.osm_id}`, near: anchor };
          report.push(`- ${id}: starting point "${anchor}" found as "${place.display_name}"`);
        } else report.push(`- ${id}: starting point "${anchor}" NOT FOUND`);
      }
    }
    if (!f && named) f = { lng: round(at(named)[0]), lat: round(at(named)[1]), from: "osm", osm: ref(named) };
    if (!f && entity?.lng !== undefined && entity.lat !== undefined) f = { lng: round(entity.lng), lat: round(entity.lat), from: "wikidata" };
    if (!f && tagged) f = { lng: round(at(tagged)[0]), lat: round(at(tagged)[1]), from: "osm", osm: ref(tagged) };
    if (!f && !anchor && (category === "things-to-do" || forced?.search)) {
      let place = plausible(await search(city, forced?.search ?? `${seed.find?.name ?? seed.localName ?? seed.name}, ${CITIES[city].localName}`), "a search by name");
      // The search can land on something else at the same address (a stall inside a market, say). Its facts are not ours to use.
      const mine = [seed.find?.name, seed.name, seed.localName].filter((x): x is string => Boolean(x)).map(core);
      const theirs = core(place?.name ?? "");
      if (place && !forced?.search && !mine.some((m) => theirs.length >= 4 && (m.includes(theirs) || theirs.includes(m)))) {
        report.push(`- ${id}: a search by name gave "${place.display_name}", which is not the same name. Not used.`);
        place = undefined;
      }
      if (place) {
        f = { lng: round(Number(place.lon)), lat: round(Number(place.lat)), from: "osm", osm: `${place.osm_type}/${place.osm_id}`, ...factsOf(city, place.extratags ?? {}), address: placeAddress(city, place) };
        report.push(`- ${id}: found by search as "${place.display_name}"`);
      }
    }
    if (!f) {
      report.push(`- ${id}: NO POSITION, left out`);
      continue;
    }
    if (!f.near) {
      if (osm && !f.osm) f.osm = ref(osm);
      f.address ??= facts.address;
      f.hours ??= facts.hours;
      f.wheelchair ??= facts.wheelchair;
    }
    f.website ??= entity?.website ?? facts.website;
    if (qid) f.wikidata = qid;
    if (entity?.wikipedia) f.wikipedia = entity.wikipedia;
    const image = entity?.image && !forced?.noPhoto ? images.get(entity.image) : undefined;
    if (image) f.image = { ...image, label: entity?.label ?? seed.name };
    // A street address for places that have a front door but no address in the data.
    if (!f.address && !f.near && !roams && seed.area !== "further-out") f.address = placeAddress(city, await reverse(f.lng, f.lat));
    found[id] = JSON.parse(JSON.stringify(f));
    if (!f.near) for (const n of [seed.name, seed.localName, seed.find?.name]) if (n && !known.has(strip(n))) known.set(strip(n), f);
  }

  // Which area each pin actually falls in, for the review.
  for (const { category, seed } of all) {
    const f = found[idOf(category, seed)];
    if (!f || seed.area === "further-out") continue;
    const inside = Object.entries(AREA_SHAPES[city] ?? {}).find(([, ring]) => inRing([f.lng, f.lat], ring))?.[0];
    if (inside !== seed.area) report.push(`- ${idOf(category, seed)}: filed under ${seed.area} but the pin is in ${inside ?? "no outlined area"} (${f.lat}, ${f.lng})`);
  }

  const stations = await stationsFor(city);
  const counts = LISTING_CATEGORIES.map((c) => `${c} ${all.filter((x) => x.category === c && found[idOf(c, x.seed)]).length}/${all.filter((x) => x.category === c).length}`);
  console.log(`  listings with a position: ${counts.join(", ")}; stations ${stations.length}`);
  report.unshift(`Found: ${counts.join(", ")}. Areas: ${AREAS[city].length}. Stations: ${stations.length}.`, "");
  return { found, stations, report };
}

async function main() {
  const outFile = path.join(ROOT, "src/content/listings/open-data.json");
  const stationFile = path.join(ROOT, "src/content/geo/stations.json");
  const before = existsSync(outFile) ? JSON.parse(readFileSync(outFile, "utf8")) : { retrieved: "", listings: {} };
  const stationsBefore = existsSync(stationFile) ? JSON.parse(readFileSync(stationFile, "utf8")) : {};
  const listings: Record<string, Found> = {};
  const stations: Record<string, Station[]> = {};
  for (const city of Object.keys(CITIES)) {
    if (ONLY && city !== ONLY) {
      for (const [id, f] of Object.entries(before.listings as Record<string, Found>)) if (id.startsWith(`${city}/`)) listings[id] = f;
      stations[city] = stationsBefore[city] ?? [];
      continue;
    }
    const r = await enrichCity(city);
    Object.assign(listings, r.found);
    stations[city] = r.stations;
    writeFileSync(path.join(CACHE, `report-${city}.md`), r.report.join("\n") + "\n");
  }
  const sorted = Object.fromEntries(Object.entries(listings).sort(([a], [b]) => a.localeCompare(b)));
  const retrieved = OFFLINE && before.retrieved ? before.retrieved : new Date().toISOString().slice(0, 10);
  writeFileSync(outFile, JSON.stringify({ retrieved, listings: sorted }, null, 1) + "\n");
  writeFileSync(stationFile, JSON.stringify(stations, null, 1) + "\n");
  console.log(`\nWrote ${Object.keys(sorted).length} listings to ${path.relative(ROOT, outFile)}. Reports are in ${CACHE}.`);
}

main().catch((e) => {
  console.error(e.message ?? e);
  process.exit(1);
});
