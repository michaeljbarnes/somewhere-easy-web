import type { ListingCategory, ListingSeed } from "@/lib/listings/types";
import londonEvents from "./london/events";
import londonFood from "./london/food";
import londonThings from "./london/things-to-do";
import londonStays from "./london/where-to-stay";
import romeEvents from "./rome/events";
import romeFood from "./rome/food";
import romeThings from "./rome/things-to-do";
import romeStays from "./rome/where-to-stay";

// SAMPLE CONTENT. The words are ours, written from general knowledge and not
// yet checked by an editor. The facts beside them (position, address, hours,
// links, photos) are in open-data.json, fetched by scripts/listings/enrich.ts.
export const SEEDS: Record<string, Record<ListingCategory, ListingSeed[]>> = {
  rome: { "things-to-do": romeThings, food: romeFood, "where-to-stay": romeStays, events: romeEvents },
  london: { "things-to-do": londonThings, food: londonFood, "where-to-stay": londonStays, events: londonEvents },
};
