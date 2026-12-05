"use client";

import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { YES } from "@/concepts/shared/facts";
import { Gauge } from "@/concepts/dial/gauge";
import {
  HANDLES,
  PARTIES,
  type DialProfile,
  type HandleId,
  type PartyId,
  handleMeta,
  handleValue,
  partyMeta,
} from "@/concepts/dial/score";

const KEY = "se-dial-profile";

type Stored = DialProfile | "skip" | null;

type DialContextValue = {
  ready: boolean;
  profile: DialProfile | null;
  skipped: boolean;
  save: (profile: DialProfile) => void;
  skip: () => void;
  clear: () => void;
};

const DialContext = createContext<DialContextValue | null>(null);

function readStored(): Stored {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw || raw === "skip") return raw === "skip" ? "skip" : null;
    const parsed = JSON.parse(raw) as DialProfile;
    if (PARTIES.some((p) => p.id === parsed.party) && HANDLES.some((h) => h.id === parsed.handle)) return parsed;
  } catch {
    /* ignore broken storage */
  }
  return null;
}

export function DialProvider({ children }: { children: ReactNode }) {
  const [stored, setStored] = useState<Stored>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    setStored(readStored());
    setReady(YES);
  }, []);

  function write(next: Stored) {
    setStored(next);
    try {
      if (next === null) localStorage.removeItem(KEY);
      else localStorage.setItem(KEY, next === "skip" ? "skip" : JSON.stringify(next));
    } catch {
      /* ignore */
    }
  }

  const value: DialContextValue = {
    ready,
    profile: stored && stored !== "skip" ? stored : null,
    skipped: stored === "skip",
    save: (profile) => write(profile),
    skip: () => write("skip"),
    clear: () => write(null),
  };

  return <DialContext.Provider value={value}>{children}</DialContext.Provider>;
}

export function useDial() {
  const ctx = useContext(DialContext);
  if (!ctx) throw new Error("useDial must be used inside DialProvider");
  return ctx;
}

export function SettingForm({ onDone }: { onDone?: () => void }) {
  const { profile, save, skip } = useDial();
  const [party, setParty] = useState<PartyId | null>(profile?.party ?? null);
  const [handle, setHandle] = useState<HandleId | null>(profile?.handle ?? null);

  useEffect(() => {
    if (profile) {
      setParty(profile.party);
      setHandle(profile.handle);
    }
  }, [profile]);

  return (
    <form
      className="mx-auto max-w-lg space-y-8"
      onSubmit={(e) => {
        e.preventDefault();
        if (!party || !handle) return;
        save({ party, handle });
        onDone?.();
      }}
    >
      <div className="space-y-3">
        <Gauge value={handle ? handleValue({ party: party ?? "couple", handle }) : 3} label="How much of the planning we take on" />
        <h1 className="font-serif text-4xl leading-tight">Who is going, and how much should we take on?</h1>
        <p className="text-muted">
          One setting. We use it to keep the answers short and the bookings lined up. The dial is yours. It does not score the city. You can skip this.
        </p>
      </div>

      <fieldset className="space-y-2">
        <legend className="mb-2 text-sm font-medium">Who is traveling</legend>
        <div className="grid gap-2">
          {PARTIES.map((item) => (
            <label key={item.id} className="block">
              <input
                type="radio"
                name="party"
                value={item.id}
                checked={party === item.id}
                onChange={() => setParty(item.id)}
                className="peer sr-only"
              />
              <span className="block rounded-2xl border border-line bg-card px-4 py-3 peer-checked:border-sea peer-checked:bg-sea-soft peer-focus-visible:outline peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-ink">
                {item.label}
              </span>
            </label>
          ))}
        </div>
      </fieldset>

      <fieldset className="space-y-2">
        <legend className="mb-2 text-sm font-medium">How much we take on</legend>
        <div className="grid gap-2">
          {HANDLES.map((item) => (
            <label key={item.id} className="block">
              <input
                type="radio"
                name="handle"
                value={item.id}
                checked={handle === item.id}
                onChange={() => setHandle(item.id)}
                className="peer sr-only"
              />
              <span className="block rounded-2xl border border-line bg-card px-4 py-3 peer-checked:border-sea peer-checked:bg-sea-soft peer-focus-visible:outline peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-ink">
                <span className="block font-medium">{item.label}</span>
                <span className="block text-sm text-muted">{item.detail}</span>
              </span>
            </label>
          ))}
        </div>
      </fieldset>

      <div className="flex flex-wrap items-center gap-4">
        <button
          type="submit"
          disabled={!party || !handle}
          className="rounded-full bg-sea px-5 py-3 font-medium text-white disabled:opacity-40"
        >
          Set the handle
        </button>
        <button type="button" onClick={() => { skip(); onDone?.(); }} className="text-sm text-sea underline">
          Skip for now
        </button>
      </div>
    </form>
  );
}

export function ProfileChip({ href }: { href: string }) {
  const { ready, profile } = useDial();
  if (!ready) return <span className="text-sm text-muted">Your setting</span>;
  if (!profile) {
    return (
      <a href={href} className="text-sm text-sea underline">
        Set the handle
      </a>
    );
  }
  return (
    <a href={href} className="rounded-full border border-line bg-card px-3 py-1.5 text-sm">
      {partyMeta(profile.party).label}
      <span className="text-muted"> · {handleMeta(profile.handle).label}</span>
    </a>
  );
}
