// The guide record schema. Structure lives here, not in the prompts.
// See the "Guide engine prompts" doc for the field-by-field description.

export type Level = "world-region" | "country" | "region" | "city";

export const TRAVELER_TYPES = [
  "solo",
  "couple",
  "young-kids",
  "teens",
  "friends",
  "limited-mobility",
  "first-trip-abroad",
  "luxury",
  "budget",
] as const;
export type TravelerType = (typeof TRAVELER_TYPES)[number];

export const TRAVELER_TYPE_LABELS: Record<TravelerType, string> = {
  solo: "Solo travelers",
  couple: "Couples",
  "young-kids": "Families with young kids",
  teens: "Families with teens",
  friends: "Friends groups",
  "limited-mobility": "Limited mobility",
  "first-trip-abroad": "First trip abroad",
  luxury: "Luxury",
  budget: "Budget",
};

/** Review categories, rated 1 to 5. */
export const RATING_CATEGORIES = [
  "atmosphere",
  "ease",
  "thingsToDo",
  "food",
  "value",
  "safety",
  "crowds",
  "weather",
  "friendliness",
] as const;
export type RatingCategory = (typeof RATING_CATEGORIES)[number];

export const RATING_LABELS: Record<RatingCategory, string> = {
  atmosphere: "Atmosphere",
  ease: "Ease",
  thingsToDo: "Things to do",
  food: "Food and drink",
  value: "Value",
  safety: "Safety",
  crowds: "Crowds",
  weather: "Weather",
  friendliness: "Friendliness",
};

export type Scores = Partial<Record<RatingCategory, number>> & { overall: number };

export interface ExpertReview {
  expert: string;
  role: string;
  /** "estimated" = scored by Somewhere Easy from the expert's published review. */
  kind: "estimated" | "claimed";
  summary: string;
  sourceUrl?: string;
  scores: Scores;
  date: string;
}

export interface TravelerReview {
  author: string;
  month: string; // YYYY-MM
  travelerType: TravelerType;
  tripDays: number;
  verified: boolean;
  wouldReturn: boolean;
  text: string;
  scores: Scores;
}

export interface MonthInfo {
  rating: 1 | 2 | 3 | 4 | 5;
  highC: number;
  lowC: number;
  rainDays: number;
  crowds: 1 | 2 | 3 | 4 | 5;
  prices: 1 | 2 | 3 | 4 | 5;
  note?: string;
}

export interface BudgetTier {
  tier: "Budget" | "Mid" | "Upscale" | "Luxury";
  /** Per person per day, local currency. */
  stay: number;
  food: number;
  transport: number;
  activities: number;
}

export interface Neighborhood {
  name: string;
  vibe: string;
  bestFor: TravelerType[];
  priceLevel: 1 | 2 | 3 | 4;
  pros: string;
  cons: string;
}

export interface AnnualEvent {
  name: string;
  month: number; // 1-12
  description: string;
}

export interface ItineraryDay {
  title: string;
  placeIds: string[];
  notes?: string;
}

export interface Transfer {
  option: string;
  minutes: number;
  cost: string;
  notes?: string;
}

export interface Destination {
  slug: string;
  name: string;
  level: Level;
  /** Main parent: sets URL and breadcrumbs. */
  parent?: string;
  /** Other groups it belongs to (the Baltics, etc). */
  alsoIn?: string[];
  coordinates: { lat: number; lng: number };
  currency?: string; // ISO code
  summary: string;
  whyGo: string[];
  goodFor: TravelerType[];
  notFor: TravelerType[];
  notForNote?: string;
  ease?: {
    overall: number;
    arrival: [number, string];
    gettingAround: [number, string];
    language: [number, string];
    safety: [number, string];
    accessibility: [number, string];
    planning: [number, string];
  };
  travelerFit?: Partial<Record<TravelerType, number>>;
  months?: MonthInfo[]; // 12 entries, Jan first
  daysNeeded?: string;
  budget?: BudgetTier[];
  everydayPrices?: { item: string; price: number }[];
  gettingThere?: {
    airports: { code: string; name: string; lat: number; lng: number }[];
    /** Known direct routes by US origin airport code, with block hours. */
    directFrom: Record<string, number>;
    transfers: Transfer[];
    entryRules: { summary: string; url: string; asOf: string };
  };
  gettingAround?: { walkability: number; summary: string; car: string; passes?: string };
  neighborhoods?: Neighborhood[];
  itineraries?: { days: number; plan: ItineraryDay[] }[];
  dayTrips?: { destination: string; travelTime: string; how: string }[];
  events?: AnnualEvent[];
  food?: { dishes: { name: string; note: string }[]; tips: string };
  practical?: {
    languages: string;
    plugs: string;
    tipping: string;
    emergency: string;
    safetyNotes: string;
    scams: string;
    accessibility: string;
    tapWater: string;
  };
  advisory?: { level: 1 | 2 | 3 | 4; summary: string; url: string; asOf: string };
  topDestinations?: string[];
  expertReviews?: ExpertReview[];
  travelerReviews?: TravelerReview[];
  heroImage?: string;
  lastVerified: string;
  sources?: { label: string; url: string }[];
}

export type PlaceCategory =
  | "attraction"
  | "museum"
  | "park"
  | "tour"
  | "show"
  | "restaurant"
  | "cafe"
  | "market"
  | "hotel"
  | "neighborhood-walk";

export interface Place {
  id: string;
  name: string;
  destination: string;
  neighborhood: string;
  category: PlaceCategory;
  tier: "must-see" | "worth-it" | "interest";
  description: string;
  why: string;
  priceLevel: 0 | 1 | 2 | 3 | 4; // 0 = free
  timeNeeded: string;
  bookAhead?: string;
  kidFriendly: boolean;
  rainyDay: boolean;
  stepFree: boolean;
  tags: string[];
  coordinates: { lat: number; lng: number };
  bookingUrl?: string;
}

export const TABS = [
  { key: "", label: "Overview" },
  { key: "when-to-go", label: "When to go" },
  { key: "things-to-do", label: "Things to do" },
  { key: "events", label: "Events" },
  { key: "where-to-stay", label: "Stay" },
  { key: "food", label: "Food" },
  { key: "getting-around", label: "Getting around" },
  { key: "costs", label: "Costs" },
  { key: "safety", label: "Safety" },
  { key: "reviews", label: "Reviews" },
] as const;
export type TabKey = (typeof TABS)[number]["key"];
