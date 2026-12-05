"use client";

import { CURRENCIES } from "@/lib/currency";
import { HOME_AIRPORTS } from "@/lib/geo";
import { usePrefs } from "./Prefs";

const selectCls =
  "rounded-md border border-line bg-card px-2 py-1 text-sm text-ink focus:outline-2 focus:outline-sea";

export function CurrencySelect({ local }: { local?: string }) {
  const { currency, setCurrency } = usePrefs();
  return (
    <label className="inline-flex items-center gap-2 text-sm text-muted">
      <span>Currency</span>
      <select
        className={selectCls}
        value={currency ?? ""}
        onChange={(e) => setCurrency(e.target.value || null)}
      >
        <option value="">{local ? `Local (${local})` : "Local"}</option>
        {CURRENCIES.map((c) => (
          <option key={c} value={c}>
            {c}
          </option>
        ))}
      </select>
    </label>
  );
}

export function AirportSelect({ compact = false }: { compact?: boolean }) {
  const { airport, setAirport } = usePrefs();
  return (
    <label className="inline-flex items-center gap-2 text-sm text-muted">
      {!compact && <span>Flying from</span>}
      <select
        aria-label="Your home airport"
        className={selectCls}
        value={airport}
        onChange={(e) => setAirport(e.target.value)}
      >
        {HOME_AIRPORTS.map((a) => (
          <option key={a.code} value={a.code}>
            {a.city} ({a.code})
          </option>
        ))}
      </select>
    </label>
  );
}
