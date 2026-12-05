import {
  ancestry,
  bestMonths,
  destinations,
  isFullGuide,
  MONTH_LONG,
  MONTH_NAMES,
  placesFor,
} from "@/lib/content";
import { resolvePlacePair } from "@/lib/compare";
import { summarize, type RatingSummary } from "@/lib/ratings";
import {
  TABS,
  TRAVELER_TYPE_LABELS,
  type Destination,
  type RatingCategory,
  type TabKey,
} from "@/lib/types";

export type ConceptId = 1 | 2 | 3;

export const CURRENCY_SYMBOL: Record<string, string> = {
  EUR: "€",
  GBP: "£",
  USD: "$",
  JPY: "¥",
};

export function currencySym(d: Destination): string {
  return CURRENCY_SYMBOL[d.currency ?? "USD"] ?? "$";
}

export function cToF(c: number): number {
  return Math.round((c * 9) / 5 + 32);
}

export function conceptGuidePath(concept: ConceptId, d: Destination, tab: TabKey | "" = ""): string {
  const base = `/concepts/${concept}/guides/` + ancestry(d).map((x) => x.slug).join("/");
  return tab ? `${base}/${tab}` : base;
}

export function conceptComparePath(concept: ConceptId, aSlug: string, bSlug: string): string {
  return `/concepts/${concept}/compare/${aSlug}-vs-${bSlug}`;
}

export function conceptSignupPath(concept: ConceptId, query = ""): string {
  return `/concepts/${concept}/signup${query ? `?${query}` : ""}`;
}

/**
 * Friendly editorial summaries that keep src/content untouched for live pages
 * while removing legacy phrasing that called a destination itself "easy".
 */
const EDITORIAL_SUMMARIES: Record<string, string> = {
  italy:
    "Art, food, and coastline linked by fast trains. Most first trips pair Rome with Florence or Venice.",
  london:
    "Direct flights from most US hubs, world-class free museums, West End theatre, and contactless Tube transit across one of Europe's great capitals.",
  portugal:
    "Sunlit coastal weather, strong value, and compact cities linked by fast rail — a welcoming first stop in Europe.",
  "amalfi-coast":
    "Cliffside towns, lemon groves, and ferry days along the sea — unforgettable once transfers and hotel spots are lined up ahead.",
  "united-kingdom":
    "Shared language, deep history, free museums, and short overnight flights from the US East Coast.",
};

export function editorialSummary(d: Destination): string {
  return EDITORIAL_SUMMARIES[d.slug] ?? d.summary;
}

/** Clean version of whyGo without calling a place itself "easy". */
export function editorialWhyGo(d: Destination): string[] {
  return d.whyGo.map((line) =>
    line
      .replace(/^Eating well is easy and affordable/i, "Eating well comes naturally and affordably")
      .replace(/^Easy trains between countries$/i, "Fast trains connecting neighboring countries")
  );
}

/** Clean version of a place's short why line. */
export function editorialPlaceWhy(why: string): string {
  return why.replace(/easy to do in two hours/i, "doable in two unhurried hours");
}

/** Clean version of expert review summary without destination-ease phrasing. */
export function editorialExpertSummary(summary: string): string {
  return summary.replace(/^The easiest first trip abroad/i, "A welcoming first trip abroad");
}

/** Editorial + traveler rating categories excluding legacy "ease" scoring. */
export function displayCategories(ratings: RatingSummary) {
  return ratings.categories.filter((c) => c.key !== "ease");
}

/** Individual review score entries excluding "overall" and legacy "ease". */
export function displayReviewScoreEntries(scores: Partial<Record<RatingCategory | "overall", number>>) {
  return Object.entries(scores).filter(([k]) => k !== "overall" && k !== "ease") as [RatingCategory, number][];
}

/** Rank child destinations: full guides first, then overall sample rating, then name. */
export function rankDestinations(list: Destination[]): Destination[] {
  return [...list].sort(
    (a, b) =>
      Number(isFullGuide(b)) - Number(isFullGuide(a)) ||
      (summarize(b).overall ?? 0) - (summarize(a).overall ?? 0) ||
      a.name.localeCompare(b.name),
  );
}

/** Pure factual trip practicals from sample data — zero numeric ease scores. */
export function factualPracticals(d: Destination): { key: string; label: string; note: string }[] {
  if (!d.ease) return [];
  return [
    { key: "arrival", label: "Getting from the airport", note: d.ease.arrival[1] },
    { key: "gettingAround", label: "Getting around town", note: d.ease.gettingAround[1] },
    { key: "planning", label: "What to book ahead", note: d.ease.planning[1] },
    { key: "language", label: "Language", note: d.ease.language[1] },
    { key: "safety", label: "Street smarts", note: d.ease.safety[1] },
    { key: "accessibility", label: "Streets & step-free access", note: d.ease.accessibility[1] },
  ];
}

export function midDailyTotal(d: Destination): number | null {
  const mid = d.budget?.find((b) => b.tier === "Mid");
  if (!mid) return null;
  return mid.stay + mid.food + mid.transport + mid.activities;
}

export function bookAheadPlaces(d: Destination) {
  return placesFor(d.slug).filter((p) => Boolean(p.bookAhead));
}

export function jfkFlightLabel(d: Destination): string | null {
  const hrs = d.gettingThere?.directFrom?.JFK;
  if (!hrs) return null;
  return `${hrs}h nonstop from JFK`;
}

/** Plain-language opening answer (AFAR / Fora voice) for any guide tab. */
export function friendlyTabIntro(d: Destination, tab: TabKey): { question: string; answer: string } {
  const months = bestMonths(d);
  const mid = midDailyTotal(d);
  const s = currencySym(d);
  const bookList = bookAheadPlaces(d);

  switch (tab) {
    case "":
      return {
        question: `What's ${d.name} actually like?`,
        answer: `${d.name} shines over ${d.daysNeeded ?? "3 to 4"} unhurried days, especially in ${months}. Expect roughly ${mid ? `${s}${mid} a day` : "mid-range European rates"} per person, great walking neighborhoods, and ${bookList.length > 0 ? `${bookList.length} major sights worth booking before you fly` : "plenty you can discover on foot"}.`,
      };
    case "when-to-go":
      return {
        question: `When's the best time to visit ${d.name}?`,
        answer: `Aim for ${months} for the happiest balance of comfortable temperatures, long daylight, and calmer streets. Summer brings peak heat and crowds; winter brings quieter museums and lower hotel rates.`,
      };
    case "where-to-stay": {
      const topHoods = (d.neighborhoods ?? []).slice(0, 2).map((n) => n.name).join(" or ");
      return {
        question: `Where should I stay in ${d.name}?`,
        answer: `Pick your base by how you like to spend evenings. For a classic first visit, ${topHoods || "a central neighborhood"} puts morning sights and neighborhood dinners within walking distance.`,
      };
    }
    case "things-to-do":
      return {
        question: `What's genuinely worth your time in ${d.name}?`,
        answer: `Anchor each morning with one headline sight, then leave afternoons open for piazzas, markets, and wandering. ${bookList.length > 0 ? `Reserve ${bookList.slice(0, 3).map((p) => p.name).join(", ")} ahead so you skip ticket lines.` : ""}`,
      };
    case "food":
      return {
        question: `What should I eat in ${d.name}?`,
        answer: d.food
          ? `Order local staples — ${d.food.dishes.slice(0, 3).map((x) => x.name).join(", ")} — and remember local meal timing: ${d.food.tips}`
          : `Step two streets away from major monuments for the best neighborhood cooking.`,
      };
    case "costs":
      return {
        question: `How much does a trip to ${d.name} actually cost?`,
        answer: mid
          ? `A comfortable mid-range trip runs around ${s}${mid} per person per day (sharing a double room), covering a central hotel, sit-down meals, transit, and tickets.`
          : `Costs swing most by hotel season and neighborhood.`,
      };
    case "getting-around":
      return {
        question: `How do I get from the airport and around ${d.name}?`,
        answer: d.gettingAround?.summary ?? `Walk the historic center and pair trains with occasional taxis at night.`,
      };
    case "events":
      return {
        question: `What's on the calendar in ${d.name}?`,
        answer: `From spring celebrations to autumn festivals and December markets, timing your trip around a local event can make the city feel completely different — just book hotels early for peak weeks.`,
      };
    case "safety":
      return {
        question: `What should I know to stay safe and prepared in ${d.name}?`,
        answer: d.practical?.safetyNotes ?? `Standard big-city awareness goes a long way: keep bags zipped in crowded spots and check official entry updates before flying.`,
      };
    case "reviews": {
      const r = summarize(d);
      return {
        question: `What do travelers and advisors say about ${d.name}?`,
        answer: `Rated ${r.overall?.toFixed(1) ?? "—"} out of 5 across sample advisor and traveler notes. We show honest trade-offs alongside the highlights — and always label estimated scores clearly.`,
      };
    }
  }
}

/** Friendly, conversational chat prompts for the light guide invitation. */
export function friendlyChatStarters(d: Destination, tab: TabKey = ""): string[] {
  if (tab === "where-to-stay") {
    return [
      `Help me pick the right neighborhood in ${d.name} for our group`,
      `Suggest a calm hotel area in ${d.name} and help with bookings`,
    ];
  }
  if (tab === "when-to-go") {
    return [
      `Is October or April better for ${d.name}?`,
      `Build a 4-day ${d.name} plan around spring weather`,
    ];
  }
  return [
    `Plan 3 unhurried days in ${d.name} and tell me what to book first`,
    `Where should we stay in ${d.name} for a first visit?`,
    `Help us pick dates and handle timed tickets for ${d.name}`,
  ];
}

/** Friendly editorial chapters for Rome vs London (and fallback for any pair). */
export interface EditorialCompareChapter {
  id: string;
  kicker: string;
  heading: string;
  intro: string;
  aHeading: string;
  aCopy: string;
  bHeading: string;
  bCopy: string;
  takeaway: string;
}

export interface EditorialFaq {
  question: string;
  answer: string;
}

export function buildEditorialComparison(a: Destination, b: Destination): {
  subtitle: string;
  editorsNote: string;
  pickAWhen: string[];
  pickBWhen: string[];
  chapters: EditorialCompareChapter[];
  faqs: EditorialFaq[];
} {
  const isRomeLondon =
    (a.slug === "rome" && b.slug === "london") || (a.slug === "london" && b.slug === "rome");
  const aMid = midDailyTotal(a);
  const bMid = midDailyTotal(b);
  const aSym = currencySym(a);
  const bSym = currencySym(b);
  const aBest = bestMonths(a);
  const bBest = bestMonths(b);

  if (isRomeLondon) {
    const romeFirst = a.slug === "rome";
    const pickRome = [
      "You picture sunlit piazzas, lingering outdoor dinners, and gelato walks after dark.",
      "You want 3,000 years of open-air ruins, Renaissance art, and Italian food at reasonable prices.",
      "You have 3 to 4 days (or want to hop on a 90-minute train to Florence afterward).",
    ];
    const pickLondon = [
      "You want world-class free museums, West End theatre, and zero language barrier.",
      "You're traveling with young kids or strollers and appreciate wide sidewalks, parks, and step-free buses.",
      "You're flying from the US East Coast on a shorter 7-hour hop — or pairing with Paris or Edinburgh by train.",
    ];

    const chaptersRaw = [
      {
        id: "vibe",
        kicker: "01 · Atmosphere & Pace",
        heading: "Golden-hour piazzas vs. electric city energy",
        intro:
          "Both cities pack centuries of history into walkable centers, yet they feel completely different once you step outside your hotel.",
        rome: "Rome feels like a living open-air museum where life spills onto cobblestones. Days move from espresso at the bar to ruins, afternoon shade, and dinners that stretch past 10 pm.",
        london: "London feels crisp, cosmopolitan, and endlessly varied — royal parks and historic pubs one block, cutting-edge galleries, markets, and West End curtains going up the next.",
        takeaway:
          "Choose Rome for romance, slower outdoor evenings, and Mediterranean warmth; choose London for cultural variety, theatre, and big-city buzz.",
      },
      {
        id: "weather",
        kicker: "02 · Seasons & Weather",
        heading: "Mediterranean sun vs. mild, changeable skies",
        intro:
          "Season matters more here than people expect — especially if you're booking in July, August, or winter.",
        rome: `Best in ${romeFirst ? aBest : bBest} (warm 66–73°F days). July and August regularly top 88°F and feel intense in unshaded ancient ruins — plan sights early and linger indoors mid-afternoon.`,
        london: `Shines in ${romeFirst ? bBest : aBest} when gardens bloom and daylight lasts past 9 pm. Summer highs hover around a pleasant 73°F, though a light rain jacket belongs in your bag year-round.`,
        takeaway:
          "For July or August travel, London's cooler air wins comfortably. For spring, autumn, or crisp sunny winter days, Rome takes the edge.",
      },
      {
        id: "food",
        kicker: "03 · Food & Evenings",
        heading: "Neighborhood trattorias vs. global food halls & pubs",
        intro:
          "You will eat extraordinarily well in both cities, in totally different styles.",
        rome: "Four classic pastas (cacio e pepe, carbonara, amatriciana, gricia), crisp pizza al taglio, fried supplì, and €6 house wine in lantern-lit alleys. Dinner rarely starts before 8 pm.",
        london: "Proper Sunday pub roasts, Borough Market grazing, world-class Indian and regional cooking, afternoon tea, and pre-theatre dinners before a West End show.",
        takeaway:
          "Rome wins on everyday neighborhood value and pasta perfection; London wins on global culinary range and pub-plus-theatre nights.",
      },
      {
        id: "budget",
        kicker: "04 · What It Actually Costs",
        heading: "Mid-range hotels vs. free national museums",
        intro:
          "London hotels cost more upfront, while London's national museums are famously free — so total budgets land closer than first glance suggests.",
        rome: `Plan around ${romeFirst ? `${aSym}${aMid}` : `${bSym}${bMid}`} per person per day mid-range (sharing a room). Hotels and sit-down trattorias stretch further, though major sights like the Colosseum, Vatican, and Borghese need paid timed tickets.`,
        london: `Plan around ${romeFirst ? `${bSym}${bMid}` : `${aSym}${aMid}`} per person per day mid-range. Hotels are the biggest splurge (especially May–August), offset by free entry to the British Museum, National Gallery, Tate Modern, and Natural History Museum.`,
        takeaway:
          "Rome is gentler on hotel and dinner budgets; London rewards museum lovers who want zero ticket fees.",
      },
      {
        id: "logistics",
        kicker: "05 · Getting There & Around",
        heading: "Cobblestones & timed tickets vs. tap-to-ride Tube",
        intro:
          "Both cities are best explored without a car, and both work cleanly from major US airports — with a few advance details we can handle for you.",
        rome: "About 9 hours nonstop from JFK into Fiumicino (32-minute Leonardo Express train to Termini). Walk almost everywhere in the center; reserve Colosseum, Vatican, and Borghese timed entries 2 to 4 weeks ahead.",
        london: "About 7 hours nonstop from JFK into Heathrow (35-minute Elizabeth line straight to central London). Tap any contactless card on the Tube and buses; apply for the UK ETA online before departure.",
        takeaway:
          "London offers shorter East Coast flights and step-free buses; Rome's compact center lets you cover half the city purely on foot.",
      },
    ];

    const chapters: EditorialCompareChapter[] = chaptersRaw.map((c) => ({
      id: c.id,
      kicker: c.kicker,
      heading: c.heading,
      intro: c.intro,
      aHeading: romeFirst ? "In Rome" : "In London",
      aCopy: romeFirst ? c.rome : c.london,
      bHeading: romeFirst ? "In London" : "In Rome",
      bCopy: romeFirst ? c.london : c.rome,
      takeaway: c.takeaway,
    }));

    return {
      subtitle:
        "Two unforgettable European capitals with totally different rhythms — compared honestly across weather, food, costs, and family travel.",
      editorsNote:
        "If you're stuck choosing between Rome and London, you're deciding between two very different kinds of great trips — not a right answer and a wrong one. Here's how we help friends decide, honestly and without fluff.",
      pickAWhen: romeFirst ? pickRome : pickLondon,
      pickBWhen: romeFirst ? pickLondon : pickRome,
      chapters,
      faqs: [
        {
          question: "Which is better for a first trip to Europe from the US?",
          answer:
            "Both are wonderful first stops. London removes the language barrier and shaves two hours off East Coast flights, while Rome delivers that unmistakable 'I'm really in Europe' feeling from your very first piazza walk.",
        },
        {
          question: "Which works better with young kids or a stroller?",
          answer:
            "London has a clear practical advantage: step-free buses, spacious royal parks, mild summer afternoons, and free hands-on museums like the Natural History Museum. Rome is magical with teens, but cobblestones and July heat make strollers tiring.",
        },
        {
          question: "How many days do I need — and can I combine both?",
          answer:
            "Give Rome 3 to 4 days and London 4 to 5 days. If you have 9 to 10 days, pairing them works beautifully — fly into London first, then take a 2.5-hour nonstop flight south to Rome (and ask us to line up the flights and timed tickets).",
        },
        {
          question: "What do I need to book ahead in each city?",
          answer:
            "In Rome, book timed entry for the Colosseum, Vatican Museums, and Borghese Gallery 2 to 4 weeks out. In London, apply for your UK ETA before flying and grab West End theatre or dinner tables ahead — most major museums are walk-in free.",
        },
      ],
    };
  }

  return {
    subtitle: `Weather, pace, food, and practical details for ${a.name} and ${b.name} — written like a friend who's been to both.`,
    editorsNote: `${a.name} and ${b.name} both make memorable trips — the right call comes down to season, pace, and how you want your evenings to feel.`,
    pickAWhen: editorialWhyGo(a),
    pickBWhen: editorialWhyGo(b),
    chapters: [
      {
        id: "overview",
        kicker: "01 · Mood & Highlights",
        heading: `${a.name} vs. ${b.name} at a glance`,
        intro: "Two distinct personalities — here is what stands out first in each place.",
        aHeading: `In ${a.name}`,
        aCopy: editorialSummary(a),
        bHeading: `In ${b.name}`,
        bCopy: editorialSummary(b),
        takeaway: `Plan ${a.daysNeeded ?? "3 to 4"} days for ${a.name} or ${b.daysNeeded ?? "3 to 4"} days for ${b.name}.`,
      },
      {
        id: "timing",
        kicker: "02 · Best Time & Budget",
        heading: "When to go and what to expect",
        intro: "Matching your travel dates to the right city saves both heat and peak hotel rates.",
        aHeading: a.name,
        aCopy: `Best months: ${aBest}.${aMid ? ` Mid-range daily budget runs around ${aSym}${aMid} per person.` : ""}`,
        bHeading: b.name,
        bCopy: `Best months: ${bBest}.${bMid ? ` Mid-range daily budget runs around ${bSym}${bMid} per person.` : ""}`,
        takeaway: `Tell our planner your dates and we'll map out flights, neighborhoods, and timed tickets.`,
      },
    ],
    faqs: [
      {
        question: `How many days do I need in ${a.name} vs. ${b.name}?`,
        answer: `${a.name} shines over ${a.daysNeeded ?? "3 to 4"} days; ${b.name} works best with ${b.daysNeeded ?? "3 to 4"} days.`,
      },
      {
        question: "Can Somewhere Easy handle the bookings once I choose?",
        answer:
          "Yes — chat with us on any guide page to narrow down dates and neighborhoods, or connect with Riva, our sister travel agency, to handle hotels and timed entries.",
      },
    ],
  };
}

/** Grounded friendly fallback reply if AI Gateway is unavailable locally. */
export function buildFriendlyFallbackReply(slug: string, userMessage: string): string {
  const pair = resolvePlacePair(slug);
  if (pair) {
    const [a, b] = pair;
    return [
      `Great question on ${a.name} vs. ${b.name}.`,
      "",
      `• ${a.name}: Best in ${bestMonths(a)} (${a.daysNeeded ?? "3 to 4"} days, ~${currencySym(a)}${midDailyTotal(a) ?? "—"}/day mid-range). ${editorialSummary(a)}`,
      `• ${b.name}: Best in ${bestMonths(b)} (${b.daysNeeded ?? "3 to 4"} days, ~${currencySym(b)}${midDailyTotal(b) ?? "—"}/day mid-range). ${editorialSummary(b)}`,
      "",
      "Tell me your rough travel month and who's coming, and I'll sketch a clean day-by-day route plus what to reserve first.",
      "(Sample preview reply — live streaming chat connects automatically when AI Gateway is active.)",
    ].join("\n");
  }

  const d = destinations.find((x) => x.slug === slug);
  if (!d) {
    return "Tell me where you're thinking of going, rough dates, and who's coming — I'll help narrow down neighborhoods, pacing, and what to book ahead.";
  }

  const lower = userMessage.toLowerCase();
  const lines: string[] = [`Here's a quick friend-who's-been take on ${d.name}:`];

  if (lower.includes("stay") || lower.includes("neighborhood") || lower.includes("hotel")) {
    lines.push("");
    for (const n of (d.neighborhoods ?? []).slice(0, 4)) {
      lines.push(`• ${n.name}: ${n.vibe}. Good for ${n.bestFor.map((t) => TRAVELER_TYPE_LABELS[t].toLowerCase()).join(", ")}. Watch for: ${n.cons}.`);
    }
  } else if (lower.includes("when") || lower.includes("month") || lower.includes("weather") || lower.includes("october") || lower.includes("april")) {
    lines.push("");
    lines.push(`Best months for ${d.name} are ${bestMonths(d)}.`);
    if (d.months) {
      lines.push(`• April: ~${cToF(d.months[3].highC)}°F highs — ${d.months[3].note ?? "fresh spring air, lively streets"}.`);
      lines.push(`• October: ~${cToF(d.months[9].highC)}°F highs — ${d.months[9].note ?? "warm days, calmer evenings"}.`);
    }
  } else {
    const book = bookAheadPlaces(d);
    if (book.length) {
      lines.push("");
      lines.push(`Book these ahead first: ${book.map((p) => `${p.name} (${p.bookAhead})`).join("; ")}.`);
    }
    if (d.itineraries?.[0]) {
      lines.push("");
      lines.push(
        `Unhurried ${d.itineraries[0].days}-day rhythm: ` +
          d.itineraries[0].plan.map((day, idx) => `Day ${idx + 1}: ${day.title}`).join(" · ") +
          "."
      );
    }
  }

  lines.push("");
  lines.push("Share your dates and travel style and we'll map out the full plan (and Riva can handle hotel and ticket bookings whenever you're ready).");
  return lines.join("\n");
}

/** Shared generateStaticParams for /concepts/{1,2,3}/guides/[...slug]. */
export function buildConceptGuideStaticParams(): { slug: string[] }[] {
  const out: { slug: string[] }[] = [];
  for (const d of destinations) {
    const base = ancestry(d).map((x) => x.slug);
    out.push({ slug: base });
    if (isFullGuide(d)) {
      for (const tab of TABS) {
        if (tab.key) out.push({ slug: [...base, tab.key] });
      }
    }
  }
  return out;
}

/** Shared generateStaticParams for /concepts/{1,2,3}/compare/[pair]. */
export function buildConceptCompareStaticParams(): { pair: string }[] {
  const pairs: { pair: string }[] = [{ pair: "rome-vs-london" }];
  const seen = new Set<string>(["rome-vs-london"]);
  const comp = destinations.filter((d) => d.level === "city" || d.level === "region");
  for (let i = 0; i < comp.length; i++) {
    for (let j = i + 1; j < comp.length; j++) {
      const p = `${comp[i].slug}-vs-${comp[j].slug}`;
      if (!seen.has(p)) {
        seen.add(p);
        pairs.push({ pair: p });
      }
    }
  }
  return pairs;
}

export function resolveComparePair(pair: string): [Destination, Destination] | null {
  const parsed = resolvePlacePair(pair);
  if (parsed) return parsed;
  const parts = pair.split("-vs-");
  if (parts.length !== 2) return null;
  const a = destinations.find((d) => d.slug === parts[0]);
  const b = destinations.find((d) => d.slug === parts[1]);
  if (!a || !b) return null;
  return [a, b];
}

export { MONTH_LONG, MONTH_NAMES };
