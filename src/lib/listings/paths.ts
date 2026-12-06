import { getDestination, guidePath } from "@/lib/content";
import type { Listing, ListingCategory } from "./types";

// Where the listing pages live. They hang off the city guide, under the tab
// they belong to:
//
//   /guides/europe/italy/rome/things-to-do          the guide's own tab (curated)
//   /guides/europe/italy/rome/things-to-do/all      every thing to do, with filters
//   /guides/europe/italy/rome/things-to-do/pantheon one listing
//   /guides/europe/italy/rome/search?q=...          search across the city

/** The last segment of a browse page. No listing may use it as its slug. */
export const BROWSE = "all";
export const SEARCH = "search";

export function cityPath(city: string): string {
  const d = getDestination(city);
  if (!d) throw new Error(`no guide for ${city}`);
  return guidePath(d);
}

export const browsePath = (city: string, category: ListingCategory): string => `${cityPath(city)}/${category}/${BROWSE}`;
export const listingPath = (l: Pick<Listing, "city" | "category" | "slug">): string => `${cityPath(l.city)}/${l.category}/${l.slug}`;
export const searchPath = (city: string): string => `${cityPath(city)}/${SEARCH}`;
