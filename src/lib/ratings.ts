import type { Destination, RatingCategory, Scores } from "./types";
import { RATING_CATEGORIES } from "./types";

export interface RatingSummary {
  overall: number | null;
  count: number;
  expertOverall: number | null;
  travelerOverall: number | null;
  travelerCount: number;
  categories: { key: RatingCategory; value: number; n: number }[];
}

const avg = (xs: number[]) => (xs.length ? xs.reduce((a, b) => a + b, 0) / xs.length : null);
const round1 = (x: number | null) => (x === null ? null : Math.round(x * 10) / 10);

/**
 * Overall blends experts and travelers equally when both exist. Travelers carry
 * more weight as their count grows past five.
 */
export function summarize(d: Destination): RatingSummary {
  const experts = d.expertReviews ?? [];
  const travelers = d.travelerReviews ?? [];
  const e = avg(experts.map((r) => r.scores.overall));
  const t = avg(travelers.map((r) => r.scores.overall));
  let overall: number | null = null;
  if (e !== null && t !== null) {
    const wT = Math.min(0.8, 0.5 + Math.max(0, travelers.length - 5) * 0.02);
    overall = e * (1 - wT) + t * wT;
  } else {
    overall = e ?? t;
  }
  const all: Scores[] = [...experts.map((r) => r.scores), ...travelers.map((r) => r.scores)];
  const categories = RATING_CATEGORIES.flatMap((key) => {
    const vals = all.map((s) => s[key]).filter((v): v is number => typeof v === "number");
    const v = avg(vals);
    return v === null ? [] : [{ key, value: round1(v)!, n: vals.length }];
  });
  return {
    overall: round1(overall),
    count: experts.length + travelers.length,
    expertOverall: round1(e),
    travelerOverall: round1(t),
    travelerCount: travelers.length,
    categories,
  };
}
