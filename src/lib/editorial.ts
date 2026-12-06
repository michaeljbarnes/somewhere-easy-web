// The words the guide pages are built from. Everything here is worked out from
// the guide records: the question each tab answers, a short answer for each,
// the seasons, the facts at a glance. Nothing adds a price, an hour or a claim
// the guide record does not already hold.

import type { AnnualEvent, BudgetTier, Destination, MonthInfo, Neighborhood, Place, RatingCategory, Scores, TabKey, TravelerType } from "./types";
import { RATING_CATEGORIES, RATING_LABELS, TABS, TRAVELER_TYPE_LABELS } from "./types";
import { MONTH_LONG, MONTH_NAMES } from "./content";
import { convert, formatMoney } from "./currency";
import { airportByCode } from "./geo";
import { bestMonths, getDestination, isFullGuide, placesFor } from "./shown";

/* Small helpers. */

const WORDS = ["no", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten", "eleven", "twelve"];
export const inWords = (n: number) => WORDS[n] ?? String(n);
export const cap = (s: string) => (s ? s[0].toUpperCase() + s.slice(1) : s);
export const lowerFirst = (s: string) => (s ? s[0].toLowerCase() + s.slice(1) : s);
export const noEndDot = (s: string) => s.replace(/\.$/, "");
const sentences = (s: string) => s.match(/[^.!?]+[.!?]+(\s|$)/g)?.map((x) => x.trim()) ?? [s];

/** Where the opening of a paragraph ends: its first sentence, or two when the first is only a word or so ("Walk."). */
export function opening(s: string): [string, string] {
  const parts = sentences(s);
  const take = parts[0].length < 24 && parts.length > 1 ? 2 : 1;
  return [parts.slice(0, take).join(" "), parts.slice(take).join(" ")];
}
const plural = (n: number, one: string, many = `${one}s`) => (n === 1 ? one : many);
const mean = (xs: number[]) => xs.reduce((a, b) => a + b, 0) / xs.length;

export const cToF = (c: number) => Math.round((c * 9) / 5 + 32);

/** "A, B or C" */
export function joinList(items: string[], last = "or"): string {
  if (items.length <= 1) return items.join("");
  if (items.length === 2) return `${items[0]} ${last} ${items[1]}`;
  return `${items.slice(0, -1).join(", ")} ${last} ${items[items.length - 1]}`;
}

/** "May 2026" from "2026-05" */
export const reviewMonth = (ym: string) => `${MONTH_LONG[Number(ym.slice(5)) - 1]} ${ym.slice(0, 4)}`;

/** "4 December 2026" */
export function checkedOn(iso: string): string {
  const [y, m, day] = iso.split("-").map(Number);
  return `${day} ${MONTH_LONG[m - 1]} ${y}`;
}

/* Money: the local price first, then roughly what that is in dollars. */

const CURRENCY_NAMES: Record<string, string> = { EUR: "Euro", GBP: "Pound sterling", USD: "US dollar", JPY: "Yen" };
export const currencyName = (d: Destination) => `${CURRENCY_NAMES[d.currency ?? "USD"] ?? d.currency} (${d.currency ?? "USD"})`;

export interface Price {
  local: string;
  /** Rounded, from the sample exchange rates. Null when the place already uses dollars. */
  usd: string | null;
}

export function price(d: Destination, amount: number): Price {
  const cur = d.currency ?? "USD";
  return {
    local: formatMoney(amount, cur, { exact: true }), // pragma: allowlist secret
    usd: cur === "USD" ? null : formatMoney(convert(amount, cur, "USD"), "USD"),
  };
}

/** "€220 (about $255)" */
export const priceText = (p: Price) => (p.usd ? `${p.local} (about ${p.usd})` : p.local);

export const tierTotal = (b: BudgetTier) => b.stay + b.food + b.transport + b.activities;
export const tierOf = (d: Destination, tier: BudgetTier["tier"]) => d.budget?.find((b) => b.tier === tier);

const BUDGET_PARTS = [
  ["stay", "A place to stay"],
  ["food", "Food and drink"],
  ["transport", "Getting around"],
  ["activities", "Sights and activities"],
] as const;

const TIER_NOTES: Record<string, string> = {
  Budget: "Hostels or simple rooms, street food and markets, mostly free sights.",
  Mid: "A comfortable hotel, sit-down meals and the main paid sights.",
  Upscale: "A four-star hotel, good restaurants, taxis when you want them.",
  Luxury: "The top hotels, tasting menus, private guides and drivers.",
};
const TIER_NAMES: Record<string, string> = { Budget: "On a budget", Mid: "Mid-range", Upscale: "Upscale", Luxury: "Luxury" };

export interface DayCost {
  tier: string;
  name: string;
  note: string;
  total: Price;
  parts: { label: string; price: Price }[];
}

/** What a day costs one person at each level, before flights. */
export function dayCosts(d: Destination): DayCost[] {
  return (d.budget ?? []).map((b) => ({
    tier: b.tier,
    name: TIER_NAMES[b.tier],
    note: TIER_NOTES[b.tier],
    total: price(d, tierTotal(b)),
    parts: BUDGET_PARTS.map(([key, label]) => ({ label, price: price(d, b[key]) })),
  }));
}

export const midDay = (d: Destination): Price | null => {
  const mid = tierOf(d, "Mid");
  return mid ? price(d, tierTotal(mid)) : null;
};

/* The months and the seasons. */

/** Indexes (0 = January) of the months sharing the top rating. */
export function bestMonthIdx(months: MonthInfo[]): number[] {
  if (!months.length) return [];
  const top = Math.max(...months.map((m) => m.rating));
  return months.flatMap((m, i) => (m.rating === top ? [i] : []));
}
/** Indexes of the months sharing the lowest rating. */
function worstMonthIdx(months: MonthInfo[]): number[] {
  if (!months.length) return [];
  const low = Math.min(...months.map((m) => m.rating));
  return months.flatMap((m, i) => (m.rating === low ? [i] : []));
}

const CROWD_WORDS = ["", "very quiet", "quiet", "steady", "busy", "packed"];
const PRICE_WORDS = ["", "lowest", "low", "average", "high", "highest"];

export interface MonthRow {
  i: number;
  short: string;
  long: string;
  hiF: number;
  loF: number;
  rain: number;
  crowds: number;
  crowdWord: string;
  priceWord: string;
  best: boolean;
  skip: boolean;
  note?: string;
}

export function monthRows(d: Destination): MonthRow[] {
  const months = d.months ?? [];
  const best = bestMonthIdx(months);
  const worst = worstMonthIdx(months);
  return months.map((m, i) => ({
    i,
    short: MONTH_NAMES[i],
    long: MONTH_LONG[i],
    hiF: cToF(m.highC),
    loF: cToF(m.lowC),
    rain: m.rainDays,
    crowds: m.crowds,
    crowdWord: CROWD_WORDS[m.crowds],
    priceWord: PRICE_WORDS[m.prices],
    best: best.includes(i),
    skip: worst.includes(i),
    note: m.note,
  }));
}

const SEASON_MONTHS = [
  [2, 3, 4],
  [5, 6, 7],
  [8, 9, 10],
  [11, 0, 1],
];
const SEASON_NAMES = ["Spring", "Summer", "Fall", "Winter"];

export interface Season {
  name: string;
  /** "March to May" */
  span: string;
  /** Our one-line read on the season. */
  verdict: string;
  temps: string;
  line: string;
  events: AnnualEvent[];
}

const level = (avg: number, words: string[]) => words[avg <= 1.5 ? 0 : avg <= 2.5 ? 1 : avg <= 3.5 ? 2 : avg <= 4.5 ? 3 : 4];

/** The year in four parts, named for the hemisphere the place is in. */
export function seasons(d: Destination): Season[] {
  const rows = monthRows(d);
  const all = d.months ?? [];
  if (!rows.length) return [];
  const south = d.coordinates.lat < 0;
  return SEASON_MONTHS.map((idx, s) => {
    const months = idx.map((i) => rows[i]);
    const rating = mean(idx.map((i) => all[i].rating));
    const his = months.map((m) => m.hiF);
    const los = months.map((m) => m.loF);
    return {
      name: SEASON_NAMES[south ? (s + 2) % 4 : s],
      span: `${months[0].long} to ${months[2].long}`,
      verdict: rating >= 4.5 ? "Our pick" : rating >= 3.75 ? "A good time to go" : rating >= 2.75 ? "Worth it, with trade-offs" : "The one to skip if you can",
      temps: `Highs of ${Math.min(...his)} to ${Math.max(...his)}°F, lows of ${Math.min(...los)} to ${Math.max(...los)}°F`,
      line: `About ${Math.round(mean(months.map((m) => m.rain)))} rainy days a month, ${level(mean(months.map((m) => m.crowds)), ["very thin", "thin", "steady", "heavy", "peak"])} crowds and ${level(mean(idx.map((i) => all[i].prices)), ["the year's lowest", "low", "average", "high", "peak"])} prices.`,
      events: (d.events ?? []).filter((e) => idx.includes(e.month - 1)),
    };
  });
}

/** "April, May and October" */
export const bestMonthNames = (d: Destination, last = "and") => joinList(bestMonthIdx(d.months ?? []).map((i) => MONTH_LONG[i]), last);

/* Places to see. */

const TIER_HEADS: Record<Place["tier"], [string, string]> = {
  "must-see": ["Don't miss", "The ones the trip is built around."],
  "worth-it": ["Worth your time", "Add these if you have a spare half day."],
  interest: ["If it's your thing", "Good, but not for everyone."],
};

export interface SightGroup {
  tier: Place["tier"];
  title: string;
  note: string;
  places: Place[];
}

export function sightGroups(slug: string): SightGroup[] {
  const all = placesFor(slug);
  return (Object.keys(TIER_HEADS) as Place["tier"][])
    .map((tier) => ({ tier, title: TIER_HEADS[tier][0], note: TIER_HEADS[tier][1], places: all.filter((p) => p.tier === tier) }))
    .filter((g) => g.places.length);
}

const PLACE_COST = ["Free", "Low cost", "Mid-priced", "Pricey", "A splurge"];
const HOOD_COST = ["", "Cheap", "Good value", "Mid-priced", "Expensive"];
export const hoodCost = (h: Neighborhood) => HOOD_COST[h.priceLevel];

const CATEGORY_NAMES: Record<Place["category"], string> = {
  attraction: "Sight",
  museum: "Museum",
  park: "Park",
  tour: "Tour",
  show: "Show",
  restaurant: "Restaurant",
  cafe: "Café",
  market: "Market",
  hotel: "Hotel",
  "neighborhood-walk": "Walk",
};
export const placeKind = (p: Place) => CATEGORY_NAMES[p.category];

/** The practical line under a place: how long, what it costs, what suits it. */
export function placeFacts(p: Place): string[] {
  return [
    p.timeNeeded,
    PLACE_COST[p.priceLevel],
    ...(p.kidFriendly ? ["Good with kids"] : []),
    ...(p.rainyDay ? ["Works in the rain"] : []),
    ...(p.stepFree ? ["Step-free"] : []),
  ];
}

export const bookAheadPlaces = (slug: string) => placesFor(slug).filter((p) => p.bookAhead);

/* Who a place suits. */

export const travelerLabel = (t: TravelerType) => TRAVELER_TYPE_LABELS[t];

/** Who a place suits, as short sentences: "Couples, first trip abroad and solo travelers". */
export function fit(d: Destination): { good: string; less: string | null; note?: string } {
  const list = (types: TravelerType[]) => cap(joinList(types.map((t) => travelerLabel(t).toLowerCase()), "and"));
  return { good: list(d.goodFor), less: d.notFor.length ? list(d.notFor) : null, note: d.notForNote };
}

/* Reviews. */

/** The category scores a reviewer gave. A reviewer's "ease" score is left out: we don't rate places by ease. */
export const scoreList = (s: Scores): string[] =>
  RATING_CATEGORIES.filter((k: RatingCategory) => k !== "ease" && s[k] !== undefined).map((k) => `${RATING_LABELS[k]} ${s[k]}`);

/* Getting there. */

export interface FlightRow {
  code: string;
  city: string;
  hours: number;
}

/** Nonstop routes from the US airports we know about, shortest first. */
export function flights(d: Destination): FlightRow[] {
  return Object.entries(d.gettingThere?.directFrom ?? {})
    .map(([code, hours]) => ({ code, city: airportByCode(code).code === code ? airportByCode(code).city : code, hours }))
    .sort((a, b) => a.hours - b.hours);
}

export const hoursText = (h: number) => (Number.isInteger(h) ? `${h} hours` : `${Math.floor(h)}½ hours`);

function flightLine(d: Destination): string | null {
  const list = flights(d);
  if (!list.length) return null;
  const ny = list.find((f) => f.code === "JFK") ?? list[0];
  return `Nonstop from ${inWords(list.length)} US ${plural(list.length, "airport")} on our list; about ${hoursText(ny.hours)} from ${ny.city}`;
}

/* The chapters of a full guide: one per tab, each with its own URL. */

const QUESTIONS: Record<TabKey, (name: string) => string> = {
  "": (n) => `${n}, in short`,
  "when-to-go": (n) => `When is the best time to visit ${n}?`,
  "things-to-do": (n) => `What should you see and do in ${n}?`,
  events: (n) => `What's on in ${n} through the year?`,
  "where-to-stay": (n) => `Where should you stay in ${n}?`,
  food: (n) => `What should you eat in ${n}?`,
  "getting-around": (n) => `How do you get to ${n}, and around it?`,
  costs: (n) => `How much does a trip to ${n} cost?`,
  safety: (n) => `Is ${n} safe, and what should you know before you go?`,
  reviews: (n) => `What do travelers and experts say about ${n}?`,
};

export interface Chapter {
  tab: TabKey;
  /** The tab's name, as it appears in the tab bar. */
  label: string;
  question: string;
  /** The short answer, so the page leads with it. */
  answer: string;
}

function shortAnswer(d: Destination, tab: TabKey): string {
  const rows = monthRows(d);
  const all = placesFor(d.slug);
  switch (tab) {
    case "":
      return d.summary;
    case "when-to-go": {
      const best = rows.filter((m) => m.best);
      const skip = rows.filter((m) => m.skip);
      const his = best.map((m) => m.hiF);
      const skipHi = Math.round(mean(skip.map((m) => m.hiF)));
      const skipWhy = mean(skip.map((m) => m.crowds)) >= 4 ? "the city at its busiest" : `about ${Math.round(mean(skip.map((m) => m.rain)))} rainy days a month`;
      return `Aim for ${joinList(best.map((m) => m.long), "or")}, when daytime highs run ${Math.min(...his)} to ${Math.max(...his)}°F. ${joinList(skip.map((m) => m.long), "and")} ${skip.length === 1 ? "is the month" : "are the months"} we'd skip: highs around ${skipHi}°F and ${skipWhy}.`;
    }
    case "things-to-do": {
      const must = all.filter((p) => p.tier === "must-see");
      const book = must.filter((p) => p.bookAhead);
      const booking = book.length
        ? ` ${cap(inWords(book.length))} of them ${book.length === 1 ? "needs" : "need"} booking before you go: ${joinList(book.map((p) => p.name), "and")}.`
        : "";
      return `${d.name} has ${inWords(must.length)} ${plural(must.length, "thing")} you shouldn't miss.${booking} The rest you can decide on the day.`;
    }
    case "events": {
      const ev = d.events ?? [];
      if (!ev.length) return "No annual events listed yet.";
      const first = ev[0];
      const last = ev[ev.length - 1];
      return `${cap(inWords(ev.length))} dates worth knowing about, from ${first.name} in ${MONTH_LONG[first.month - 1]} to ${last.name} in ${MONTH_LONG[last.month - 1]}. Check them against your dates: some are a reason to come, and some just mean busier streets.`;
    }
    case "where-to-stay": {
      const hoods = d.neighborhoods ?? [];
      if (!hoods.length) return "No neighborhoods listed yet.";
      const first = hoods.filter((h) => h.bestFor.includes("first-trip-abroad"));
      const kids = hoods.filter((h) => h.bestFor.includes("young-kids") && !first.includes(h));
      const low = Math.min(...hoods.map((h) => h.priceLevel));
      const cheap = hoods.filter((h) => h.priceLevel === low && !first.includes(h));
      const names = (list: Neighborhood[]) => joinList(list.map((h) => h.name), "or");
      return [
        first.length ? `First visit? Stay in ${names(first)}.` : "",
        kids.length ? `With kids, look at ${names(kids)}.` : "",
        cheap.length ? `To spend less, try ${names(cheap)}.` : "",
      ]
        .filter(Boolean)
        .join(" ");
    }
    case "food": {
      const dishes = d.food?.dishes ?? [];
      const tip = d.food ? sentences(d.food.tips)[0] : "";
      return `${cap(inWords(Math.min(3, dishes.length)))} things to order first: ${joinList(dishes.slice(0, 3).map((x) => x.name), "and")}. ${tip}`;
    }
    case "getting-around": {
      const t = d.gettingThere?.transfers[0];
      const around = sentences(d.gettingAround?.summary ?? "").slice(0, 2).join(" ");
      return `${around}${t ? ` From the airport: ${t.option}, about ${t.minutes} minutes.` : ""}`;
    }
    case "costs": {
      const mid = midDay(d);
      return mid
        ? `Plan on about ${priceText(mid)} per person per day for a mid-range trip. That covers a place to stay, food, getting around and sights, but not flights.`
        : "";
    }
    case "safety": {
      const a = d.advisory;
      return `${a ? `The US State Department advisory is Level ${a.level}: ${lowerFirst(a.summary)} ` : ""}${d.practical?.safetyNotes ?? ""}`;
    }
    case "reviews": {
      const ex = d.expertReviews?.length ?? 0;
      const tr = d.travelerReviews?.length ?? 0;
      return `${cap(inWords(ex))} expert ${plural(ex, "review")} and ${inWords(tr)} traveler ${plural(tr, "review")} so far. All of them are samples while we build the guide.`;
    }
  }
}

export function chapters(d: Destination): Chapter[] {
  if (!isFullGuide(d)) return [];
  return TABS.map((t) => ({ tab: t.key, label: t.label, question: QUESTIONS[t.key](d.name), answer: shortAnswer(d, t.key) }));
}

export const chapterFor = (d: Destination, tab: TabKey): Chapter => chapters(d).find((c) => c.tab === tab)!;

/** The chapters either side of this one, for "next" links. */
export function neighbors(d: Destination, tab: TabKey): { prev?: Chapter; next?: Chapter } {
  const list = chapters(d);
  const i = list.findIndex((c) => c.tab === tab);
  return { prev: list[i - 1], next: list[i + 1] };
}

/* The facts at a glance. */

export interface Fact {
  label: string;
  value: string;
}

export function glance(d: Destination): Fact[] {
  const mid = midDay(d);
  const t = d.gettingThere?.transfers[0];
  const flight = flightLine(d);
  const facts: (Fact | null)[] = [
    d.months ? { label: "Best time", value: bestMonths(d) } : null,
    d.daysNeeded ? { label: "How long", value: `${d.daysNeeded} days` } : null,
    mid ? { label: "A mid-range day", value: `${priceText(mid)} per person` } : null,
    flight ? { label: "Flights", value: flight } : null,
    t ? { label: "From the airport", value: `${t.option}, ${t.minutes} min` } : null,
  ];
  return facts.filter((f): f is Fact => f !== null);
}

/* A note from us. Sample copy that only restates what the guide record says. */

const NOTES: Record<string, string[]> = {
  rome: [
    "Rome rewards a slow start. Give it three or four days, book the Colosseum, the Vatican Museums and the Borghese Gallery before you fly, and do your sightseeing in the morning.",
    "Then stop. Keep the afternoons loose and the evenings for a piazza and a long dinner. That part of Rome isn't on any ticket, and it's the part people remember.",
  ],
  london: [
    "London is big, so don't try to cover it. Give it four or five days and pick a few neighborhoods instead.",
    "Tap your card on the Tube, spend your days in the free museums and save the splurge for one West End show. Book that show, and your UK ETA, before you fly.",
  ],
};

export const ourNote = (slug: string): string[] | undefined => NOTES[slug];

/* Events, in calendar order with the month spelled out. */

export const eventsByMonth = (d: Destination) => [...(d.events ?? [])].sort((a, b) => a.month - b.month).map((e) => ({ ...e, monthName: MONTH_LONG[e.month - 1] }));

/* Day trips: link the ones we have a guide for. */

export function dayTrips(d: Destination): { name: string; guide?: Destination; travelTime: string; how: string }[] {
  return (d.dayTrips ?? []).map((t) => {
    const guide = getDestination(t.destination);
    return { name: guide?.name ?? t.destination, guide, travelTime: t.travelTime, how: t.how };
  });
}

/** The first-visit plan, with each day's places looked up. */
export function firstPlan(d: Destination): { days: number; plan: { title: string; notes?: string; places: Place[] }[] } | null {
  const it = d.itineraries?.[0];
  if (!it) return null;
  const all = placesFor(d.slug);
  return {
    days: it.days,
    plan: it.plan.map((day) => ({
      title: day.title,
      notes: day.notes,
      places: day.placeIds.flatMap((id) => all.filter((p) => p.id === id)),
    })),
  };
}

/* The invitation to chat: one friendly line and a few ways in. */

export interface Invite {
  title: string;
  line: string;
  placeholder: string;
  starters: string[];
}

export function chatInvite(d: Destination, tab: TabKey = ""): Invite {
  const full = isFullGuide(d);
  const byTab: Partial<Record<TabKey, string[]>> = {
    "when-to-go": [`Is July a bad idea for ${d.name}?`, `When are the crowds thinnest in ${d.name}?`],
    "things-to-do": [`What should we book first in ${d.name}?`, `Plan three days in ${d.name} for us`],
    "where-to-stay": [`Which ${d.name} neighborhood suits a first visit?`, `Where should a family stay in ${d.name}?`],
    food: [`Where should we eat on our first night in ${d.name}?`, `What should we order in ${d.name}?`],
    "getting-around": [`What's the best way in from the airport?`, `Do we need a transit pass in ${d.name}?`],
    costs: [`What would four days in ${d.name} cost two of us?`, `Where can we save money in ${d.name}?`],
  };
  return {
    title: "Want us to plan this for you?",
    line: `Chat with us about ${d.name}. Tell us who's going and when, and we'll shape the trip around you.`,
    placeholder: `Ask us anything about ${d.name}`,
    starters:
      byTab[tab] ??
      (full
        ? [`Plan ${d.daysNeeded?.split(" ")[0] ?? "a few"} days in ${d.name} for us`, `When should we go to ${d.name}?`]
        : [`Where in ${d.name} should we start?`, `When is ${d.name} at its best?`]),
  };
}
