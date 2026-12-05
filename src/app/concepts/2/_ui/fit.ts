// The Lens: who is going and when. Fit is plain arithmetic over scores the
// guide already holds, shown with its working, never a rating of its own.

import type { Destination, TravelerType } from "@/lib/types";
import { MONTHS_LONG, type EaseKey } from "../../_shared/data";

export interface Lens {
  who: TravelerType | null;
  /** 0 = January */
  month: number | null;
}
export const EMPTY_LENS: Lens = { who: null, month: null };

/** Reads after "planning for …" and "easy for …". */
export const WHO_PHRASE: Record<TravelerType, string> = {
  solo: "a solo traveler",
  couple: "a couple",
  "young-kids": "young kids",
  teens: "teens",
  friends: "friends",
  "limited-mobility": "limited mobility",
  "first-trip-abroad": "a first trip abroad",
  luxury: "a luxury trip",
  budget: "a tight budget",
};

/** Row labels: "Fit for couples". */
export const WHO_PLURAL: Record<TravelerType, string> = {
  solo: "solo travelers",
  couple: "couples",
  "young-kids": "families with young kids",
  teens: "families with teens",
  friends: "groups of friends",
  "limited-mobility": "limited mobility",
  "first-trip-abroad": "a first trip abroad",
  luxury: "a luxury trip",
  budget: "a tight budget",
};

/** The ease scores that weigh most for a traveler type. An editorial call, not data. */
export const MATTERS: Partial<Record<TravelerType, EaseKey[]>> = {
  "limited-mobility": ["accessibility", "gettingAround"],
  "young-kids": ["accessibility", "gettingAround"],
  "first-trip-abroad": ["language", "arrival", "planning"],
  solo: ["safety", "language"],
};

export interface FitSource {
  ease?: number;
  who?: Partial<Record<TravelerType, number>>;
  /** Twelve month ratings, January first. */
  months?: number[];
}

export const fitSource = (d: Destination): FitSource => ({
  ease: d.ease?.overall,
  who: d.travelerFit,
  months: d.months?.map((m) => m.rating),
});

export interface FitPart {
  label: string;
  value: number;
}
export interface Fit {
  score: number;
  parts: FitPart[];
  /** False when no part of the lens applied and this is the guide's general ease. */
  personal: boolean;
}

/** The average of overall ease, the fit for this traveler and the rating for this month. */
export function computeFit(src: FitSource, lens: Lens): Fit | null {
  const parts: FitPart[] = [];
  if (src.ease !== undefined) parts.push({ label: "Ease overall", value: src.ease });
  let personal = false;
  const who = lens.who ? src.who?.[lens.who] : undefined;
  if (lens.who && who !== undefined) {
    parts.push({ label: `Fit for ${WHO_PLURAL[lens.who]}`, value: who });
    personal = true; // pragma: allowlist secret
  }
  const month = lens.month !== null ? src.months?.[lens.month] : undefined;
  if (lens.month !== null && month !== undefined) {
    parts.push({ label: `${MONTHS_LONG[lens.month]}: weather, crowds, prices`, value: month });
    personal = true; // pragma: allowlist secret
  }
  if (!parts.length) return null;
  const score = parts.reduce((a, p) => a + p.value, 0) / parts.length;
  return { score: Math.round(score * 10) / 10, parts, personal };
}

export type Step = 1 | 2 | 3 | 4 | 5;
export const stepOf = (score: number) => Math.min(5, Math.max(1, Math.round(score))) as Step;

// Color only ever means fit: clay is hard work, teal is easy. Always paired with a number or a word.
export const STRONG: Record<Step, string> = {
  1: "bg-l-r1 text-white",
  2: "bg-l-r2 text-white",
  3: "bg-l-r3 text-white",
  4: "bg-l-r4 text-white",
  5: "bg-l-r5 text-white",
};
export const SOFT: Record<Step, string> = {
  1: "bg-l-r1s text-l-ink",
  2: "bg-l-r2s text-l-ink",
  3: "bg-l-r3s text-l-ink",
  4: "bg-l-r4s text-l-ink",
  5: "bg-l-r5s text-l-ink",
};
export const INK: Record<Step, string> = {
  1: "text-l-r1",
  2: "text-l-r2",
  3: "text-l-r3",
  4: "text-l-r4",
  5: "text-l-r5",
};
export const FILL: Record<Step, string> = {
  1: "bg-l-r1",
  2: "bg-l-r2",
  3: "bg-l-r3",
  4: "bg-l-r4",
  5: "bg-l-r5",
};

/** "a couple in October", "anyone in October", "a couple", or "" when the lens is empty. */
export function lensPhrase(lens: Lens): string {
  const who = lens.who ? WHO_PHRASE[lens.who] : null;
  const month = lens.month !== null ? MONTHS_LONG[lens.month] : null;
  if (who && month) return `${who} in ${month}`;
  if (who) return who;
  if (month) return `anyone in ${month}`;
  return "";
}

/** What the planner is told ahead of the first question. The traveler sees it too. */
export function lensContext(lens: Lens, homeCity: string, homeCode: string): string {
  const bits: string[] = [];
  if (lens.who) bits.push(`planning for ${WHO_PHRASE[lens.who]}`);
  if (lens.month !== null) bits.push(`going in ${MONTHS_LONG[lens.month]}`);
  bits.push(`flying from ${homeCity} (${homeCode})`);
  return `About my trip: ${bits.join(", ")}.`;
}

export const fmt = (n: number) => (Number.isInteger(n) ? String(n) : n.toFixed(1));
