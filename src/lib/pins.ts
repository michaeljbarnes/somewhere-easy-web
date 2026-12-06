import type { Destination, Place } from "./types";
import { sightGroups } from "./editorial";
import { isFullGuide, placesFor } from "./shown";

export interface Pin {
  lat: number;
  lng: number;
  /** The number in the pin. Leave it out for a plain dot. */
  n?: number;
  /** A hand-lettered name beside the pin. */
  label?: string;
  /** The side the name would like to sit on. It moves if it would run off the map. */
  side?: "l" | "r";
  tone?: "ink" | "stamp";
  /** "none" letters the name alone, with no dot: for a neighborhood's name inside its outline. */
  mark?: "dot" | "none";
}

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

/** Which side of its pin a place's name is lettered on, so it lands on open water where it can. */
const LABEL_LEFT = new Set(["rome", "florence", "lisbon"]);
const labelSide = (slug: string): "l" | "r" => (LABEL_LEFT.has(slug) ? "l" : "r");

/**
 * Pins for a list of guides on a country or region map. Named pins carry the
 * place's name; numbered pins match the list beside the map. Red pins have a
 * full guide.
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
