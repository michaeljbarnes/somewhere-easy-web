"use client";

import { airportByCode, flightTime, formatHours } from "@/lib/geo";
import { usePrefs } from "./Prefs";

type Target = { coordinates: { lat: number; lng: number }; gettingThere?: { directFrom: Record<string, number> } };

/** Flight time from the traveler's chosen airport. */
export function FlightCell({ to }: { to: Target }) {
  const { airport } = usePrefs();
  const t = flightTime(airportByCode(airport), to);
  if (t.hours === 0) return <>You&apos;re here</>;
  return (
    <>
      {t.known ? "" : "About "}
      {formatHours(t.hours)}
      <span className="block text-xs text-muted">{t.known ? "direct" : "with one stop"}</span>
    </>
  );
}
