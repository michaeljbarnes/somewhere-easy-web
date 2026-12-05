// Small helpers the three design directions share. Everything here is derived
// from the guide record; nothing adds facts of its own. Safe to import from
// client components (no content registry in here).

import type { BudgetTier, Destination, MonthInfo, RatingCategory, TravelerType } from "@/lib/types";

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

export const TRIP_NOTES = [
  ["planning", "Booking"],
  ["arrival", "Arrival"],
  ["gettingAround", "Getting around"],
  ["language", "Language"],
  ["safety", "Safety"],
  ["accessibility", "Access"],
] as const;
export type NoteKey = (typeof TRIP_NOTES)[number][0];

export interface TripNote {
  key: NoteKey;
  label: string;
  note: string;
}

/**
 * The guide's practical notes in the order a trip meets them. Notes only: the
 * brand promise is that planning is easy for the traveler, so no direction
 * scores, ranks or labels a place by how easy it is.
 */
export function tripNotes(d: Destination): TripNote[] {
  if (!d.ease) return [];
  return TRIP_NOTES.map(([key, label]) => ({ key, label, note: d.ease![key][1] }));
}

/** Review categories as the directions show them: a reviewer's "ease" score is left out for the same reason. */
export const shownCategories = <T extends { key: RatingCategory }>(list: T[]): T[] => list.filter((c) => c.key !== "ease");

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
