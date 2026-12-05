import type { Destination, Place, TabKey, TravelerType } from "@/lib/types";
import { TABS, TRAVELER_TYPE_LABELS } from "@/lib/types";
import {
  ancestry,
  bestMonths,
  destinations,
  getDestination,
  isFullGuide,
  MONTH_LONG,
  MONTH_NAMES,
  placesFor,
} from "@/lib/content";
import { placePairs } from "@/lib/compare";
import { convert, formatMoney } from "@/lib/currency";
import { summarize, type RatingSummary } from "@/lib/ratings";

export type ConceptId = 1 | 2 | 3;

export const TAB_KEYS = TABS.map((t) => t.key).filter(Boolean) as Exclude<TabKey, "">[];

export function conceptBase(id: ConceptId): string {
  return `/concepts/${id}`;
}

export function conceptGuidePath(id: ConceptId, d: Destination, tab: TabKey | "" = ""): string {
  const base = `/concepts/${id}/guides/${ancestry(d)
    .map((x) => x.slug)
    .join("/")}`;
  return tab ? `${base}/${tab}` : base;
}

export function conceptComparePath(id: ConceptId, a: string, b: string): string {
  return `/concepts/${id}/compare/${a}-vs-${b}`;
}

export function conceptSignupPath(id: ConceptId, params?: Record<string, string>): string {
  const base = `/concepts/${id}/signup`;
  if (!params || Object.keys(params).length === 0) return base;
  const qs = new URLSearchParams(params).toString();
  return `${base}?${qs}`;
}

export function resolveConceptGuide(segments: string[]): { d: Destination; tab: TabKey } | null {
  let tab: TabKey = "";
  let path = segments;
  if (TAB_KEYS.includes(segments[segments.length - 1] as Exclude<TabKey, "">)) {
    tab = segments[segments.length - 1] as TabKey;
    path = segments.slice(0, -1);
  }
  const d = getDestination(path[path.length - 1] ?? "");
  if (!d) return null;
  if (
    ancestry(d)
      .map((x) => x.slug)
      .join("/") !== path.join("/")
  ) {
    return null;
  }
  if (tab && !isFullGuide(d)) return null;
  return { d, tab };
}

export function generateConceptGuideParams(): { slug: string[] }[] {
  const out: { slug: string[] }[] = [];
  for (const d of destinations) {
    const base = ancestry(d).map((x) => x.slug);
    out.push({ slug: base });
    if (isFullGuide(d)) {
      for (const k of TAB_KEYS) out.push({ slug: [...base, k] });
    }
  }
  return out;
}

export function generateConceptCompareParams(): { pair: string }[] {
  const pairs = placePairs().map(([a, b]) => `${a}-vs-${b}`);
  if (!pairs.includes("rome-vs-london")) pairs.unshift("rome-vs-london");
  return pairs.map((pair) => ({ pair }));
}

export const cToF = (c: number) => Math.round((c * 9) / 5 + 32);

const SYMBOLS: Record<string, string> = { EUR: "€", GBP: "£", USD: "$", JPY: "¥", CAD: "CA$", AUD: "A$" };
export const currencySym = (code?: string) => SYMBOLS[code ?? "USD"] ?? "$";

export function midDailyTotal(d: Destination): number | null {
  const mid = d.budget?.find((b) => b.tier === "Mid");
  return mid ? mid.stay + mid.food + mid.transport + mid.activities : null;
}

export function midDailyUsd(d: Destination): number | null {
  const total = midDailyTotal(d);
  return total !== null && d.currency ? convert(total, d.currency, "USD") : null;
}

export function formatCoords(d: Destination): string {
  const lat = `${Math.abs(d.coordinates.lat).toFixed(2)}° ${d.coordinates.lat >= 0 ? "N" : "S"}`;
  const lng = `${Math.abs(d.coordinates.lng).toFixed(2)}° ${d.coordinates.lng >= 0 ? "E" : "W"}`;
  return `${lat} · ${lng}`;
}

/**
 * Concept-scoped blurbs that preserve live src/content untouched while removing
 * legacy copy that described a destination itself as "easy" or "the easiest".
 */
const CONCEPT_SUMMARIES: Record<string, string> = {
  italy:
    "Art, food and coastline connected by fast rail. Most first trips pair Rome with Florence or Venice.",
  london:
    "English-speaking, direct flights from most US hubs, world-class free museums, and contactless Tube transit across one of Europe's great capitals.",
  portugal:
    "Mild coastal weather, strong value, and compact cities linked by fast trains — a welcoming first stop in Europe.",
  "amalfi-coast":
    "Cliffside towns, lemon groves, and ferry days along the sea — rewarding once transfers and hotel locations are arranged ahead.",
};

export function conceptSummary(d: Destination): string {
  return CONCEPT_SUMMARIES[d.slug] ?? d.summary;
}

/** Pure factual trip logistics (no numeric destination ease scores). */
export function tripLogistics(d: Destination): { key: string; label: string; note: string }[] {
  if (!d.ease) return [];
  return [
    { key: "arrival", label: "Airport arrival", note: d.ease.arrival[1] },
    { key: "gettingAround", label: "Getting around", note: d.ease.gettingAround[1] },
    { key: "planning", label: "Book ahead", note: d.ease.planning[1] },
    { key: "language", label: "Language", note: d.ease.language[1] },
    { key: "safety", label: "Street awareness", note: d.ease.safety[1] },
    { key: "accessibility", label: "Accessibility", note: d.ease.accessibility[1] },
  ];
}

export function bookAheadCount(d: Destination): number {
  return placesFor(d.slug).filter((p) => Boolean(p.bookAhead)).length;
}

/** Editorial + traveler rating categories excluding legacy "ease" scoring. */
export function displayCategories(ratings: RatingSummary) {
  return ratings.categories.filter((c) => c.key !== "ease");
}

const EXPERIENCE_AXIS_KEYS = [
  { key: "atmosphere", label: "Atmosphere" },
  { key: "thingsToDo", label: "Sights" },
  { key: "food", label: "Food" },
  { key: "value", label: "Value" },
  { key: "safety", label: "Safety" },
  { key: "weather", label: "Weather" },
] as const;

/** 6-axis Destination Experience Profile from published editorial & traveler ratings (no ease axis). */
export function experienceAxes(d: Destination): { key: string; label: string; score: number }[] {
  const cats = displayCategories(summarize(d));
  return EXPERIENCE_AXIS_KEYS.map(({ key, label }) => {
    const found = cats.find((c) => c.key === key);
    return { key, label, score: found ? found.value : 0 };
  }).filter((x) => x.score > 0);
}

/** Calm, factual 1–2 sentence answer derived purely from structured Destination fields. */
export function tabQuickAnswer(d: Destination, tab: TabKey): { lead: string; detail: string } {
  const cur = d.currency ?? "USD";
  const mid = midDailyTotal(d);
  const allPlaces = placesFor(d.slug);
  const bookAhead = allPlaces.filter((p) => Boolean(p.bookAhead));

  switch (tab) {
    case "": {
      const r = summarize(d);
      const good = d.goodFor.slice(0, 3).map((t) => TRAVELER_TYPE_LABELS[t].toLowerCase()).join(", ");
      const bookTxt = bookAhead.length ? ` ${bookAhead.length} key sights need timed tickets ahead.` : "";
      const note = d.notFor.length
        ? ` Plan extra care for ${d.notFor.map((t) => TRAVELER_TYPE_LABELS[t].toLowerCase()).join(", ")}.`
        : "";
      return {
        lead: `${d.name} works best for ${d.daysNeeded ?? "3 to 5"} days in ${bestMonths(d)}.`,
        detail: `${r.overall ? `Rated ${r.overall.toFixed(1)}/5 overall. ` : ""}Strong match for ${good}.${bookTxt}${note}`,
      };
    }
    case "when-to-go": {
      const tough = d.months
        ? d.months
            .map((m, i) => ({ m, i }))
            .filter(({ m }) => m.rating <= 2)
            .map(({ i }) => MONTH_LONG[i])
        : [];
      return {
        lead: `Aim for ${bestMonths(d)}.`,
        detail: tough.length
          ? `${tough.join(" and ")} are the hardest months (watch weather, crowds, or short days).`
          : "Shoulder seasons trade slightly cooler weather for noticeably thinner crowds.",
      };
    }
    case "things-to-do": {
      const mustCount = allPlaces.filter((p) => p.tier === "must-see").length;
      const freeCount = allPlaces.filter((p) => p.priceLevel === 0).length;
      return {
        lead: `${mustCount} core sights, ${bookAhead.length} need advance timed booking.`,
        detail: `${freeCount} highlights are free. Plan ${d.daysNeeded ?? "3 to 4"} days so you are not rushing between neighborhoods.`,
      };
    }
    case "where-to-stay": {
      const hoods = d.neighborhoods ?? [];
      const first = hoods[0]?.name;
      const second = hoods[1]?.name;
      return {
        lead: first && second ? `Start with ${second} or ${first} for a first visit.` : `Pick your base by pace and mobility.`,
        detail: `${hoods.length} distinct neighborhoods covered below, tagged by traveler type, price level, and honest trade-offs.`,
      };
    }
    case "costs": {
      const budget = d.budget?.find((b) => b.tier === "Budget");
      const budgetTotal = budget ? budget.stay + budget.food + budget.transport + budget.activities : null;
      return {
        lead:
          mid !== null
            ? `Plan around ${formatMoney(mid, cur)} per person, per day for a comfortable mid-range trip.`
            : `Budget tiers are split by stay, food, transit, and activities.`,
        detail:
          budgetTotal !== null
            ? `Budget travelers can get by near ${formatMoney(budgetTotal, cur)}/day; switch currencies anytime.`
            : "Switch currencies at the top to see figures in USD or your home currency.",
      };
    }
    case "getting-around": {
      const topTransfer = d.gettingThere?.transfers[0];
      return {
        lead: d.gettingAround
          ? `Walkability ${d.gettingAround.walkability}/5 — skip renting a car.`
          : `Use rail and transit into the city center.`,
        detail: topTransfer
          ? `Fastest standard airport transfer: ${topTransfer.option} (${topTransfer.minutes} min, ${topTransfer.cost}).`
          : "Check entry requirements below before booking flights.",
      };
    }
    case "food": {
      const dishes = d.food?.dishes.slice(0, 3).map((x) => x.name).join(", ");
      return {
        lead: dishes ? `Start with ${dishes}.` : `Local staples and practical dining customs.`,
        detail: d.food?.tips ?? "Check local meal hours and cover charge norms before sitting down.",
      };
    }
    case "events": {
      const count = d.events?.length ?? 0;
      return {
        lead: `${count} recurring seasonal moments shape crowds and hotel prices across the year.`,
        detail: "Check overlapping festivals before locking hotel dates — major weeks fill up months ahead.",
      };
    }
    case "safety": {
      return {
        lead: d.advisory
          ? `US State Department Advisory: Level ${d.advisory.level} — ${d.advisory.summary}`
          : `Standard city awareness applies.`,
        detail: d.practical
          ? `Emergency: ${d.practical.emergency}. Tap water: ${d.practical.tapWater}`
          : "Review local scam and accessibility notes below.",
      };
    }
    case "reviews": {
      const r = summarize(d);
      return {
        lead: r.overall
          ? `${r.overall.toFixed(1)}/5 blended from ${r.count} expert and traveler reviews.`
          : "Expert and traveler reviews.",
        detail:
          "Estimated expert scores are clearly labeled as our reading of their published work, never as their own rating.",
      };
    }
  }
}

export function tabStarters(d: Destination, tab: TabKey, traveler?: TravelerType | null, monthIdx?: number | null): string[] {
  const who = traveler ? ` for ${TRAVELER_TYPE_LABELS[traveler].toLowerCase()}` : "";
  const when = monthIdx != null ? ` in ${MONTH_LONG[monthIdx]}` : "";

  switch (tab) {
    case "when-to-go":
      return [
        `Compare April vs October in ${d.name}${who}`,
        `What should I pack and expect${when || " in shoulder season"} in ${d.name}?`,
        `Is summer workable in ${d.name} if we tour early mornings?`,
      ];
    case "where-to-stay":
      return [
        `Which ${d.name} neighborhood fits best${who}?`,
        d.neighborhoods && d.neighborhoods.length >= 2
          ? `Compare ${d.neighborhoods[1].name} vs ${d.neighborhoods[2]?.name ?? d.neighborhoods[0].name} for noise and transit`
          : `Where should I stay in ${d.name} to walk everywhere?`,
        `Where in ${d.name} is quietest at night and flattest to walk?`,
      ];
    case "things-to-do":
      return [
        `What do I need to book weeks ahead in ${d.name}?`,
        `Build a calm ${d.daysNeeded?.split(" ")[0] ?? "3"}-day ${d.name} itinerary${who}${when}`,
        `Which ${d.name} sights work best on a rainy day?`,
      ];
    case "costs":
      return [
        `Break down a 4-day mid-range budget for ${d.name}`,
        `Where can I save money in ${d.name} without losing comfort?`,
        `Is ${d.name} cheaper than London for a week?`,
      ];
    case "getting-around":
      return [
        `What is the simplest way from the airport to central ${d.name}?`,
        `Do I need a transit pass or should I walk in ${d.name}?`,
        `What entry rules apply for US travelers visiting ${d.name}?`,
      ];
    case "safety":
      return [
        `What practical safety or scam habits matter most in ${d.name}?`,
        `How should we plan ${d.name} with limited mobility or a stroller?`,
        `Explain the Level ${d.advisory?.level ?? 2} advisory for ${d.name} in plain English`,
      ];
    default:
      return [
        `Build a ${d.daysNeeded ?? "3 to 4"}-day ${d.name} plan${who}${when} and tell me what to book first`,
        `Which neighborhood and hotel area in ${d.name} fits best${who}?`,
        `What booking deadlines should I lock in early for ${d.name}?`,
      ];
  }
}

export function compareStarters(a: Destination, b: Destination, traveler?: TravelerType | null, monthIdx?: number | null): string[] {
  const who = traveler ? ` for ${TRAVELER_TYPE_LABELS[traveler].toLowerCase()}` : "";
  const when = monthIdx != null ? ` in ${MONTH_LONG[monthIdx]}` : "";
  return [
    `Help me pick between ${a.name} and ${b.name}${who}${when}`,
    `Which fits a 4-day first trip from the US better: ${a.name} or ${b.name}?`,
    `Draft a calm 10-day itinerary combining ${a.name} and ${b.name}`,
  ];
}

/** Strict, grounded preview reply used ONLY when local dev lacks AI_GATEWAY_API_KEY. */
export function buildGroundedPreviewReply(slug: string, question: string, contextNote?: string): string {
  const d = getDestination(slug) ?? getDestination("rome")!;
  const q = question.toLowerCase();
  const lines: string[] = [];

  if (contextNote) {
    lines.push(`Using your trip details (${contextNote}):`);
  }

  if (q.includes("london") && q.includes("rome")) {
    const rome = getDestination("rome")!;
    const london = getDestination("london")!;
    const rMid = midDailyTotal(rome);
    const lMid = midDailyTotal(london);
    lines.push(
      `Choose London for shorter East Coast flights, free major museums, theatre, and contactless Tube transit across the city. Peak window: ${bestMonths(london)}.`,
    );
    lines.push(
      `Choose Rome for lower daily budgets (sample mid budget ${rMid ? formatMoney(rMid, "EUR") : "220 EUR"}/day vs London's ${lMid ? formatMoney(lMid, "GBP") : "252 GBP"}/day), outdoor piazzas, and everyday food. Peak window: ${bestMonths(rome)}. Share your dates and I'll map the full booking checklist.`,
    );
    return lines.join("\n\n");
  }

  if (d.level === "country" || d.level === "world-region") {
    lines.push(`${d.name}: ${conceptSummary(d)}`);
    if (d.whyGo.length) lines.push(`Highlights: ${d.whyGo.join("; ")}.`);
    if (d.advisory) lines.push(`US advisory: Level ${d.advisory.level} (${d.advisory.summary}).`);
    return lines.join("\n\n");
  }

  if (q.includes("when") || q.includes("month") || q.includes("october") || q.includes("april") || q.includes("summer") || q.includes("july") || q.includes("weather")) {
    const best = bestMonths(d);
    const oct = d.months?.[9];
    const jul = d.months?.[6];
    lines.push(`The sweet-spot months for ${d.name} are ${best}.`);
    if (oct) {
      lines.push(`In October, expect highs near ${cToF(oct.highC)}°F (${oct.highC}°C), ${oct.rainDays} rain days, and crowds ${oct.crowds}/5${oct.note ? ` — ${oct.note}` : ""}.`);
    }
    if (jul) {
      lines.push(`In July, highs reach ${cToF(jul.highC)}°F (${jul.highC}°C) with crowds ${jul.crowds}/5${jul.note ? ` (${jul.note})` : ""}.`);
    }
  } else if (q.includes("stay") || q.includes("neighborhood") || q.includes("monti") || q.includes("prati") || q.includes("trastevere") || q.includes("quiet") || q.includes("hotel")) {
    const hoods = d.neighborhoods ?? [];
    lines.push(`Where you stay in ${d.name} sets the pace of the trip:`);
    hoods.slice(0, 4).forEach((h) => {
      lines.push(`• ${h.name}: ${h.vibe}. Good: ${h.pros}. Watch for: ${h.cons}.`);
    });
  } else if (q.includes("cost") || q.includes("budget") || q.includes("cheap") || q.includes("money") || q.includes("price")) {
    const cur = d.currency ?? "USD";
    const mid = d.budget?.find((b) => b.tier === "Mid");
    const bud = d.budget?.find((b) => b.tier === "Budget");
    if (mid) {
      const total = mid.stay + mid.food + mid.transport + mid.activities;
      lines.push(
        `A comfortable mid-range day in ${d.name} runs about ${formatMoney(total, cur)} per person (stay ${formatMoney(mid.stay, cur)}, food ${formatMoney(mid.food, cur)}, transit ${formatMoney(mid.transport, cur)}, activities ${formatMoney(mid.activities, cur)} — sample guide estimates).`,
      );
    }
    if (bud) {
      const total = bud.stay + bud.food + bud.transport + bud.activities;
      lines.push(`Budget trips average around ${formatMoney(total, cur)}/day. Check current hotel rates for your dates before locking in.`);
    }
  } else if (q.includes("book") || q.includes("itinerary") || q.includes("day") || q.includes("plan") || q.includes("rain")) {
    const book = placesFor(d.slug).filter((p) => p.bookAhead);
    const it = d.itineraries?.[0];
    if (book.length) {
      lines.push(`Book these ahead first: ${book.map((p) => `${p.name} (${p.bookAhead})`).join("; ")}.`);
    }
    if (it) {
      lines.push(
        `A calm ${it.days}-day outline: ${it.plan.map((day, i) => `Day ${i + 1} — ${day.title}${day.notes ? ` (${day.notes})` : ""}`).join(" · ")}.`,
      );
    }
  } else if (q.includes("airport") || q.includes("around") || q.includes("entry") || q.includes("safe") || q.includes("scam") || q.includes("mobility") || q.includes("stroller")) {
    if (d.gettingThere?.transfers[0]) {
      const t = d.gettingThere.transfers[0];
      lines.push(`Fastest standard airport transfer: ${t.option} (${t.minutes} min, ${t.cost}).`);
    }
    if (d.gettingAround) {
      lines.push(`${d.gettingAround.summary} ${d.gettingAround.car}`);
    }
    if (d.practical) {
      lines.push(`Accessibility note: ${d.practical.accessibility}`);
    }
  } else {
    lines.push(`${d.name} works well for ${d.daysNeeded ?? "3 to 4"} days in ${bestMonths(d)}. ${conceptSummary(d)}`);
    if (d.ease) {
      lines.push(`Booking priority: ${d.ease.planning[1]}. Tell me your dates and I'll assemble the itinerary and timed tickets.`);
    }
    if (d.notForNote) {
      lines.push(`Worth planning around: ${d.notForNote}`);
    }
  }

  lines.push("Note: Sample guide figures shown here — check official hours and prices before booking.");
  return lines.join("\n\n");
}

export function getMonthShort(i: number): string {
  return MONTH_NAMES[i] ?? "";
}

export function placeBookWindowScore(p: Place): number {
  if (!p.bookAhead) return 0;
  const s = p.bookAhead.toLowerCase();
  if (s.includes("4") || s.includes("weeks")) return 3;
  if (s.includes("1 to 3") || s.includes("required")) return 2;
  return 1;
}
