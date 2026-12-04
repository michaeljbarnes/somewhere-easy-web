"use client";

import { createContext, useContext, useEffect, useState } from "react";
import { DEFAULT_AIRPORT } from "@/lib/geo";

interface Prefs {
  /** null = show each destination's local currency. */
  currency: string | null;
  airport: string;
  setCurrency: (c: string | null) => void;
  setAirport: (a: string) => void;
}

const Ctx = createContext<Prefs>({
  currency: null,
  airport: DEFAULT_AIRPORT,
  setCurrency: () => {},
  setAirport: () => {},
});

function read(key: string): string | null {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
}
function write(key: string, value: string | null) {
  try {
    if (value === null) localStorage.removeItem(key);
    else localStorage.setItem(key, value);
  } catch {}
}

export function PrefsProvider({ children }: { children: React.ReactNode }) {
  const [currency, setCurrencyState] = useState<string | null>(null);
  const [airport, setAirportState] = useState(DEFAULT_AIRPORT);

  useEffect(() => {
    setCurrencyState(read("se_currency"));
    setAirportState(read("se_airport") ?? DEFAULT_AIRPORT);
  }, []);

  return (
    <Ctx.Provider
      value={{
        currency,
        airport,
        setCurrency: (c) => {
          setCurrencyState(c);
          write("se_currency", c);
        },
        setAirport: (a) => {
          setAirportState(a);
          write("se_airport", a);
        },
      }}
    >
      {children}
    </Ctx.Provider>
  );
}

export const usePrefs = () => useContext(Ctx);
