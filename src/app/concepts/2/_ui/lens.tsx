"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { TRAVELER_TYPES, type TravelerType } from "@/lib/types";
import { HOME_AIRPORTS } from "@/lib/geo";
import { usePrefs } from "@/components/Prefs";
import { easeWord, MONTHS_LONG, MONTHS_SHORT } from "../../_shared/data";
import { useHome } from "../../_shared/prefs";
import { computeFit, EMPTY_LENS, FILL, fmt, INK, lensPhrase, SOFT, stepOf, STRONG, WHO_PHRASE, type Fit, type FitSource, type Lens } from "./fit";

const KEY = "se_c2_lens";

interface LensCtx {
  lens: Lens;
  setWho: (who: TravelerType | null) => void;
  setMonth: (month: number | null) => void;
}
const Ctx = createContext<LensCtx>({ lens: EMPTY_LENS, setWho: () => {}, setMonth: () => {} });

export function LensProvider({ children }: { children: React.ReactNode }) {
  const [lens, setLens] = useState<Lens>(EMPTY_LENS);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(KEY);
      if (!raw) return;
      const v = JSON.parse(raw) as Partial<Lens>;
      setLens({
        who: TRAVELER_TYPES.includes(v.who as TravelerType) ? (v.who as TravelerType) : null,
        month: typeof v.month === "number" && v.month >= 0 && v.month < 12 ? v.month : null,
      });
    } catch {}
  }, []);

  const update = useCallback((patch: Partial<Lens>) => {
    setLens((prev) => {
      const next = { ...prev, ...patch };
      try {
        localStorage.setItem(KEY, JSON.stringify(next));
      } catch {}
      return next;
    });
  }, []);

  const value = useMemo<LensCtx>(
    () => ({ lens, setWho: (who) => update({ who }), setMonth: (month) => update({ month }) }),
    [lens, update],
  );
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export const useLens = () => useContext(Ctx);
export const useFit = (src: FitSource): Fit | null => computeFit(src, useLens().lens);

/** A native select that reads as an underlined word in a sentence. */
function Pick({ label, value, onChange, text, children }: { label: string; value: string; onChange: (v: string) => void; text: string; children: React.ReactNode }) {
  return (
    <span className="relative inline-block whitespace-nowrap">
      <select
        aria-label={label}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="peer absolute inset-0 h-full w-full cursor-pointer appearance-none opacity-0"
      >
        {children}
      </select>
      <span
        aria-hidden
        className="rounded-[0.2em] bg-l-card px-[0.3em] pb-[0.05em] shadow-[inset_0_-0.12em_0_var(--color-l-ink)] peer-hover:bg-l-r5s peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-l-ink"
      >
        {text}
        <svg viewBox="0 0 12 12" className="ml-[0.25em] inline-block h-[0.42em] w-[0.42em] -translate-y-[0.12em]" fill="none" stroke="currentColor" strokeWidth="2.2">
          <path d="M1.5 4l4.5 4.5L10.5 4" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </span>
    </span>
  );
}

/** "Planning for [a couple] in [October], from [New York]." */
export function LensSentence({ className = "" }: { className?: string }) {
  const { lens, setWho, setMonth } = useLens();
  const { airport, setAirport } = usePrefs();
  const home = useHome();
  return (
    <p className={`font-l-display leading-[1.5] font-semibold tracking-[-0.015em] ${className}`}>
      Planning for{" "}
      <Pick label="Who is going" value={lens.who ?? ""} onChange={(v) => setWho((v || null) as TravelerType | null)} text={lens.who ? WHO_PHRASE[lens.who] : "anyone"}>
        <option value="">anyone</option>
        {TRAVELER_TYPES.map((t) => (
          <option key={t} value={t}>
            {WHO_PHRASE[t]}
          </option>
        ))}
      </Pick>{" "}
      in{" "}
      <Pick label="Month of travel" value={lens.month === null ? "" : String(lens.month)} onChange={(v) => setMonth(v === "" ? null : Number(v))} text={lens.month === null ? "any month" : MONTHS_LONG[lens.month]}>
        <option value="">any month</option>
        {MONTHS_LONG.map((m, i) => (
          <option key={m} value={i}>
            {m}
          </option>
        ))}
      </Pick>
      , from{" "}
      <Pick label="Home airport" value={airport} onChange={setAirport} text={home.city}>
        {HOME_AIRPORTS.map((a) => (
          <option key={a.code} value={a.code}>
            {a.city} ({a.code})
          </option>
        ))}
      </Pick>
      .
    </p>
  );
}

/** The fit score as a colored block. The number is always there; color only repeats it. */
export function FitChip({ src, size = "md" }: { src: FitSource; size?: "sm" | "md" | "lg" }) {
  const fit = useFit(src);
  const box = size === "lg" ? "h-16 w-16 rounded-2xl text-[1.75rem]" : size === "sm" ? "h-8 w-10 rounded-lg text-sm" : "h-12 w-12 rounded-xl text-xl";
  if (!fit) {
    return (
      <span className={`inline-flex shrink-0 items-center justify-center border border-dashed border-l-edge font-l-display font-bold text-l-muted ${box}`}>
        <span className="sr-only">No fit score yet</span>
        <span aria-hidden>·</span>
      </span>
    );
  }
  return (
    <span className={`inline-flex shrink-0 items-center justify-center font-l-display font-bold tabular-nums ${STRONG[stepOf(fit.score)]} ${box}`}>
      <span className="sr-only">Fit </span>
      {fmt(fit.score)}
      <span className="sr-only"> of 5</span>
    </span>
  );
}

/** "Easy for a couple in October" */
export function FitWords({ src, className = "" }: { src: FitSource; className?: string }) {
  const { lens } = useLens();
  const fit = computeFit(src, lens);
  if (!fit) return <span className={className}>No fit score yet</span>;
  const phrase = fit.personal ? lensPhrase(lens) : "";
  return (
    <span className={className}>
      {easeWord(fit.score)}
      {phrase ? ` for ${phrase}` : " overall"}
    </span>
  );
}

function PartBar({ label, value }: { label: string; value: number }) {
  const s = stepOf(value);
  return (
    <li className="grid grid-cols-[1fr_auto] items-center gap-x-3 gap-y-1">
      <span className="text-sm">{label}</span>
      <span className={`text-sm font-bold tabular-nums ${INK[s]}`}>{fmt(value)}</span>
      <span className="col-span-2 h-1.5 overflow-hidden rounded-full bg-l-line" aria-hidden>
        <span className={`block h-full rounded-full ${FILL[s]}`} style={{ width: `${(value / 5) * 100}%` }} />
      </span>
    </li>
  );
}

/** The top of every guide page: the fit for this lens, with its working. */
export function FitHero({ src, name, notFor, notForNote }: { src: FitSource; name: string; notFor: TravelerType[]; notForNote?: string }) {
  const { lens } = useLens();
  const fit = computeFit(src, lens);
  if (!fit) return null;
  const s = stepOf(fit.score);
  const phrase = fit.personal ? lensPhrase(lens) : "";
  const warn = lens.who && notFor.includes(lens.who);
  return (
    <section aria-label={`How easy ${name} is for your trip`} className="overflow-hidden rounded-3xl bg-l-card">
      <div className={`flex items-center gap-4 p-5 sm:p-6 ${SOFT[s]}`}>
        <span className={`inline-flex h-[4.5rem] w-[4.5rem] shrink-0 flex-col items-center justify-center rounded-2xl font-l-display leading-none font-bold tabular-nums sm:h-24 sm:w-24 ${STRONG[s]}`}>
          <span className="text-[2rem] sm:text-[2.75rem]">{fmt(fit.score)}</span>
          <span className="mt-0.5 text-[11px] font-semibold tracking-wide opacity-90">of 5</span>
        </span>
        <p className="font-l-display text-[1.45rem] leading-[1.12] font-bold tracking-[-0.02em] text-balance sm:text-[2rem]" aria-live="polite">
          {easeWord(fit.score)}
          {phrase ? ` for ${phrase}.` : " overall."}
        </p>
      </div>
      <div className="space-y-4 p-5 sm:p-6">
        {warn && (
          <p className="rounded-xl bg-l-r1s px-4 py-3 text-[15px]">
            <strong className="font-bold">Worth knowing first.</strong> {notForNote ?? `${name} is not an easy pick for ${WHO_PHRASE[lens.who!]}.`}
          </p>
        )}
        <ul className="space-y-3">
          {fit.parts.map((p) => (
            <PartBar key={p.label} {...p} />
          ))}
        </ul>
        <p className="text-[13px] leading-snug text-l-muted">
          {fit.personal
            ? "Your fit is the plain average of the scores above. They are sample scores, set by us and not yet fact checked."
            : "This is the guide's general ease score. Say who's going and when, and it re-reads for your trip. Sample scores, not yet fact checked."}
        </p>
      </div>
    </section>
  );
}

/** Sticky strip under the header: the lens in one line, with the sentence a tap away. */
export function LensBar({ src, name }: { src?: FitSource; name?: string }) {
  const { lens } = useLens();
  const home = useHome();
  const [open, setOpen] = useState(false);
  const bits = [lens.who ? WHO_PHRASE[lens.who] : "anyone", lens.month === null ? "any month" : MONTHS_SHORT[lens.month], `from ${home.code}`];
  return (
    <div className="sticky top-0 z-30 -mx-4 mt-2 border-b border-l-line bg-l-bg/95 px-4 backdrop-blur-sm sm:-mx-6 sm:px-6">
      <div className="flex min-h-12 items-center gap-2.5 py-1.5">
        {src && <FitChip src={src} size="sm" />}
        <p className="min-w-0 flex-1 truncate text-sm">
          <span className="text-l-muted">
            {name ? <span className="hidden sm:inline">{name} for </span> : "For "}
          </span>
          <span className="font-semibold">{bits.join(" · ")}</span>
        </p>
        <button
          type="button"
          aria-expanded={open}
          aria-controls="lens-editor"
          onClick={() => setOpen((v) => !v)}
          className="shrink-0 rounded-full border border-l-ink px-3 py-1 text-[13px] font-semibold hover:bg-l-ink hover:text-white"
        >
          {open ? "Done" : "Change"}
        </button>
      </div>
      <div id="lens-editor" hidden={!open} className="pb-4">
        <LensSentence className="text-[1.35rem] sm:text-2xl" />
      </div>
    </div>
  );
}

/** A short phrase for headings: " for a couple in October" or "". */
export function ForLens({ prefix = " for ", fallback = "" }: { prefix?: string; fallback?: string }) {
  const phrase = lensPhrase(useLens().lens);
  return <>{phrase ? `${prefix}${phrase}` : fallback}</>;
}
