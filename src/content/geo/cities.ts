// Per-city settings for listings and the map: where the map opens, the box the
// open-data lookup searches, and the local clock for "open now".

export interface CityGeo {
  slug: string;
  /** IANA time zone, for "open now". */
  timeZone: string;
  /** Shown beside price levels: "€€", "££". */
  money: string;
  /** Where the map opens: [longitude, latitude] and zoom. */
  center: [number, number];
  zoom: number;
  /** The central area the open-data lookup covers: [west, south, east, north]. */
  box: [number, number, number, number];
  /** How the city is written in OpenStreetMap addresses. */
  localName: string;
  /** The language local names are in, so screen readers say them right. */
  lang: string;
  /** What people call a stop on the city's metro: "metro stop", "Tube station". */
  metro: string;
}

export const CITIES: Record<string, CityGeo> = {
  rome: {
    slug: "rome",
    timeZone: "Europe/Rome",
    money: "€",
    center: [12.4823, 41.8955],
    zoom: 12.4,
    box: [12.43, 41.845, 12.535, 41.94],
    localName: "Roma",
    lang: "it",
    metro: "metro stop",
  },
  london: {
    slug: "london",
    timeZone: "Europe/London",
    money: "£",
    center: [-0.1195, 51.5095],
    zoom: 11.9,
    box: [-0.225, 51.47, -0.04, 51.55],
    localName: "London",
    lang: "en",
    metro: "Tube station",
  },
};
