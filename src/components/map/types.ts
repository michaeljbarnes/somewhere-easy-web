// What a map is asked to draw. Everything here comes from the repository
// (listings, areas, routes), cut down to what the map needs.

export type PinIcon = "things-to-do" | "food" | "where-to-stay" | "events";

export interface MapPin {
  id: string;
  lng: number;
  lat: number;
  /** The number in the pin, matching the list beside the map. Leave out for a category pin. */
  n?: number;
  /** Red for the ones not to miss, navy for the rest. */
  tone?: "ink" | "stamp";
  icon?: PinIcon;
  title: string;
  /** A typed line above the name on the pin's card: "Museum · Monti". */
  kind?: string;
  text?: string;
  href?: string;
}

export interface MapShape {
  id: string;
  name: string;
  /** [longitude, latitude] corners. */
  ring: [number, number][];
  center: [number, number];
}

export interface MapLine {
  id: string;
  name: string;
  path: [number, number][];
}

export interface MapView {
  city: string;
  center: [number, number];
  zoom: number;
  /** The central part of the city: [west, south, east, north]. */
  box?: [number, number, number, number];
}

/**
 * The pins a map frames when it opens: the ones in the central box, unless
 * most lie outside it. One place an hour out of town should not shrink the
 * whole center to a dot.
 */
export function central<T extends { lng: number; lat: number }>(pins: T[], box?: MapView["box"]): T[] {
  if (!box) return pins;
  const [west, south, east, north] = box;
  const inside = pins.filter((p) => p.lng >= west && p.lng <= east && p.lat >= south && p.lat <= north);
  return inside.length * 2 >= pins.length ? inside : pins;
}
