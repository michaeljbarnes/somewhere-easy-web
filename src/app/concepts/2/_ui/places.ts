import type { Destination, Place } from "@/lib/types";
import { placesFor } from "../../_shared/content";
import { sightGroups } from "../../_shared/editorial";
import { isFullGuide } from "../../_shared/content";
import { labelSide } from "./kit";
import type { Pin } from "./Map";

export interface Numbered {
  p: Place;
  n: number;
  must: boolean;
}

/** Every place in a guide, numbered in the order the guide lists them. The map uses the same numbers. */
export function numberedPlaces(slug: string): Numbered[] {
  let n = 0;
  return sightGroups(slug).flatMap((g) => g.places.map((p) => ({ p, n: ++n, must: g.tier === "must-see" })));
}

export const placePins = (list: Numbered[]): Pin[] =>
  list.map(({ p, n, must }) => ({ lat: p.coordinates.lat, lng: p.coordinates.lng, n, tone: must ? "stamp" : "ink" }));

/**
 * Pins for a list of guides on a country or region map, each lettered with its
 * name. Red pins have a full guide.
 */
export function guidePins(places: Destination[], pins: "named" | "numbered" = "named"): Pin[] {
  return places.map((x, i) => ({
    lat: x.coordinates.lat,
    lng: x.coordinates.lng,
    n: pins === "numbered" ? i + 1 : undefined,
    label: x.name,
    side: labelSide(x.slug),
    tone: isFullGuide(x) ? "stamp" : "ink",
  }));
}

/** Where to letter a neighborhood's name: the middle of the places we list there. */
export function hoodPins(d: Destination): Pin[] {
  const all = placesFor(d.slug);
  return (d.neighborhoods ?? []).flatMap((h) => {
    const here = all.filter((p) => p.neighborhood === h.name);
    if (!here.length) return [];
    const lat = here.reduce((s, p) => s + p.coordinates.lat, 0) / here.length;
    const lng = here.reduce((s, p) => s + p.coordinates.lng, 0) / here.length;
    return [{ lat, lng, label: h.name }];
  });
}

/** Hand placement for each city map: the river's name, and which corner is clear for the scale bar. */
export const CITY_MAP: Record<string, { water?: { name: string; x: number; y: number; turn?: number }; bar?: "l" | "r" }> = {
  rome: { water: { name: "Tiber", x: 196, y: 372, turn: -58 }, bar: "l" },
  london: { water: { name: "Thames", x: 300, y: 262 }, bar: "l" },
};
