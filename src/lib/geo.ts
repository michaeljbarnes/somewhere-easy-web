// Distance, flight time and drive time from the traveler's home airport.

export interface HomeAirport {
  code: string;
  city: string;
  country: string;
  continent: "north-america" | "europe" | "asia" | "oceania" | "south-america" | "africa";
  lat: number;
  lng: number;
}

// Launch market is the US, but the list is built for world travelers.
export const HOME_AIRPORTS: HomeAirport[] = [
  { code: "JFK", city: "New York", country: "US", continent: "north-america", lat: 40.6413, lng: -73.7781 },
  { code: "EWR", city: "Newark", country: "US", continent: "north-america", lat: 40.6895, lng: -74.1745 },
  { code: "BOS", city: "Boston", country: "US", continent: "north-america", lat: 42.3656, lng: -71.0096 },
  { code: "IAD", city: "Washington, DC", country: "US", continent: "north-america", lat: 38.9531, lng: -77.4565 },
  { code: "ATL", city: "Atlanta", country: "US", continent: "north-america", lat: 33.6407, lng: -84.4277 },
  { code: "MIA", city: "Miami", country: "US", continent: "north-america", lat: 25.7959, lng: -80.287 },
  { code: "ORD", city: "Chicago", country: "US", continent: "north-america", lat: 41.9742, lng: -87.9073 },
  { code: "DFW", city: "Dallas", country: "US", continent: "north-america", lat: 32.8998, lng: -97.0403 },
  { code: "DEN", city: "Denver", country: "US", continent: "north-america", lat: 39.8561, lng: -104.6737 },
  { code: "SEA", city: "Seattle", country: "US", continent: "north-america", lat: 47.4502, lng: -122.3088 },
  { code: "SFO", city: "San Francisco", country: "US", continent: "north-america", lat: 37.6213, lng: -122.379 },
  { code: "LAX", city: "Los Angeles", country: "US", continent: "north-america", lat: 33.9416, lng: -118.4085 },
  { code: "YYZ", city: "Toronto", country: "CA", continent: "north-america", lat: 43.6777, lng: -79.6248 },
  { code: "LHR", city: "London", country: "GB", continent: "europe", lat: 51.47, lng: -0.4543 },
  { code: "CDG", city: "Paris", country: "FR", continent: "europe", lat: 49.0097, lng: 2.5479 },
  { code: "MXP", city: "Milan", country: "IT", continent: "europe", lat: 45.63, lng: 8.7231 },
];

export const DEFAULT_AIRPORT = "JFK";

export function airportByCode(code: string): HomeAirport {
  return HOME_AIRPORTS.find((a) => a.code === code) ?? HOME_AIRPORTS[0];
}

export function distanceKm(a: { lat: number; lng: number }, b: { lat: number; lng: number }): number {
  const R = 6371;
  const toRad = (d: number) => (d * Math.PI) / 180;
  const dLat = toRad(b.lat - a.lat);
  const dLng = toRad(b.lng - a.lng);
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(toRad(a.lat)) * Math.cos(toRad(b.lat)) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(h));
}

export interface TravelTime {
  hours: number;
  direct: boolean;
  /** True when the number comes from a known route rather than an estimate. */
  known: boolean;
}

/** Known direct block time if we have it, otherwise a rough estimate with one connection. */
export function flightTime(
  from: HomeAirport,
  to: { coordinates: { lat: number; lng: number }; gettingThere?: { directFrom: Record<string, number> } },
): TravelTime {
  const known = to.gettingThere?.directFrom[from.code];
  if (known) return { hours: known, direct: true, known: true };
  const km = distanceKm(from, to.coordinates);
  if (km < 300) return { hours: 0, direct: true, known: false };
  // About 800 km/h cruise plus taxi and climb; add a connection for long trips.
  const direct = km < 3000;
  const hours = km / 800 + 0.7 + (direct ? 0 : 2.5);
  return { hours: Math.round(hours * 2) / 2, direct, known: false };
}

/** Rough drive time; only meaningful on the same continent and under about 8 hours. */
export function driveTime(from: HomeAirport, to: { lat: number; lng: number }, sameContinent: boolean): number | null {
  if (!sameContinent) return null;
  const hours = (distanceKm(from, to) * 1.3) / 85;
  return hours <= 8 ? Math.round(hours * 2) / 2 : null;
}

export function formatHours(h: number): string {
  if (h < 1) return `${Math.round(h * 60)}m`;
  const whole = Math.floor(h);
  const mins = Math.round((h - whole) * 60);
  return mins ? `${whole}h ${mins}m` : `${whole}h`;
}
