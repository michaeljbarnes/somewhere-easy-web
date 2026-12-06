import type { ReactNode } from "react";
import { CITIES } from "@/content/geo/cities";
import { MAPS, project } from "@/lib/maps";
import { CITY_MAP, type Pin } from "@/lib/pins";
import { SketchDrawing, sketchNote } from "../SketchMap";
import { MapFrame, type MapFrameProps } from "./MapFrame";
import { central, type MapLine, type MapPin, type MapShape } from "./types";

// The one map every city page uses. The server draws the sketch (which is all
// there is without JavaScript); the same pins, areas and routes are handed to
// the live map, which loads only when asked for.

export function CityMap({
  city,
  pins,
  areas = [],
  routes = [],
  areaNames = "show",
  alt,
  caption,
  ...frame
}: {
  /** The city's slug. It must have a sketch (see src/lib/maps.ts) and an entry in src/content/geo/cities.ts. */
  city: string;
  pins: MapPin[];
  areas?: MapShape[];
  routes?: MapLine[];
  /** Whether the sketch letters each area's name inside its outline. */
  areaNames?: "show" | "hide";
  /** What the map shows, for people who can't see it. */
  alt: string;
  caption?: ReactNode;
} & Pick<MapFrameProps, "load" | "size" | "cluster" | "fit" | "className">) {
  const m = MAPS[city];
  const geo = CITIES[city];
  if (!m || !geo) return null;

  const onSketch = ([lng, lat]: [number, number]) => {
    const [x, y] = project(m, lat, lng);
    return x >= 0 && x <= m.w && y >= 0 && y <= m.h;
  };
  const drawn = pins.filter((p) => onSketch([p.lng, p.lat]));
  const off = pins.length - drawn.length;
  const sketchPins: Pin[] = [
    ...(areaNames === "show" ? areas.filter((a) => onSketch(a.center)).map((a): Pin => ({ lng: a.center[0], lat: a.center[1], label: a.name, mark: "none" })) : []),
    ...drawn.map((p): Pin => ({ lng: p.lng, lat: p.lat, n: p.n, tone: p.tone })),
  ];
  const far = pins.length - central(pins, geo.box).length;
  const note = `${off ? `${off === 1 ? "One place is" : `${off} places are`} further out than this sketch reaches. ` : ""}${sketchNote(city)}`;

  return (
    <MapFrame
      {...frame}
      sketch={<SketchDrawing id={city} pins={sketchPins} alt={alt} areas={areas.map((a) => a.ring)} routes={routes.map((r) => r.path)} water={CITY_MAP[city]?.water} bar={CITY_MAP[city]?.bar} />}
      ratio={m.w / m.h}
      sketchNote={note}
      caption={caption}
      label={alt}
      liveNote={far ? `${far === 1 ? "One is" : `${far} are`} further out. Zoom out to see ${far === 1 ? "it" : "them"}.` : undefined}
      view={{ city, center: geo.center, zoom: geo.zoom, box: geo.box }}
      pins={pins}
      areas={areas}
      routes={routes}
    />
  );
}
