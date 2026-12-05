// Small helpers the three design directions share. Everything here is derived
// from the guide record; nothing adds facts of its own. Safe to import from
// client components (no content registry in here).

import type { BudgetTier, Destination, MonthInfo, TravelerType } from "@/lib/types";

export const MONTHS_SHORT = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
export const MONTHS_LONG = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
];

export const cToF = (c: number) => Math.round((c * 9) / 5 + 32);

const SYMBOLS: Record<string, string> = { EUR: "€", GBP: "£", USD: "$", JPY: "¥" };
export const symbolFor = (d: Destination) => SYMBOLS[d.currency ?? "USD"] ?? "$";

export const tierTotal = (b: BudgetTier) => b.stay + b.food + b.transport + b.activities;
export const tierOf = (d: Destination, tier: BudgetTier["tier"]) => d.budget?.find((b) => b.tier === tier);

export const EASE_FACETS = [
  ["planning", "Planning"],
  ["arrival", "Arrival"],
  ["gettingAround", "Getting around"],
  ["language", "Language"],
  ["safety", "Safety"],
  ["accessibility", "Accessibility"],
] as const;
export type EaseKey = (typeof EASE_FACETS)[number][0];

export interface EaseFacet {
  key: EaseKey;
  label: string;
  score: number;
  note: string;
}

/** The six ease scores in the order a trip meets them. */
export function easeFacets(d: Destination): EaseFacet[] {
  if (!d.ease) return [];
  return EASE_FACETS.map(([key, label]) => ({ key, label, score: d.ease![key][0], note: d.ease![key][1] }));
}

/** Plain words for a 1 to 5 ease or fit score. */
export function easeWord(score: number): string {
  if (score >= 4.5) return "Very easy";
  if (score >= 3.5) return "Easy";
  if (score >= 2.5) return "Takes some planning";
  if (score >= 1.5) return "Hard work";
  return "Very hard work";
}

/** Indexes (0 = January) of the months sharing the top rating. */
export function bestMonthIdx(months: MonthInfo[]): number[] {
  const top = Math.max(...months.map((m) => m.rating));
  return months.flatMap((m, i) => (m.rating === top ? [i] : []));
}
/** Indexes of the months sharing the lowest rating. */
export function worstMonthIdx(months: MonthInfo[]): number[] {
  const low = Math.min(...months.map((m) => m.rating));
  return months.flatMap((m, i) => (m.rating === low ? [i] : []));
}

/** "A, B or C" */
export function joinList(items: string[], last = "or"): string {
  if (items.length <= 1) return items.join("");
  if (items.length === 2) return `${items[0]} ${last} ${items[1]}`;
  return `${items.slice(0, -1).join(", ")} ${last} ${items[items.length - 1]}`;
}

/** Shorter traveler labels for chips and tight rows. */
export const TRAVELER_SHORT: Record<TravelerType, string> = {
  solo: "Solo",
  couple: "Couples",
  "young-kids": "Young kids",
  teens: "Teens",
  friends: "Friends",
  "limited-mobility": "Limited mobility",
  "first-trip-abroad": "First trip abroad",
  luxury: "Luxury",
  budget: "Budget",
};

/** The low and high end of "3 to 4" style day ranges. */
export function dayRange(daysNeeded?: string): [number, number] | null {
  const nums = daysNeeded?.match(/\d+/g)?.map(Number);
  if (!nums?.length) return null;
  return [Math.min(...nums), Math.max(...nums)];
}

export const firstSentence = (s: string) => {
  const i = s.indexOf(". ");
  return i > 0 ? s.slice(0, i + 1) : s;
};

export const lowerFirst = (s: string) => (s ? s[0].toLowerCase() + s.slice(1) : s);
export const noEndDot = (s: string) => s.replace(/\.$/, "");

export function reviewMonth(ym: string): string {
  return `${MONTHS_LONG[Number(ym.slice(5)) - 1]} ${ym.slice(0, 4)}`;
}
