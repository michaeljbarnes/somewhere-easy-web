"use client";

import { createContext, useCallback, useContext, useEffect, useState } from "react";
import type { TravelerType } from "@/lib/types";
import { TRAVELER_TYPE_LABELS } from "@/lib/types";
import { MONTH_LONG } from "@/lib/content";

export interface BriefItem {
  id: string;
  label: string;
  kind: "destination" | "neighborhood" | "sight";
  destination: string;
}

interface C2State {
  traveler: TravelerType;
  month: number | null; // 0-11 or null for Any
  pins: BriefItem[];
  drawerOpen: boolean;
  drawerDestination: { slug: string; name: string };
  setPageDestination: (dest: { slug: string; name: string }) => void;
  setTraveler: (t: TravelerType) => void;
  setMonth: (m: number | null) => void;
  togglePin: (item: BriefItem) => void;
  isPinned: (id: string) => boolean;
  openDrawer: (dest?: { slug: string; name: string }, prompt?: string) => void;
  closeDrawer: () => void;
  pendingPrompt: string | null;
  clearPendingPrompt: () => void;
  contextSummary: string;
}

const C2Ctx = createContext<C2State | null>(null);

export function C2BriefProvider({ children }: { children: React.ReactNode }) {
  const [traveler, setTravelerState] = useState<TravelerType>("first-trip-abroad");
  const [month, setMonthState] = useState<number | null>(9); // October default sweet spot
  const [pins, setPins] = useState<BriefItem[]>([]);
  const [drawerState, setDrawerState] = useState<"closed" | "open">("closed");
  const drawerOpen = drawerState === "open";
  const [drawerDestination, setDrawerDestination] = useState({ slug: "rome", name: "Rome" });
  const [pendingPrompt, setPendingPrompt] = useState<string | null>(null);

  useEffect(() => {
    try {
      const savedT = localStorage.getItem("se_c2_traveler") as TravelerType | null;
      if (savedT && savedT in TRAVELER_TYPE_LABELS) setTravelerState(savedT);
      const savedM = localStorage.getItem("se_c2_month");
      if (savedM === "any") setMonthState(null);
      else if (savedM !== null && !Number.isNaN(Number(savedM))) {
        const n = Number(savedM);
        if (n >= 0 && n <= 11) setMonthState(n);
      }
      const savedPins = localStorage.getItem("se_c2_pins");
      if (savedPins) {
        const parsed = JSON.parse(savedPins);
        if (Array.isArray(parsed)) setPins(parsed.slice(0, 12));
      }
    } catch {}
  }, []);

  const setTraveler = useCallback((t: TravelerType) => {
    setTravelerState(t);
    try {
      localStorage.setItem("se_c2_traveler", t);
    } catch {}
  }, []);

  const setMonth = useCallback((m: number | null) => {
    setMonthState(m);
    try {
      localStorage.setItem("se_c2_month", m === null ? "any" : String(m));
    } catch {}
  }, []);

  const togglePin = useCallback((item: BriefItem) => {
    setPins((prev) => {
      const exists = prev.some((x) => x.id === item.id);
      const next = exists ? prev.filter((x) => x.id !== item.id) : [...prev, item].slice(0, 12);
      try {
        localStorage.setItem("se_c2_pins", JSON.stringify(next));
      } catch {}
      return next;
    });
  }, []);

  const isPinned = useCallback((id: string) => pins.some((x) => x.id === id), [pins]);

  const openDrawer = useCallback((dest?: { slug: string; name: string }, prompt?: string) => {
    if (dest) setDrawerDestination(dest);
    if (prompt) setPendingPrompt(prompt);
    setDrawerState("open");
  }, []);

  const closeDrawer = useCallback(() => setDrawerState("closed"), []);
  const clearPendingPrompt = useCallback(() => setPendingPrompt(null), []);
  const setPageDestination = useCallback((dest: { slug: string; name: string }) => {
    setDrawerDestination(dest);
  }, []);

  const parts = [
    TRAVELER_TYPE_LABELS[traveler],
    month !== null ? MONTH_LONG[month] : "Flexible dates",
    pins.length > 0 ? `Pinned: ${pins.map((p) => p.label).join(", ")}` : null,
  ].filter(Boolean);

  return (
    <C2Ctx.Provider
      value={{
        traveler,
        month,
        pins,
        drawerOpen,
        drawerDestination,
        setPageDestination,
        setTraveler,
        setMonth,
        togglePin,
        isPinned,
        openDrawer,
        closeDrawer,
        pendingPrompt,
        clearPendingPrompt,
        contextSummary: parts.join(" · "),
      }}
    >
      {children}
    </C2Ctx.Provider>
  );
}

export function useC2Brief() {
  const ctx = useContext(C2Ctx);
  if (!ctx) throw new Error("useC2Brief must be used within C2BriefProvider");
  return ctx;
}
