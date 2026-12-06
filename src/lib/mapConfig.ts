// Where the map's background tiles come from. The map itself (style, pins,
// areas, routes) is ours; only the street-level vector tiles are served by
// someone else. The default is OpenFreeMap's public server: OpenStreetMap data
// in the OpenMapTiles layout, no key and no sign-up.
//
// To switch provider, set NEXT_PUBLIC_MAP_TILES to the TileJSON address of any
// source in the OpenMapTiles layout (a self-hosted tile server, MapTiler, ...)
// and NEXT_PUBLIC_MAP_GLYPHS to its font address. Nothing else changes.

export const MAP_TILES = process.env.NEXT_PUBLIC_MAP_TILES ?? "https://tiles.openfreemap.org/planet";
export const MAP_GLYPHS = process.env.NEXT_PUBLIC_MAP_GLYPHS ?? "https://tiles.openfreemap.org/fonts/{fontstack}/{range}.pbf";

/** Fonts the tile provider serves. OpenFreeMap and MapTiler both carry these. */
export const MAP_FONTS = { regular: ["Noto Sans Regular"], bold: ["Noto Sans Bold"], italic: ["Noto Sans Italic"] };

/** Who to credit under every live map. Change this with the tile source. */
export const MAP_CREDITS: { label: string; href: string }[] = [
  { label: "© OpenStreetMap contributors", href: "https://www.openstreetmap.org/copyright" },
  { label: "© OpenMapTiles", href: "https://openmaptiles.org/" },
  { label: "OpenFreeMap", href: "https://openfreemap.org/" },
];
