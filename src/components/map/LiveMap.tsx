"use client";

import { Map as MapLibre, Marker, setWorkerUrl } from "maplibre-gl";
import { useEffect, useRef } from "react";
import Supercluster from "supercluster";
import { MAP_FONTS } from "@/lib/mapConfig";
import { fieldGuideStyle, readPalette } from "./style";
import { central, type MapLine, type MapPin, type MapShape, type MapView, type PinIcon } from "./types";

// The live map: our own style on MapLibre, with our pins, areas and routes on
// top. It is only ever loaded on demand (see MapFrame), so pages stay light.
// Pins are real buttons, so they work from the keyboard and with a screen reader.

setWorkerUrl(new URL("maplibre-gl/dist/maplibre-gl-worker.mjs", import.meta.url).href);

const ICONS: Record<PinIcon, string> = {
  "things-to-do": '<path d="M8 1.8l1.9 3.9 4.3.6-3.1 3 .7 4.3L8 11.6l-3.8 2 .7-4.3-3.1-3 4.3-.6z" fill="currentColor"/>',
  food: '<path d="M4.6 1.8v4a1.5 1.5 0 0 0 1 1.4v7M3.4 1.8v3.6M5.8 1.8v3.6M11.2 1.8c-1.4 1-2 2.6-2 4.5 0 1.2.6 1.9 1.6 2.1v5.8" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/>',
  "where-to-stay": '<path d="M1.8 12.8V4M1.8 9.8h12.4v3M14.2 9.8V8.4a2 2 0 0 0-2-2H7v3.4" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/><circle cx="4.4" cy="7.4" r="1.2" fill="currentColor"/>',
  events: '<path d="M2.6 4h10.8v9.6H2.6zM2.6 7.2h10.8M5.6 2.2v3M10.4 2.2v3" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>',
};

function pinButton(p: MapPin): HTMLButtonElement {
  const b = document.createElement("button");
  b.type = "button";
  b.className = "map-pin";
  b.dataset.tone = p.tone ?? "ink";
  b.setAttribute("aria-label", `${p.n !== undefined ? `${p.n}. ` : ""}${p.title}${p.kind ? `, ${p.kind}` : ""}`);
  const dot = document.createElement("span");
  dot.className = "map-pin-dot";
  if (p.n !== undefined) dot.textContent = String(p.n);
  else dot.innerHTML = `<svg viewBox="0 0 16 16" width="16" height="16">${ICONS[p.icon ?? "things-to-do"]}</svg>`;
  b.append(dot);
  return b;
}

function clusterButton(count: number): HTMLButtonElement {
  const b = document.createElement("button");
  b.type = "button";
  b.className = "map-pin map-cluster";
  b.setAttribute("aria-label", `${count} places here. Zoom in to see them.`);
  const dot = document.createElement("span");
  dot.className = "map-pin-dot";
  dot.textContent = String(count);
  b.append(dot);
  return b;
}

export interface LiveMapProps {
  view: MapView;
  pins: MapPin[];
  areas?: MapShape[];
  routes?: MapLine[];
  /** Group pins that sit on top of each other into a counted cluster. For maps with many pins. */
  cluster?: boolean;
  /** Open on the pins (the default) or on the whole city. */
  fit?: "pins" | "city";
  label: string;
  /** Put the keyboard on the map once it is ready: for a map someone just opened with a button. */
  focus?: boolean;
  selected: string | null;
  onSelect: (id: string | null, byKeyboard: boolean) => void;
  onFail: () => void;
}

export default function LiveMap({ view, pins, areas, routes, cluster = false, fit = "pins", label, focus = false, selected, onSelect, onFail }: LiveMapProps) {
  const box = useRef<HTMLDivElement>(null);
  const mapRef = useRef<MapLibre | null>(null);
  const drawRef = useRef<() => void>(() => {});
  const shown = useRef(new Map<string, Marker>());
  const state = useRef({ pins, selected, onSelect, onFail });
  state.current = { pins, selected, onSelect, onFail };

  useEffect(() => {
    if (!box.current) return;
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const c = readPalette();
    let map: MapLibre;
    try {
      map = new MapLibre({
        container: box.current,
        style: fieldGuideStyle(c),
        center: view.center,
        zoom: view.zoom,
        minZoom: 9,
        maxZoom: 18,
        attributionControl: false,
        // Two fingers (or Ctrl and scroll) to move the map, so it never traps the page's own scroll.
        cooperativeGestures: true, // pragma: allowlist secret
        dragRotate: false,
        pitchWithRotate: false,
        maxPitch: 0,
        fadeDuration: calm ? 0 : 200,
      });
    } catch {
      state.current.onFail();
      return;
    }
    mapRef.current = map;
    map.touchZoomRotate.disableRotation();
    map.keyboard.disableRotation();
    map.getCanvas().setAttribute("aria-label", `${label}. Use the arrow keys to move the map and plus or minus to zoom.`);
    if (focus) map.getCanvas().focus();

    let index: Supercluster<{ id: string }> | undefined;
    let indexed: MapPin[] | undefined;
    const markers = shown.current;

    const draw = () => {
      const list = state.current.pins;
      const want = new Map<string, () => Marker>();
      if (cluster) {
        if (indexed !== list) {
          index = new Supercluster<{ id: string }>({ radius: 52, maxZoom: 16 });
          index.load(list.map((p) => ({ type: "Feature", properties: { id: p.id }, geometry: { type: "Point", coordinates: [p.lng, p.lat] } })));
          indexed = list;
        }
        const byId = new Map(list.map((p) => [p.id, p]));
        // Rounding the zoom down keeps pins at least their own width apart on screen, so one never sits on another.
        for (const f of index!.getClusters([-180, -85, 180, 85], Math.floor(map.getZoom()))) {
          const [lng, lat] = f.geometry.coordinates as [number, number];
          const props = f.properties as { cluster?: boolean; cluster_id?: number; point_count?: number; id?: string };
          if (props.cluster) {
            const key = `cluster-${props.cluster_id}-${props.point_count}`;
            want.set(key, () => {
              const el = clusterButton(props.point_count ?? 0);
              el.addEventListener("click", (e) => {
                e.stopPropagation();
                map.easeTo({ center: [lng, lat], zoom: Math.min(index!.getClusterExpansionZoom(props.cluster_id!), 17), duration: calm ? 0 : 400 });
              });
              return new Marker({ element: el }).setLngLat([lng, lat]);
            });
          } else {
            const p = byId.get(props.id!)!;
            want.set(p.id, () => single(p));
          }
        }
      } else for (const p of list) want.set(p.id, () => single(p));

      for (const [key, m] of markers) {
        if (!want.has(key)) {
          m.remove();
          markers.delete(key);
        }
      }
      for (const [key, make] of want) if (!markers.has(key)) markers.set(key, make().addTo(map));
      mark();
    };

    const single = (p: MapPin) => {
      const el = pinButton(p);
      el.addEventListener("click", (e) => {
        e.stopPropagation();
        state.current.onSelect(p.id, e.detail === 0);
      });
      return new Marker({ element: el }).setLngLat([p.lng, p.lat]);
    };

    const mark = () => {
      for (const [key, m] of markers) {
        const el = m.getElement();
        if (key === state.current.selected) el.setAttribute("aria-current", "location");
        else el.removeAttribute("aria-current");
      }
    };
    drawRef.current = draw;

    const frame = () => {
      // The pins and any outlined areas set the frame. A route only does when there is nothing else to go by.
      const shown = [...central(state.current.pins, view.box).map((p) => [p.lng, p.lat] as [number, number]), ...(areas ?? []).flatMap((a) => a.ring)];
      const points = shown.length ? shown : (routes ?? []).flatMap((r) => r.path);
      if (fit === "city" || !points.length) return;
      if (points.length === 1) return map.jumpTo({ center: points[0], zoom: 15 });
      const lngs = points.map((p) => p[0]);
      const lats = points.map((p) => p[1]);
      map.fitBounds([[Math.min(...lngs), Math.min(...lats)], [Math.max(...lngs), Math.max(...lats)]], { padding: 44, maxZoom: 15.5, animate: false });
    };
    frame();

    map.on("load", () => {
      if (areas?.length) {
        map.addSource("areas", { type: "geojson", data: { type: "FeatureCollection", features: areas.map((a) => ({ type: "Feature", properties: {}, geometry: { type: "Polygon", coordinates: [[...a.ring, a.ring[0]]] } })) } });
        map.addSource("area-names", { type: "geojson", data: { type: "FeatureCollection", features: areas.map((a) => ({ type: "Feature", properties: { name: a.name }, geometry: { type: "Point", coordinates: a.center } })) } });
        map.addLayer({ id: "area-fill", type: "fill", source: "areas", paint: { "fill-color": c.sun, "fill-opacity": 0.05 } });
        map.addLayer({ id: "area-line", type: "line", source: "areas", paint: { "line-color": c.ink, "line-opacity": 0.55, "line-width": 1.2, "line-dasharray": [3, 3] } });
        map.addLayer({
          id: "area-name",
          type: "symbol",
          source: "area-names",
          maxzoom: 15,
          layout: { "text-field": ["get", "name"], "text-font": MAP_FONTS.bold, "text-size": ["interpolate", ["linear"], ["zoom"], 11, 10, 15, 12.5], "text-transform": "uppercase", "text-letter-spacing": 0.08, "text-max-width": 7 },
          paint: { "text-color": c.soft, "text-halo-color": c.land, "text-halo-width": 2 },
        });
      }
      if (routes?.length) {
        map.addSource("routes", { type: "geojson", data: { type: "FeatureCollection", features: routes.map((r) => ({ type: "Feature", properties: { name: r.name }, geometry: { type: "LineString", coordinates: r.path } })) } });
        map.addLayer({ id: "route-line", type: "line", source: "routes", layout: { "line-cap": "round", "line-join": "round" }, paint: { "line-color": c.stamp, "line-width": 2.5, "line-dasharray": [1.5, 2] } });
      }
      // Stations come from our own map layer, and only once someone zooms in far enough to want them.
      const stations = () => {
        if (map.getZoom() < 13.5) return;
        map.off("zoomend", stations);
        fetch(`/api/geo/${view.city}/points`)
          .then((r) => (r.ok ? r.json() : null))
          .then((data) => {
            if (!data || !mapRef.current) return;
            map.addSource("stations", { type: "geojson", data });
            const first = map.getLayer("area-name") ? "area-name" : undefined;
            map.addLayer({ id: "station-dot", type: "circle", source: "stations", minzoom: 13.5, paint: { "circle-radius": 3.5, "circle-color": c.land, "circle-stroke-color": c.ink, "circle-stroke-width": 1.5 } }, first);
            map.addLayer(
              {
                id: "station-name",
                type: "symbol",
                source: "stations",
                minzoom: 14.5,
                layout: { "text-field": ["get", "name"], "text-font": MAP_FONTS.regular, "text-size": 11.5, "text-anchor": "top", "text-offset": [0, 0.6], "text-max-width": 7 },
                paint: { "text-color": c.ink, "text-halo-color": c.land, "text-halo-width": 1.6 },
              },
              first,
            );
          })
          .catch(() => {});
      };
      stations();
      map.on("zoomend", stations);
    });

    draw();
    if (cluster) map.on("zoomend", draw);
    map.on("click", () => state.current.onSelect(null, false));

    return () => {
      for (const m of markers.values()) m.remove();
      markers.clear();
      mapRef.current = null;
      map.remove();
    };
    // The map is built once. Pins and the selection are kept up to date by the effects below.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    drawRef.current();
  }, [pins, selected]);

  const zoom = (by: number) => mapRef.current?.easeTo({ zoom: mapRef.current.getZoom() + by, duration: 250 });
  const control = "grid size-11 place-items-center border-[1.5px] border-ink bg-land text-[1.375rem] leading-none font-bold hover:bg-sun";
  return (
    <div className="absolute inset-0">
      <div ref={box} className="absolute inset-0" />
      <div className="absolute top-2 right-2 flex flex-col gap-1.5">
        <button type="button" className={control} aria-label="Zoom in" onClick={() => zoom(1)}>
          <span aria-hidden>+</span>
        </button>
        <button type="button" className={control} aria-label="Zoom out" onClick={() => zoom(-1)}>
          <span aria-hidden>−</span>
        </button>
      </div>
    </div>
  );
}
