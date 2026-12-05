import type { Destination } from "@/lib/types";
import { destinations, guidePath } from "@/lib/content";
import { placePairPath } from "@/lib/compare";

export type ConceptId = 1 | 2 | 3;

/** Every direction mirrors the live URL shapes under its own prefix. */
export const cpath = (n: ConceptId, path = "") => `/concepts/${n}${path}`;
export const cGuide = (n: ConceptId, d: Destination, tab = "") => cpath(n, guidePath(d, tab));
/** Each pair has one page, with the two places in registry order (see fullPairs), so links always use that order. */
export const cCompare = (n: ConceptId, a: string, b: string) => {
  const at = (slug: string) => destinations.findIndex((d) => d.slug === slug);
  return cpath(n, at(a) <= at(b) ? placePairPath(a, b) : placePairPath(b, a));
};
export const cChat = (n: ConceptId, slug: string) => cpath(n, `/chat/${slug}`);
export const cSignup = (n: ConceptId) => cpath(n, "/signup");
