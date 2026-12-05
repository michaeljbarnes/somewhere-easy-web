"use client";

import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { YES, type PlaceSlug } from "@/concepts/shared/facts";

const KEY = "se-board-draft";

export type BudgetTier = "Budget" | "Mid" | "Upscale" | "Luxury";

export type TripDraft = {
  place?: PlaceSlug;
  when?: string;
  days?: string;
  stay?: string;
  budget?: BudgetTier;
  doing: string[];
};

const empty: TripDraft = { doing: [] };

type DraftContextValue = {
  ready: boolean;
  draft: TripDraft;
  update: (patch: Partial<TripDraft>) => void;
  toggleDoing: (place: PlaceSlug, name: string) => void;
  clear: () => void;
};

const DraftContext = createContext<DraftContextValue | null>(null);

function valid(value: unknown): value is TripDraft {
  if (!value || typeof value !== "object") return false;
  const draft = value as TripDraft;
  return Array.isArray(draft.doing);
}

export function DraftProvider({ children }: { children: ReactNode }) {
  const [draft, setDraft] = useState<TripDraft>(empty);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as unknown;
        if (valid(parsed)) setDraft({ ...empty, ...parsed, doing: parsed.doing.filter((item) => typeof item === "string") });
      }
    } catch {
      /* ignore */
    }
    setReady(YES);
  }, []);

  function persist(next: TripDraft) {
    try {
      localStorage.setItem(KEY, JSON.stringify(next));
    } catch {
      /* ignore */
    }
    return next;
  }

  function update(patch: Partial<TripDraft>) {
    setDraft((prev) => {
      let next: TripDraft = { ...prev, ...patch };
      if (patch.place && patch.place !== prev.place) {
        next = { ...next, stay: patch.stay, doing: patch.doing ?? [] };
      }
      return persist(next);
    });
  }

  function toggleDoing(place: PlaceSlug, name: string) {
    setDraft((prev) => {
      const base = prev.place === place ? prev : { ...prev, place, stay: undefined, doing: [] as string[] };
      const doing = base.doing.includes(name) ? base.doing.filter((item) => item !== name) : [...base.doing, name];
      return persist({ ...base, place, doing });
    });
  }

  return (
    <DraftContext.Provider value={{ ready, draft, update, toggleDoing, clear: () => setDraft(persist(empty)) }}>
      {children}
    </DraftContext.Provider>
  );
}

export function useDraft() {
  const ctx = useContext(DraftContext);
  if (!ctx) throw new Error("useDraft must be used inside DraftProvider");
  return ctx;
}

export function draftLines(draft: TripDraft, placeName?: string) {
  return [
    draft.place ? `Base: ${placeName ?? draft.place}` : null,
    draft.when ? `When: ${draft.when}` : null,
    draft.days ? `Length: ${draft.days}` : null,
    draft.stay ? `Stay: ${draft.stay}` : null,
    draft.budget ? `Budget: ${draft.budget}, sample tier` : null,
    draft.doing.length ? `Doing: ${draft.doing.join(", ")}` : null,
  ].filter((line): line is string => Boolean(line));
}

export function settledCount(draft: TripDraft) {
  return [draft.place, draft.when, draft.days, draft.stay, draft.budget, draft.doing.length ? "doing" : undefined].filter(Boolean).length;
}
