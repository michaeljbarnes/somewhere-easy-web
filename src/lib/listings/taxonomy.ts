import type { GoodFor, ListingCategory, PriceLevel } from "./types";

export interface ListingType {
  key: string;
  /** The filter label, plural. */
  label: string;
  /** One of them, for a listing's own page. */
  one: string;
}

export interface CategoryInfo {
  key: ListingCategory;
  /** Short name, as on the guide's tab. */
  label: string;
  /** "thing to do", "things to do" */
  one: string;
  many: string;
  /** Subcategories. Cafes, bars and pubs sit under food; shows and nightlife under things to do. */
  types: ListingType[];
  /** The "good for" choices that make sense here. */
  goodFor: GoodFor[];
  /** What price levels 0 to 4 mean in words. */
  price: [string, string, string, string, string];
  /** The extra filters that make sense here: "free", and "open" (open now) where listings keep hours. Events have dates instead. */
  filters: ("free" | "open")[];
}

export const CATEGORIES: Record<ListingCategory, CategoryInfo> = {
  "things-to-do": {
    key: "things-to-do",
    label: "Things to do",
    one: "thing to do",
    many: "things to do",
    types: [
      { key: "landmark", label: "Landmarks and monuments", one: "Landmark" },
      { key: "museum", label: "Museums and galleries", one: "Museum" },
      { key: "church", label: "Churches and sacred places", one: "Church" },
      { key: "park", label: "Parks and gardens", one: "Park" },
      { key: "viewpoint", label: "Views", one: "Viewpoint" },
      { key: "market", label: "Markets and shopping", one: "Market" },
      { key: "walk", label: "Walks and neighborhoods", one: "Walk" },
      { key: "tour", label: "Tours and experiences", one: "Tour" },
      { key: "show", label: "Shows and nightlife", one: "Show" },
    ],
    goodFor: ["first-visit", "kids", "rainy-day", "date-night", "views", "outdoors", "groups", "late-night"],
    price: ["Free", "Low cost", "Mid-priced", "Pricey", "A splurge"],
    filters: ["free", "open"],
  },
  food: {
    key: "food",
    label: "Food and drink",
    one: "place to eat and drink",
    many: "places to eat and drink",
    types: [
      { key: "restaurant", label: "Restaurants", one: "Restaurant" },
      { key: "pizza", label: "Pizza", one: "Pizzeria" },
      { key: "street-food", label: "Street food and quick bites", one: "Quick bite" },
      { key: "cafe", label: "Cafes and bakeries", one: "Cafe" },
      { key: "sweets", label: "Gelato and sweets", one: "Sweets" },
      { key: "bar", label: "Bars and wine bars", one: "Bar" },
      { key: "pub", label: "Pubs", one: "Pub" },
      { key: "market", label: "Food markets and halls", one: "Food market" },
    ],
    goodFor: ["first-visit", "date-night", "kids", "groups", "solo", "late-night", "views", "outdoors"],
    price: ["Free", "Cheap eats", "Mid-priced", "Pricey", "A splurge"],
    filters: ["open"],
  },
  "where-to-stay": {
    key: "where-to-stay",
    label: "Stays",
    one: "place to stay",
    many: "places to stay",
    types: [
      { key: "hotel", label: "Hotels", one: "Hotel" },
      { key: "hostel", label: "Hostels", one: "Hostel" },
      { key: "guesthouse", label: "Guesthouses and B&Bs", one: "Guesthouse" },
      { key: "apartment", label: "Apartments and aparthotels", one: "Aparthotel" },
    ],
    goodFor: ["first-visit", "kids", "date-night", "groups", "solo", "views"],
    price: ["Free", "Budget", "Mid-range", "Upscale", "Luxury"],
    filters: [],
  },
  events: {
    key: "events",
    label: "Events",
    one: "event",
    many: "events",
    types: [
      { key: "festival", label: "Festivals", one: "Festival" },
      { key: "tradition", label: "Traditions and parades", one: "Tradition" },
      { key: "music", label: "Music and performance", one: "Music" },
      { key: "arts", label: "Arts and film", one: "Arts" },
      { key: "sport", label: "Sport", one: "Sport" },
      { key: "seasonal", label: "Seasonal and holidays", one: "Seasonal" },
      { key: "food", label: "Food and drink", one: "Food and drink" },
    ],
    goodFor: ["kids", "date-night", "groups", "outdoors", "late-night"],
    price: ["Free", "Low cost", "Mid-priced", "Pricey", "A splurge"],
    filters: ["free"],
  },
};

export const GOOD_FOR_LABELS: Record<GoodFor, string> = {
  kids: "Kids",
  "rainy-day": "A rainy day",
  "date-night": "Date night",
  "first-visit": "A first visit",
  groups: "Groups",
  solo: "Going solo",
  views: "A view",
  "late-night": "Late night",
  outdoors: "Being outdoors",
};

export const typeOf = (category: ListingCategory, key: string): ListingType | undefined => CATEGORIES[category].types.find((t) => t.key === key);

export const priceWords = (category: ListingCategory, level: PriceLevel): string => CATEGORIES[category].price[level];

/** "€€", "£££". Always shown beside the words, never alone. */
export const priceSigns = (level: PriceLevel, symbol: string): string => (level === 0 ? "" : symbol.repeat(level));
