// A comparison written as a short article: an opening note, a part per
// question, a plain "choose this one for" ending and a few quick answers. It
// is put together from the two guide records and holds no scores. Each side
// gets the same questions, and "our take" is one sentence worked out from the
// same numbers the guides show. A part is left out when either guide has
// nothing to say on it yet, so short guides get a short comparison.

import type { BudgetTier, Destination, TravelerType } from "./types";
import { MONTH_LONG } from "./content";
import { convert } from "./currency";
import { bestMonthIdx, bestMonthNames, cap, cToF, flights, hoursText, inWords, joinList, lowerFirst, midDay, noEndDot, price, priceText, tierOf, tierTotal } from "./editorial";
import { isFullGuide, placesFor } from "./shown";

export interface Side {
  d: Destination;
  /** A paragraph or two for this place under the part's question. */
  body: string[];
}

export interface ComparePart {
  id: string;
  title: string;
  question: string;
  sides: [Side, Side];
  /** One sentence that puts the two next to each other. Left out when the data has nothing fair to say. */
  take?: string;
}

export interface CompareStory {
  title: string;
  dek: string;
  /** Why the comparison reads the way it does. */
  note: string;
  /** Guides that are still short, so the reader knows why the comparison is. */
  brief: Destination[];
  parts: ComparePart[];
  choose: { d: Destination; reasons: string[]; caution?: string }[];
  faqs: { q: string; a: string; links?: { label: string; href: string }[] }[];
}

const WITH: Record<TravelerType, string> = {
  solo: "On your own",
  couple: "As a couple",
  "young-kids": "With young kids",
  teens: "With teens",
  friends: "With a group of friends",
  "limited-mobility": "With limited mobility",
  "first-trip-abroad": "For a first trip abroad",
  luxury: "For a splurge",
  budget: "On a tight budget",
};

const first = (s: string) => {
  const i = s.indexOf(". ");
  return i > 0 ? s.slice(0, i + 1) : s;
};

const usdMid = (d: Destination) => {
  const mid = tierOf(d, "Mid");
  return mid ? convert(tierTotal(mid), d.currency ?? "USD", "USD") : 0;
};

const mustSees = (d: Destination) => placesFor(d.slug).filter((p) => p.tier === "must-see");
const roomLeads = (b?: BudgetTier) => Boolean(b && b.stay >= Math.max(b.food, b.transport, b.activities));

export function compareStory(a: Destination, b: Destination): CompareStory {
  const pair: [Destination, Destination] = [a, b];
  const both = (has: (d: Destination) => unknown) => pair.every((d) => Boolean(has(d)));
  const sides = (fn: (d: Destination) => string[]): [Side, Side] => [
    { d: a, body: fn(a) },
    { d: b, body: fn(b) },
  ];
  const bothFirst = pair.every((d) => d.goodFor.includes("first-trip-abroad"));
  const brief = pair.filter((d) => !isFullGuide(d));
  const parts: ComparePart[] = [];

  /* When to go */
  if (both((d) => d.months?.length)) {
    const bestA = bestMonthIdx(a.months!);
    const bestB = bestMonthIdx(b.months!);
    const shared = bestA.filter((i) => bestB.includes(i));
    parts.push({
      id: "when",
      title: "When to go",
      question: "Which is better when you can travel?",
      sides: sides((d) => {
        const m = d.months!;
        const his = bestMonthIdx(m).map((i) => cToF(m[i].highC));
        const notes = m.flatMap((x, i) => (x.note && x.rating <= 2 ? [`${MONTH_LONG[i]} (${lowerFirst(x.note)})`] : []));
        return [
          `${d.name} is at its best in ${bestMonthNames(d)}, with highs of ${Math.min(...his)} to ${Math.max(...his)}°F.`,
          ...(notes.length ? [`Think twice about ${joinList(notes.slice(0, 2), "and")}.`] : []),
        ];
      }),
      take: shared.length
        ? `If you can travel in ${joinList(shared.map((i) => MONTH_LONG[i]), "or")}, both are at their best.`
        : `Their best months don't overlap, which helps if your dates are fixed: ${a.name} in ${bestMonthNames(a, "or")}, ${b.name} in ${bestMonthNames(b, "or")}.`,
    });
  }

  /* Getting there */
  const fa = flights(a).find((f) => f.code === "JFK");
  const fb = flights(b).find((f) => f.code === "JFK");
  if (both((d) => d.gettingThere)) {
    const moreRoutes = flights(a).length === flights(b).length ? null : flights(a).length > flights(b).length ? a : b;
    const closer = fa && fb && fa.hours !== fb.hours ? (fa.hours < fb.hours ? a : b) : null;
    parts.push({
      id: "there",
      title: "Getting there",
      question: "Which is the shorter trip from the US?",
      sides: sides((d) => {
        const list = flights(d);
        const ny = list.find((f) => f.code === "JFK") ?? list[0];
        const t = d.gettingThere!.transfers[0];
        return [
          ny ? `Nonstop from ${inWords(list.length)} US airports on our list; about ${hoursText(ny.hours)} from ${ny.city}.` : "",
          t ? `Once you land: ${t.option}, about ${t.minutes} minutes, ${t.cost}.` : "",
          first(d.gettingThere!.entryRules.summary),
        ].filter(Boolean);
      }),
      take:
        closer && fa && fb
          ? `${closer.name} is about ${hoursText(Math.abs(fa.hours - fb.hours))} closer to New York${
              moreRoutes === closer ? ", and it has nonstop flights from more of the US airports on our list" : ""
            }.`
          : undefined,
    });
  }

  /* What you'll do */
  if (both((d) => mustSees(d).length)) {
    const bookA = mustSees(a).filter((p) => p.bookAhead).length;
    const bookB = mustSees(b).filter((p) => p.bookAhead).length;
    parts.push({
      id: "do",
      title: "What you'll do",
      question: "What fills the days?",
      sides: sides((d) => {
        const must = mustSees(d);
        const free = must.filter((p) => p.priceLevel === 0);
        const book = must.filter((p) => p.bookAhead);
        return [
          `The ${inWords(must.length)} we wouldn't miss: ${joinList(must.map((p) => p.name), "and")}.`,
          `${cap(inWords(free.length))} of them ${free.length === 1 ? "is" : "are"} free, and ${inWords(book.length)} ${book.length === 1 ? "needs" : "need"} booking ahead.`,
        ];
      }),
      take:
        bookA === bookB
          ? undefined
          : `${cap(inWords(bookA))} of ${a.name}'s must-sees need booking ahead; in ${b.name} it's ${inWords(bookB)}. Book those and the rest of the trip stays flexible.`,
    });
  }

  /* Food */
  if (both((d) => d.food)) {
    parts.push({
      id: "food",
      title: "What you'll eat",
      question: "What's on the table?",
      sides: sides((d) => [`Order ${joinList(d.food!.dishes.slice(0, 3).map((x) => `${x.name} (${lowerFirst(noEndDot(x.note))})`), "and")}.`, d.food!.tips]),
    });
  }

  /* Getting around */
  if (both((d) => d.gettingAround)) {
    const noCar = pair.every((d) => /^do not/i.test(d.gettingAround!.car));
    parts.push({
      id: "around",
      title: "Getting around",
      question: "How do you move through each one?",
      sides: sides((d) => [d.gettingAround!.summary, d.gettingAround!.car]),
      take: noCar ? "Both are places for walking and public transit. Don't rent a car in either." : undefined,
    });
  }

  /* Costs */
  let costTake: string | undefined;
  if (both((d) => midDay(d))) {
    const ua = usdMid(a);
    const ub = usdMid(b);
    const dear = ua >= ub ? a : b;
    const cheap = dear === a ? b : a;
    const pct = Math.round((Math.max(ua, ub) / Math.min(ua, ub) - 1) * 100);
    costTake =
      pct >= 5
        ? `${dear.name} costs about ${pct}% more per day at a mid-range level: ${priceText(midDay(dear)!)} against ${priceText(midDay(cheap)!)}.`
        : "At a mid-range level the two cost about the same per day.";
    parts.push({
      id: "costs",
      title: "What it costs",
      question: "Which is kinder to your budget?",
      sides: sides((d) => {
        const items = (d.everydayPrices ?? []).slice(0, 2);
        return [
          `A mid-range day runs about ${priceText(midDay(d)!)} per person, before flights.${roomLeads(tierOf(d, "Mid")) ? " The room is the biggest part of that." : ""}`,
          items.length ? `For scale: ${joinList(items.map((x) => `${lowerFirst(x.item)}, ${price(d, x.price).local}`), "and")}.` : "",
        ].filter(Boolean);
      }),
      take: costTake,
    });
  }

  /* Who each suits: every guide has this. */
  const onlyA = a.goodFor.filter((t) => !b.goodFor.includes(t));
  const onlyB = b.goodFor.filter((t) => !a.goodFor.includes(t));
  parts.push({
    id: "who",
    title: "Who each suits",
    question: "Which one is more your kind of trip?",
    sides: sides((d) => [`A good fit ${joinList(d.goodFor.map((t) => lowerFirst(WITH[t])), "and")}.`, ...(d.notForNote ? [d.notForNote] : [])]),
    take: [...onlyA.map((t) => `${WITH[t]}? ${a.name}.`), ...onlyB.map((t) => `${WITH[t]}? ${b.name}.`)].join(" ") || undefined,
  });

  const july = (d: Destination) => cToF(d.months![6].highC);
  const jan = (d: Destination) => cToF(d.months![0].highC);

  return {
    title: `${a.name} or ${b.name}?`,
    dek: bothFirst
      ? "Both are good first trips abroad, and they make for very different weeks. Here's how we'd choose between them."
      : "Two very different trips. Here's how we'd choose between them.",
    note: brief.length
      ? `We're still writing the full ${joinList(brief.map((d) => d.name), "and")} ${brief.length === 1 ? "guide" : "guides"}, so this comparison is short for now. It grows as the guides do.`
      : "We've set the two side by side on the questions people ask us most, using the same facts as the guides. No scores, just what we'd tell a friend.",
    brief,
    parts,
    choose: pair.map((d) => ({ d, reasons: d.whyGo, caution: d.notForNote })),
    faqs: [
      ...(costTake ? [{ q: `Is ${a.name} or ${b.name} cheaper?`, a: `${costTake} These are sample figures per person per day, before flights.` }] : []),
      ...(both((d) => d.months?.length)
        ? [
            {
              q: `Which is warmer, ${a.name} or ${b.name}?`,
              a: `In July, daytime highs average ${july(a)}°F in ${a.name} and ${july(b)}°F in ${b.name}. In January it's ${jan(a)}°F and ${jan(b)}°F.`,
            },
          ]
        : []),
      ...(both((d) => d.daysNeeded)
        ? [
            {
              q: `How many days do you need in ${a.name} and ${b.name}?`,
              a: `Plan on ${a.daysNeeded} days in ${a.name} and ${b.daysNeeded} in ${b.name} for a first visit.`,
            },
          ]
        : []),
      ...(fa && fb
        ? [{ q: "Which has the shorter flight from the US?", a: `From New York, ${a.name} is about ${hoursText(fa.hours)} nonstop and ${b.name} about ${hoursText(fb.hours)}.` }]
        : []),
      ...(a.gettingThere && b.gettingThere
        ? [
            {
              q: `Do US travelers need a visa for ${a.name} or ${b.name}?`,
              a: `${a.name}: ${first(a.gettingThere.entryRules.summary)} ${b.name}: ${first(b.gettingThere.entryRules.summary)} Rules change, so check the official pages before you book.`,
              links: [
                { label: `Official entry rules for ${a.name}`, href: a.gettingThere.entryRules.url },
                { label: `Official entry rules for ${b.name}`, href: b.gettingThere.entryRules.url },
              ],
            },
          ]
        : []),
    ],
  };
}
