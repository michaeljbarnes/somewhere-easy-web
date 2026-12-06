"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { MAP_CREDITS } from "@/lib/mapConfig";
import { buttonQuiet, label, link, small, tapLink } from "../styles";
import type { LiveMapProps } from "./LiveMap";
import type { MapPin } from "./types";

// One frame for every map on the site. It starts as the drawn sketch, which
// comes with the page and needs no JavaScript. The live map (and the map
// library) is only fetched when someone asks for it, or when the frame is
// told to load it by itself.

const LiveMap = dynamic(() => import("./LiveMap"), { ssr: false, loading: () => <p className={`${small} absolute inset-0 grid place-items-center`}>Loading the map…</p> });

/** "asked" is the live map opened with the button; "auto" is the live map that loaded by itself. */
type Mode = "sketch" | "asked" | "auto" | "failed";

export interface MapFrameProps extends Pick<LiveMapProps, "view" | "pins" | "areas" | "routes" | "cluster" | "fit" | "label"> {
  /** The drawn map, rendered on the server. */
  sketch: ReactNode;
  /** Width over height of the sketch, so the live map takes the same room. */
  ratio: number;
  /** What the pins are, in a sentence. */
  caption?: ReactNode;
  /** The sketch's own note: that it is a sketch, and its scale. */
  sketchNote: string;
  /** A note for the live map alone: that some pins start off its edge. */
  liveNote?: string;
  /**
   * When the live map loads: "ask" waits for the button, "seen" loads once the
   * map scrolls into view, "now" loads as soon as the page is ready.
   */
  load?: "ask" | "seen" | "now";
  /** "tall" gives the live map a taller panel, for browsing many pins. */
  size?: "sketch" | "tall";
  className?: string;
}

function Card({ pin, onClose, focus }: { pin: MapPin; onClose: () => void; focus: boolean }) {
  const name = useRef<HTMLAnchorElement>(null);
  const close = useRef<HTMLButtonElement>(null);
  // Someone who opened a pin from the keyboard is taken to its card, so the next key press acts on it.
  useEffect(() => {
    if (focus) (name.current ?? close.current)?.focus();
  }, [focus, pin.id]);
  const text = (
    <>
      {pin.n !== undefined && `${pin.n}. `}
      {pin.title}
    </>
  );
  return (
    <div className="absolute inset-x-2 bottom-2 z-10 flex items-start gap-2 border-[1.5px] border-ink bg-land p-3 shadow-[3px_3px_0_var(--color-ink)]">
      <div className="min-w-0 flex-1">
        {pin.kind && <p className={`${label} text-soft`}>{pin.kind}</p>}
        <p className="text-[1.125rem] leading-tight font-bold">
          {pin.href ? (
            <Link ref={name} href={pin.href} className={`${link} inline-flex min-h-11 items-center`}>
              {text}
            </Link>
          ) : (
            text
          )}
        </p>
        {pin.text && <p className="text-base leading-snug text-soft">{pin.text}</p>}
      </div>
      <button ref={close} type="button" onClick={onClose} aria-label="Close" className="-mt-1.5 -mr-1.5 grid size-11 shrink-0 place-items-center text-[1.5rem] leading-none hover:bg-sun">
        <span aria-hidden>×</span>
      </button>
    </div>
  );
}

export function MapFrame({ sketch, ratio, caption, sketchNote, liveNote, load = "ask", size = "sketch", className = "", ...map }: MapFrameProps) {
  const [mode, setMode] = useState<Mode>("sketch");
  const [ready, setReady] = useState(false);
  const [picked, setPicked] = useState<{ id: string; focus: boolean } | null>(null);
  const frame = useRef<HTMLElement>(null);

  useEffect(() => {
    setReady(Boolean(window.WebGLRenderingContext));
  }, []);

  useEffect(() => {
    if (!ready || load === "ask" || mode !== "sketch") return;
    // People who ask their browser to save data get the sketch until they tap.
    if ((navigator as { connection?: { saveData?: boolean } }).connection?.saveData) return;
    if (load === "now") return setMode("auto");
    if (!frame.current) return;
    const seen = new IntersectionObserver((entries) => entries.some((e) => e.isIntersecting) && setMode("auto"), { rootMargin: "200px" });
    seen.observe(frame.current);
    return () => seen.disconnect();
  }, [ready, load, mode]);

  const live = mode === "asked" || mode === "auto";
  // Closing a card hands the keyboard back to its pin.
  const close = () => {
    frame.current?.querySelector<HTMLElement>(".map-pin[aria-current]")?.focus();
    setPicked(null);
  };
  const pin = picked ? map.pins.find((p) => p.id === picked.id) : undefined;
  return (
    <figure ref={frame} data-device="map" className={className}>
      {live ? (
        <div className={`relative w-full border-[1.5px] border-ink bg-land ${size === "tall" ? "h-[min(70dvh,38rem)] min-h-[24rem]" : "min-h-[20rem]"}`} style={size === "tall" ? undefined : { aspectRatio: ratio }}>
          <LiveMap {...map} focus={mode === "asked"} selected={pin?.id ?? null} onSelect={(id, focus) => setPicked(id ? { id, focus } : null)} onFail={() => setMode("failed")} />
          {pin && <Card pin={pin} focus={picked?.focus ?? false} onClose={close} />}
        </div>
      ) : (
        sketch
      )}
      {mode === "sketch" && ready && load !== "now" && (
        <button type="button" className={`${buttonQuiet} mt-3 w-full sm:w-auto`} onClick={() => setMode("asked")}>
          Explore the map
        </button>
      )}
      <figcaption className={`${small} mt-2`}>
        {caption}{" "}
        {live ? (
          <>
            {liveNote && `${liveNote} `}Tap a pin for its name.
            <span className="flex flex-wrap items-center gap-x-4">
              Map:
              {MAP_CREDITS.map((c) => (
                <a key={c.href} href={c.href} className={tapLink} rel="noopener">
                  {c.label}
                </a>
              ))}
            </span>
          </>
        ) : (
          <>
            {sketchNote}
            {mode === "failed" && " The live map could not load here, so this is the sketch."}
          </>
        )}
      </figcaption>
    </figure>
  );
}
