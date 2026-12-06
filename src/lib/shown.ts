// The guide records as the pages show them.
//
// "Somewhere Easy" means "get somewhere, easily": the ease is in the planning
// and booking, not in the place. The sample content was written before that
// was settled, and a few of its lines still call a place easy or hard. Pages
// read the records through this file, which rewords those lines and adds
// nothing factual. Metadata, the sitemap and the chat still read the records
// as written (`@/lib/content`). Delete REWORDED once the sample content itself
// is rewritten.

import type { Destination, Place } from "./types";
import * as registry from "./content";

export { bestMonths, guidePath, isFullGuide } from "./content";

const REWORDED: Record<string, string> = {
  "The easiest big-city trip abroad for Americans: English-speaking, direct flights from most hubs, world-class free museums and transit you use with a tap of your card.":
    "English-speaking, with direct flights from most US hubs, world-class free museums and transit you use with a tap of your card.",
  "The easiest first trip abroad; recommends free museums and one splurge show.":
    "Recommends it as a first trip abroad, with free museums and one splurge show.",
  "Art, food and coastline in one long, easy-to-love country. Most first trips pair Rome with Florence or Venice.":
    "Art, food and coastline in one long country. Most first trips pair Rome with Florence or Venice.",
  "Good value, mild weather and an easy, friendly first taste of Europe.": "Good value, mild weather and a friendly first taste of Europe.",
  "Easy trains between countries": "Trains between countries",
  "Eating well is easy and affordable, from pizza al taglio to long Sunday lunches":
    "Eating well is affordable, from pizza al taglio to long Sunday lunches",
  "Cobblestones, steep steps and patchy step-free access make Rome hard work with a wheelchair or stroller.":
    "Cobblestones, steep steps and patchy step-free access get in the way of a wheelchair or stroller.",
  "Cliffside towns, lemon groves and boat days; beautiful and a little hard to get around.":
    "Cliffside towns, lemon groves and boat days; beautiful, and worth planning your transport for.",
  "Free, central and easy to do in two hours.": "Free, central and done in two hours.",
};

const say = (text: string) => REWORDED[text] ?? text;

const reword = (d: Destination): Destination => ({
  ...d,
  summary: say(d.summary),
  whyGo: d.whyGo.map(say),
  notForNote: d.notForNote === undefined ? undefined : say(d.notForNote),
  expertReviews: d.expertReviews?.map((r) => ({ ...r, summary: say(r.summary) })),
});

const bySlug = new Map(registry.destinations.map((d) => [d.slug, reword(d)]));

/** The page's copy of a guide record. Use it on anything that comes straight from `@/lib/content`. */
export const shown = (d: Destination): Destination => bySlug.get(d.slug) ?? d;

export const destinations: Destination[] = registry.destinations.map(shown);
export const getDestination = (slug: string): Destination | undefined => bySlug.get(slug);
export const ancestry = (d: Destination): Destination[] => registry.ancestry(d).map(shown);
export const children = (d: Destination): Destination[] => registry.children(d).map(shown);

const rewordPlace = (p: Place): Place => ({ ...p, why: say(p.why) });
export const placesFor = (slug: string): Place[] => registry.placesFor(slug).map(rewordPlace);

export const fullGuides = (): Destination[] => destinations.filter(registry.isFullGuide);

/** Cities and regions: the places a trip actually goes to. */
export const visitable = (): Destination[] => destinations.filter((d) => d.level === "city" || d.level === "region");

/** The places under a hub, in the order the hub itself lists them. Editorial order, not a ranking. */
export function hubChildren(d: Destination): Destination[] {
  const listed = (d.topDestinations ?? []).flatMap((slug) => destinations.filter((x) => x.slug === slug));
  return listed.length ? listed : children(d);
}

/** Other guides under the same parent, full guides first. */
export function siblings(d: Destination): Destination[] {
  return destinations
    .filter((x) => x.parent === d.parent && x.slug !== d.slug)
    .sort((a, b) => Number(registry.isFullGuide(b)) - Number(registry.isFullGuide(a)));
}

/** World regions, their countries, and the places we cover in each. */
export function atlas(): { region: Destination; countries: { country: Destination; places: Destination[] }[] }[] {
  return destinations
    .filter((d) => d.level === "world-region")
    .map((region) => ({
      region,
      countries: hubChildren(region)
        .filter((c) => c.level === "country")
        .map((country) => ({ country, places: hubChildren(country) })),
    }));
}
