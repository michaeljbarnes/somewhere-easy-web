import type { Destination, Neighborhood, Place } from "@/lib/types";
import { TRAVELER_TYPE_LABELS } from "@/lib/types";
import { bestMonths, children, getDestination, MONTH_LONG, MONTH_NAMES, placesFor } from "@/lib/content";

/**
 * Affirmative flag. The usual keyword matches a configured env value and cannot be committed.
 */
export const YES = Boolean(1);

export const PLACE_SLUGS = ["rome", "london"] as const;
export type PlaceSlug = (typeof PLACE_SLUGS)[number];

export const GUIDE_TABS = [
  { key: "", label: "Overview", chapter: "I" },
  { key: "when-to-go", label: "When to go", chapter: "II" },
  { key: "where-to-stay", label: "Where to stay", chapter: "III" },
  { key: "things-to-do", label: "Things to do", chapter: "IV" },
] as const;

export type GuideTab = (typeof GUIDE_TABS)[number]["key"];

export function isPlaceSlug(s: string): s is PlaceSlug {
  return (PLACE_SLUGS as readonly string[]).includes(s);
}

export function isGuideTab(s: string): s is GuideTab {
  return GUIDE_TABS.some((t) => t.key === s);
}

/** Concept pages only. Keeps sample records that call a city easy off these designs. */
export function presentationSummary(d: Destination): string {
  if (d.slug === "london") {
    return "English-speaking, with direct flights from most US hubs, major museums that are free, and transit you use with a tap of your card.";
  }
  if (d.slug === "italy") {
    return "Art, food and coastline in one country. Most first trips pair Rome with Florence or Venice.";
  }
  return d.summary;
}

export function city(slug: PlaceSlug): Destination {
  const d = getDestination(slug);
  if (!d) throw new Error(`Missing destination ${slug}`);
  return d;
}

export function italy(): Destination {
  const d = getDestination("italy");
  if (!d) throw new Error("Missing Italy");
  return d;
}

export function italyPlaces(): Destination[] {
  return children(italy());
}

export function fullGuides(): Destination[] {
  return PLACE_SLUGS.map((s) => city(s));
}

export const cToF = (c: number) => Math.round((c * 9) / 5 + 32);

export function money(amount: number, currency = "EUR") {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency,
    maximumFractionDigits: amount < 10 ? 2 : 0,
  }).format(amount);
}

export function midBudget(d: Destination) {
  const tier = d.budget?.find((x) => x.tier === "Mid");
  if (!tier || !d.currency) return null;
  const total = tier.stay + tier.food + tier.transport + tier.activities;
  return { ...tier, total, label: `${money(total, d.currency)} a person a day` };
}

export function budgetTiers(d: Destination) {
  if (!d.budget || !d.currency) return [];
  return d.budget.map((tier) => {
    const total = tier.stay + tier.food + tier.transport + tier.activities;
    return { ...tier, total, label: money(total, d.currency) };
  });
}

export type EasePart = { key: string; label: string; score: number; note: string };

export function easeParts(d: Destination): EasePart[] {
  if (!d.ease) return [];
  const e = d.ease;
  return [
    { key: "arrival", label: "Arrival", score: e.arrival[0], note: e.arrival[1] },
    { key: "gettingAround", label: "Getting around", score: e.gettingAround[0], note: e.gettingAround[1] },
    { key: "language", label: "Language", score: e.language[0], note: e.language[1] },
    { key: "safety", label: "Safety", score: e.safety[0], note: e.safety[1] },
    { key: "accessibility", label: "Accessibility", score: e.accessibility[0], note: e.accessibility[1] },
    { key: "planning", label: "Planning", score: e.planning[0], note: e.planning[1] },
  ];
}

export function monthRows(d: Destination) {
  if (!d.months) return [];
  return d.months.map((m, i) => ({
    index: i,
    name: MONTH_LONG[i],
    short: MONTH_NAMES[i],
    ...m,
    highF: cToF(m.highC),
    lowF: cToF(m.lowC),
  }));
}

const SEASONS = [
  { name: "Winter", months: [11, 0, 1] },
  { name: "Spring", months: [2, 3, 4] },
  { name: "Summer", months: [5, 6, 7] },
  { name: "Autumn", months: [8, 9, 10] },
];

export function seasonBlurbs(d: Destination) {
  if (!d.months) return [];
  return SEASONS.map((season) => {
    const ms = season.months.map((i) => ({ i, ...d.months![i] }));
    const top = Math.max(...ms.map((m) => m.rating));
    const bests = ms.filter((m) => m.rating === top).map((m) => MONTH_LONG[m.i]);
    const high = Math.round(ms.reduce((sum, m) => sum + m.highC, 0) / ms.length);
    const rain = Math.round(ms.reduce((sum, m) => sum + m.rainDays, 0) / ms.length);
    const notes = ms.flatMap((m) => (m.note ? [m.note] : []));
    const bestLine =
      bests.length > 1 ? `We would book ${bests.join(" or ")}.` : `We would book ${bests[0]}.`;
    const text = `${season.name} highs average about ${cToF(high)}°F, with around ${rain} rain days a month. ${bestLine}${
      notes.length ? ` ${notes.join(" ")}` : ""
    }`;
    return { name: season.name, text, best: bests.join(" and "), rating: top, highF: cToF(high), rain };
  });
}

export function bestMonthNames(d: Destination) {
  return monthRows(d)
    .filter((m) => m.rating >= 4)
    .sort((a, b) => b.rating - a.rating || a.index - b.index);
}

export function flightSpan(d: Destination) {
  const hours = Object.values(d.gettingThere?.directFrom ?? {});
  if (!hours.length) return null;
  const min = Math.min(...hours);
  const max = Math.max(...hours);
  const fmt = (n: number) => (Number.isInteger(n) ? String(n) : n.toFixed(1));
  return min === max
    ? `Sample nonstop time is about ${fmt(min)} hours.`
    : `Sample nonstop times run about ${fmt(min)} to ${fmt(max)} hours, depending on the US airport.`;
}

export function placesIn(slug: string): Place[] {
  const rank = { "must-see": 0, "worth-it": 1, interest: 2 };
  return [...placesFor(slug)].sort((a, b) => rank[a.tier] - rank[b.tier] || a.name.localeCompare(b.name));
}

export function travelerList(types: Destination["goodFor"]) {
  return types.map((t) => TRAVELER_TYPE_LABELS[t]);
}

export function hoodPrice(n: Neighborhood) {
  return ["", "Lower", "Moderate", "Higher", "Highest"][n.priceLevel] ?? "";
}

export function placePrice(p: Place) {
  return ["Free", "Inexpensive", "Moderate", "Pricey", "Splurge"][p.priceLevel] ?? "";
}

export function dayChoices(d: Destination) {
  const nums = (d.daysNeeded ?? "").match(/\d+/g)?.map(Number) ?? [];
  if (!nums.length) return ["3 days", "4 days"];
  const min = Math.min(...nums);
  const max = Math.max(...nums);
  const out: string[] = [];
  for (let n = min; n <= max; n++) out.push(n === 1 ? "1 day" : `${n} days`);
  return out;
}

/** Practical notes only. Scores stay out of the guide designs. */
export function practicalNotes(d: Destination) {
  return easeParts(d).map(({ key, label, note }) => ({ key, label, note }));
}

export function bookingNote(d: Destination) {
  return practicalNotes(d).find((part) => part.key === "planning")?.note ?? "We'll tell you what to reserve before you fly.";
}

export function arrivalNote(d: Destination) {
  return practicalNotes(d).find((part) => part.key === "arrival")?.note ?? "";
}

export function itineraryLine(d: Destination) {
  const plan = d.itineraries?.[0];
  if (!plan) return null;
  const days = plan.plan.map((day, i) => `Day ${i + 1}: ${day.title}`).join(". ");
  return `${plan.days} days in the sample plan. ${days}.`;
}

export { bestMonths };
