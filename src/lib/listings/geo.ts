import type { LineString, Point, Polygon } from "./types";

type LngLat = [number, number];

const R = 6371008.8;
const rad = (deg: number) => (deg * Math.PI) / 180;

/** Great-circle distance in meters. */
export function metersBetween(a: LngLat, b: LngLat): number {
  const dLat = rad(b[1] - a[1]);
  const dLng = rad(b[0] - a[0]);
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(rad(a[1])) * Math.cos(rad(b[1])) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(h));
}

export function inRing(p: LngLat, ring: LngLat[]): boolean {
  let inside = false;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const [xi, yi] = ring[i];
    const [xj, yj] = ring[j];
    if (yi > p[1] !== yj > p[1] && p[0] < ((xj - xi) * (p[1] - yi)) / (yj - yi) + xi) inside = !inside;
  }
  return inside;
}

export const inPolygon = (p: LngLat, shape: Polygon): boolean => inRing(p, shape.coordinates[0]);

/** The middle of a ring, weighted by area. */
export function centroid(ring: LngLat[]): LngLat {
  let a = 0;
  let x = 0;
  let y = 0;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const f = ring[j][0] * ring[i][1] - ring[i][0] * ring[j][1];
    a += f;
    x += (ring[j][0] + ring[i][0]) * f;
    y += (ring[j][1] + ring[i][1]) * f;
  }
  return a ? [x / (3 * a), y / (3 * a)] : ring[0];
}

export const closed = (ring: LngLat[]): LngLat[] => {
  const [first, last] = [ring[0], ring[ring.length - 1]];
  return first[0] === last[0] && first[1] === last[1] ? ring : [...ring, first];
};

export const point = (lng: number, lat: number): Point => ({ type: "Point", coordinates: [round(lng), round(lat)] });
export const polygon = (ring: LngLat[]): Polygon => ({ type: "Polygon", coordinates: [closed(ring)] });
export const line = (coords: LngLat[]): LineString => ({ type: "LineString", coordinates: coords });

/** Seven decimal places is about a centimeter: more than any source we use is good for. */
export const round = (n: number, places = 6): number => Math.round(n * 10 ** places) / 10 ** places;

export function lineKm(coords: LngLat[]): number {
  let m = 0;
  for (let i = 1; i < coords.length; i++) m += metersBetween(coords[i - 1], coords[i]);
  return Math.round(m / 100) / 10;
}

/** [west, south, east, north] around a set of points. */
export function boundsOf(points: LngLat[]): [number, number, number, number] | undefined {
  if (!points.length) return undefined;
  let [w, s, e, n] = [Infinity, Infinity, -Infinity, -Infinity];
  for (const [x, y] of points) {
    w = Math.min(w, x);
    s = Math.min(s, y);
    e = Math.max(e, x);
    n = Math.max(n, y);
  }
  return [w, s, e, n];
}

/** A walk is longer than the straight line: streets bend. This is a rough guide, and we say so. */
export function walkMinutes(meters: number): number {
  return Math.max(1, Math.round((meters * 1.3) / 80));
}

/** "250 m", "1.2 km" */
export function distanceText(meters: number): string {
  if (meters < 950) return `${Math.max(50, Math.round(meters / 50) * 50)} m`;
  return `${(meters / 1000).toFixed(1)} km`;
}
