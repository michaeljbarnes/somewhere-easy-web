// The Lens: who is going and when. Fit says how well a place matches that
// trip. It is plain arithmetic over two scores the guide already holds (how it
// suits this traveler, how good this month is), shown with its working. It is
// never a rating of how easy the place is, and there is no fit without a lens.

import type { Destination, TravelerType } from "@/lib/types";
import { MONTHS_LONG, type NoteKey } from "../../_shared/data";

export interface Lens {
  who: TravelerType | null;
  /** 0 = January */
  month: number | null;
}
export const EMPTY_LENS: Lens = { who: null, month: null };

/** Reads after "planning for …" and "a good fit for …". */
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

/** The practical notes that matter most to a traveler type, so they are read first. An editorial call, not data. */
export const MATTERS: Partial<Record<TravelerType, NoteKey[]>> = {
  "limited-mobility": ["accessibility", "gettingAround"],
  "young-kids": ["accessibility", "gettingAround"],
  "first-trip-abroad": ["language", "arrival", "planning"],
  solo: ["safety", "language"],
};

export interface FitSource {
  who?: Partial<Record<TravelerType, number>>;
  /** Twelve month ratings, January first. */
  months?: number[];
}

export const fitSource = (d: Destination): FitSource => ({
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
}

/** Whether a place has the scores a fit is worked out from. */
export const canFit = (src: FitSource) => src.who !== undefined || src.months !== undefined;

/** The average of how the place suits this traveler and how good this month is. Null until the traveler says either. */
export function computeFit(src: FitSource, lens: Lens): Fit | null {
  const parts: FitPart[] = [];
  const who = lens.who ? src.who?.[lens.who] : undefined;
  if (lens.who && who !== undefined) parts.push({ label: `Suits ${WHO_PLURAL[lens.who]}`, value: who });
  const month = lens.month !== null ? src.months?.[lens.month] : undefined;
  if (lens.month !== null && month !== undefined) parts.push({ label: `${MONTHS_LONG[lens.month]}: weather, crowds, prices`, value: month });
  if (!parts.length) return null;
  const score = parts.reduce((a, p) => a + p.value, 0) / parts.length;
  return { score: Math.round(score * 10) / 10, parts };
}

/** Plain words for a 1 to 5 fit. */
export function fitWord(score: number): string {
  if (score >= 4.5) return "An excellent fit";
  if (score >= 3.5) return "A good fit";
  if (score >= 2.5) return "A fair fit";
  if (score >= 1.5) return "A weak fit";
  return "A poor fit";
}

export type Step = 1 | 2 | 3 | 4 | 5;
export const stepOf = (score: number) => Math.min(5, Math.max(1, Math.round(score))) as Step;

// Color only ever means fit: clay is a poor match, teal is a strong one. Always paired with a number or a word.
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
