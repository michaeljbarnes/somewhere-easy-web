import { listingPath } from "@/lib/listings/paths";
import { repo } from "@/lib/listings/repository";

// Our own map layer, as GeoJSON: one address per city and layer. The live map
// reads station points from here; anything else that wants our geodata (the
// app, a print map) can read the same files. They are built ahead of time.

const LAYERS = ["listings", "areas", "points", "routes"] as const;
type Layer = (typeof LAYERS)[number];

export const dynamic = "force-static";
export const dynamicParams = false;

export async function generateStaticParams(): Promise<{ city: string; layer: Layer }[]> {
  const cities = await repo().listings.cities();
  return cities.flatMap((city) => LAYERS.map((layer) => ({ city, layer })));
}

const feature = (geometry: unknown, properties: Record<string, unknown>) => ({ type: "Feature", geometry, properties });

async function features(city: string, layer: Layer) {
  const { listings, map } = repo();
  if (layer === "areas") return (await map.areas(city)).filter((a) => a.shape).map((a) => feature(a.shape, { id: a.id, name: a.name, covers: a.covers }));
  if (layer === "points") return (await map.points(city)).map((p) => feature(p.position, { id: p.id, name: p.name, kind: p.kind, serves: p.serves }));
  if (layer === "routes") return (await map.routes(city)).map((r) => feature(r.path, { id: r.id, name: r.name, kind: r.kind, km: r.km, stops: r.stops }));
  const all = (await listings.list({ city, perPage: 5000 })).items;
  return all.map((l) => feature(l.position, { id: l.id, name: l.name, category: l.category, type: l.type, area: l.area, pick: l.pick, approximate: l.positionApprox, url: listingPath(l) }));
}

export async function GET(_: Request, { params }: { params: Promise<{ city: string; layer: string }> }) {
  const { city, layer } = await params;
  const known = LAYERS.find((x) => x === layer);
  if (!known) return Response.json({ error: "Unknown layer" }, { status: 404 });
  return Response.json(
    { type: "FeatureCollection", attribution: "Somewhere Easy. Station and listing positions © OpenStreetMap contributors (ODbL) and Wikidata (CC0). Area outlines are our own rough sketches.", features: await features(city, known) },
    { headers: { "Content-Type": "application/geo+json" } },
  );
}
