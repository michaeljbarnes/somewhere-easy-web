import type { LayerSpecification, StyleSpecification } from "maplibre-gl";
import { MAP_FONTS, MAP_GLYPHS, MAP_TILES } from "@/lib/mapConfig";

// The Field Guide map style: paper land, pale water, pencil streets, and
// little else. It is built from the site's own color tokens, so the map and
// the page can never drift apart. The layer names follow the OpenMapTiles
// layout, which is what the tile source serves.

export interface Palette {
  land: string;
  sea: string;
  shoal: string;
  ink: string;
  soft: string;
  pencil: string;
  sun: string;
  stamp: string;
  moss: string;
  tape: string;
}

const TOKENS: (keyof Palette)[] = ["land", "sea", "shoal", "ink", "soft", "pencil", "sun", "stamp", "moss", "tape"];

/** Read the palette from the page's CSS variables. */
export function readPalette(): Palette {
  const css = getComputedStyle(document.documentElement);
  return Object.fromEntries(TOKENS.map((t) => [t, css.getPropertyValue(`--color-${t}`).trim()])) as unknown as Palette;
}

type Stops = [zoom: number, value: number][];
const zoomed = (stops: Stops) => ["interpolate", ["exponential", 1.5], ["zoom"], ...stops.flat()];
const oneOf = (key: string, values: string[]) => ["in", ["get", key], ["literal", values]];
const NAME = ["coalesce", ["get", "name:en"], ["get", "name:latin"], ["get", "name"]];

export function fieldGuideStyle(c: Palette): StyleSpecification {
  const road = (id: string, classes: string[], opacity: number, width: Stops, minzoom: number, paint: object = {}) => ({
    id,
    type: "line",
    source: "tiles",
    "source-layer": "transportation",
    minzoom,
    filter: ["all", oneOf("class", classes), ["!=", ["get", "brunnel"], "tunnel"]],
    layout: { "line-cap": "round", "line-join": "round" },
    paint: { "line-color": c.pencil, "line-opacity": opacity, "line-width": zoomed(width), ...paint },
  });
  const label = (id: string, layer: string, zooms: { minzoom?: number; maxzoom?: number }, size: Stops, font: string[], color: string, layout: object = {}, filter?: unknown[]) => ({
    id,
    type: "symbol",
    source: "tiles",
    "source-layer": layer,
    ...zooms,
    ...(filter ? { filter } : {}),
    layout: { "text-field": NAME, "text-font": font, "text-size": zoomed(size), "text-max-width": 7, ...layout },
    paint: { "text-color": color, "text-halo-color": c.land, "text-halo-width": 1.6 },
  });

  const layers = [
    { id: "land", type: "background", paint: { "background-color": c.land } },
    { id: "green", type: "fill", source: "tiles", "source-layer": "landcover", filter: oneOf("class", ["wood", "grass"]), paint: { "fill-color": c.moss, "fill-opacity": 0.08 } },
    { id: "parks", type: "fill", source: "tiles", "source-layer": "park", paint: { "fill-color": c.moss, "fill-opacity": 0.1 } },
    { id: "water", type: "fill", source: "tiles", "source-layer": "water", filter: ["!=", ["get", "brunnel"], "tunnel"], paint: { "fill-color": c.shoal } },
    { id: "streams", type: "line", source: "tiles", "source-layer": "waterway", minzoom: 12, paint: { "line-color": c.shoal, "line-width": zoomed([[12, 1], [18, 6]]) } },
    { id: "buildings", type: "fill", source: "tiles", "source-layer": "building", minzoom: 15, paint: { "fill-color": c.ink, "fill-opacity": 0.05 } },
    road("paths", ["path", "pedestrian"], 0.5, [[14, 0.5], [18, 2]], 14.5, { "line-dasharray": [1, 2] }),
    road("small-streets", ["minor", "service"], 0.45, [[12, 0.4], [14, 1], [18, 6]], 12.5),
    road("streets", ["tertiary", "secondary"], 0.7, [[10, 0.5], [14, 1.6], [18, 9]], 10.5),
    road("main-roads", ["primary", "trunk", "motorway"], 0.9, [[8, 0.6], [14, 2.2], [18, 11]], 7),
    { ...road("rail", ["rail", "transit"], 0.55, [[11, 0.6], [18, 2]], 11, { "line-color": c.soft, "line-dasharray": [4, 3] }), layout: {} },
    label("water-names", "water_name", { minzoom: 11 }, [[11, 11], [16, 14]], MAP_FONTS.italic, c.soft, { "symbol-placement": "line", "text-letter-spacing": 0.15 }),
    label("street-names", "transportation_name", { minzoom: 15 }, [[15, 10.5], [18, 13]], MAP_FONTS.regular, c.soft, { "symbol-placement": "line", "symbol-spacing": 320 }),
    label("district-names", "place", { minzoom: 13.5 }, [[13, 10.5], [16, 13]], MAP_FONTS.regular, c.pencil, { "text-transform": "uppercase", "text-letter-spacing": 0.1 }, oneOf("class", ["suburb", "quarter", "neighbourhood"])),
    label("town-names", "place", { maxzoom: 12 }, [[5, 12], [12, 16]], MAP_FONTS.bold, c.ink, {}, oneOf("class", ["city", "town"])),
  ];

  return {
    version: 8,
    glyphs: MAP_GLYPHS,
    sources: { tiles: { type: "vector", url: MAP_TILES } },
    layers: layers as LayerSpecification[],
  };
}
