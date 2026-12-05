"use client";

import { CURRENCIES } from "@/lib/currency";
import { airportByCode, driveTime, flightTime, formatHours, HOME_AIRPORTS, type HomeAirport } from "@/lib/geo";
import { usePrefs } from "@/components/Prefs";

// Headless versions of the live preference controls, so each direction can
// style the home airport and currency pickers its own way.

export type FlightTarget = { coordinates: { lat: number; lng: number }; gettingThere?: { directFrom: Record<string, number> } };

export function useHome(): HomeAirport {
  return airportByCode(usePrefs().airport);
}

export function flightInfo(home: HomeAirport, to: FlightTarget): { hours: number; time: string; how: string } {
  const t = flightTime(home, to);
  if (t.hours === 0) return { hours: 0, time: "You're here", how: "" };
  return {
    hours: t.hours,
    time: `${t.known ? "" : "About "}${formatHours(t.hours)}`,
    how: t.known ? "direct" : t.direct ? "estimate" : "estimate, one stop",
  };
}

export function driveInfo(home: HomeAirport, to: FlightTarget, sameContinent: boolean): string | null {
  const h = driveTime(home, to.coordinates, sameContinent);
  return h === null ? null : formatHours(h);
}

/** "9h direct" from the traveler's chosen airport. */
export function FlightTime({ to, how = true }: { to: FlightTarget; how?: boolean }) { // pragma: allowlist secret
  const f = flightInfo(useHome(), to);
  return (
    <>
      {f.time}
      {how && f.how ? ` ${f.how}` : ""}
    </>
  );
}

export function HomeCity({ code = false }: { code?: boolean }) {
  const home = useHome();
  return (
    <>
      {home.city}
      {code ? ` (${home.code})` : ""}
    </>
  );
}

export function AirportSelect({ className, label = "Your home airport" }: { className?: string; label?: string }) {
  const { airport, setAirport } = usePrefs();
  return (
    <select aria-label={label} className={className} value={airport} onChange={(e) => setAirport(e.target.value)}>
      {HOME_AIRPORTS.map((a) => (
        <option key={a.code} value={a.code}>
          {a.city} ({a.code})
        </option>
      ))}
    </select>
  );
}

export function CurrencySelect({ className, local }: { className?: string; local?: string }) {
  const { currency, setCurrency } = usePrefs();
  return (
    <select aria-label="Currency" className={className} value={currency ?? ""} onChange={(e) => setCurrency(e.target.value || null)}>
      <option value="">{local ? `Local (${local})` : "Local"}</option>
      {CURRENCIES.map((c) => (
        <option key={c} value={c}>
          {c}
        </option>
      ))}
    </select>
  );
}
