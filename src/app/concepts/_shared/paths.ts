import type { Destination } from "@/lib/types";
import { guidePath } from "@/lib/content";
import { placePairPath } from "@/lib/compare";

export type ConceptId = 1 | 2 | 3;

/** Every direction mirrors the live URL shapes under its own prefix. */
export const cpath = (n: ConceptId, path = "") => `/concepts/${n}${path}`;
export const cGuide = (n: ConceptId, d: Destination, tab = "") => cpath(n, guidePath(d, tab));
export const cCompare = (n: ConceptId, a: string, b: string) => cpath(n, placePairPath(a, b));
export const cChat = (n: ConceptId, slug: string) => cpath(n, `/chat/${slug}`);
export const cSignup = (n: ConceptId) => cpath(n, "/signup");
