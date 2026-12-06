import { readState, toQuery, type SearchParams } from "@/lib/listings/query";
import { repo } from "@/lib/listings/repository";
import { LISTING_CATEGORIES } from "@/lib/listings/types";

// How many listings a set of filters would give. The phone filter sheet asks
// this as boxes are ticked, so its button can say "Show 12 results" before
// anyone commits. It takes the same query string as the browse page.

export async function GET(request: Request) {
  const url = new URL(request.url);
  const { listings, map } = repo();
  const city = url.searchParams.get("city") ?? "";
  const category = LISTING_CATEGORIES.find((c) => c === url.searchParams.get("category"));
  if (!category || !(await listings.cities()).includes(city)) return Response.json({ error: "Unknown list" }, { status: 400 });

  const params: SearchParams = {};
  for (const key of new Set(url.searchParams.keys())) params[key] = url.searchParams.getAll(key);
  const areas = await map.areas(city);
  const state = readState(params, category, areas.map((a) => a.slug));
  const result = await listings.list(toQuery(city, category, state, new Date(), 0));
  return Response.json({ total: result.total }, { headers: { "Cache-Control": "public, max-age=60" } });
}
