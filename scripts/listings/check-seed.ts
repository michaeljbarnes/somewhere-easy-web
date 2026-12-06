// Checks an editorial seed file against the listings model and the house rules.
//   npx tsx scripts/listings/check-seed.ts src/content/listings/rome/food.ts [minimum]
// Exits non-zero when anything is wrong.

import path from "node:path";
import { pathToFileURL } from "node:url";
import { AREAS } from "../../src/content/geo/areas";
import { places } from "../../src/content/places";
import { CATEGORIES } from "../../src/lib/listings/taxonomy";
import { LISTING_CATEGORIES, type ListingCategory, type ListingSeed } from "../../src/lib/listings/types";

const RULES: [RegExp, string][] = [
  [/\b(eas(y|ier|iest|ily|e)|effortless(ly)?|hassle(-free)?|hard work|stress-free|painless)\b/i, "describes a place by ease (the brand rule: never)"],
  [/\b(hidden gem|bucket list|breathtaking|stunning|nestled|unforgettable|magical|must-see|world-class|iconic|vibrant|bustling|mouth-?watering|to die for)\b/i, "hype or cliche"],
  [/[€£$]\s?\d|\b\d+(\.\d+)?\s?(EUR|GBP|USD|euros?|pounds?|dollars?|quid|p)\b/, "a price in money (use priceLevel only)"],
  [/\b\d{1,2}(:\d{2})?\s?(a\.?m\.?|p\.?m\.?)\b|\b\d{1,2}:\d{2}\b/i, "a clock time (hours come from open data)"],
  [/\bclosed (on )?(mon|tues|wednes|thurs|fri|satur|sun)/i, "a closing day (hours come from open data)"],
  [/\bopen (daily|every day|seven days)\b/i, "an opening claim (hours come from open data)"],
  [/—|–/, "an em or en dash (use plain punctuation)"],
  [/\bmichelin\b/i, "a Michelin claim (changes yearly)"],
  [/\b(rated|stars? on|reviews? say|tripadvisor|google)\b/i, "a rating or review claim"],
];

const words = (s: string) => s.trim().split(/\s+/).length;

async function main() {
  const [file, min] = process.argv.slice(2);
  if (!file) throw new Error("usage: check-seed.ts <seed file> [minimum count]");
  const abs = path.resolve(file);
  const category = path.basename(abs, ".ts") as ListingCategory;
  const city = path.basename(path.dirname(abs));
  if (!LISTING_CATEGORIES.includes(category)) throw new Error(`file name must be one of ${LISTING_CATEGORIES.join(", ")}`);
  const areas = new Set((AREAS[city] ?? []).map((a) => a.slug));
  if (!areas.size) throw new Error(`no areas for city "${city}"`);
  const info = CATEGORIES[category];
  const types = new Set(info.types.map((t) => t.key));
  const seeds: ListingSeed[] = (await import(pathToFileURL(abs).href)).default;
  const problems: string[] = [];
  const seen = new Set<string>();
  const names = new Set<string>();
  const cityPlaces = new Set(places.filter((p) => p.destination === city).map((p) => p.id));

  for (const s of seeds) {
    const at = (m: string) => problems.push(`${s.slug || s.name}: ${m}`);
    if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(s.slug)) at("slug must be kebab-case");
    if (s.slug === "all") at('"all" is reserved');
    if (seen.has(s.slug)) at("duplicate slug");
    seen.add(s.slug);
    if (names.has(s.name)) at("duplicate name");
    names.add(s.name);
    if (!types.has(s.type)) at(`type "${s.type}" is not one of ${[...types].join(", ")}`);
    if (!areas.has(s.area)) at(`area "${s.area}" is not one of ${[...areas].join(", ")}`);
    if (s.tags.length < 1 || s.tags.length > 6 || s.tags.some((t) => t !== t.toLowerCase())) at("1 to 6 lower-case tags");
    if (s.short.length > 150 || !/[.?!]$/.test(s.short) || s.short.includes("\n")) at(`short: one sentence, at most 150 characters (now ${s.short.length})`);
    const n = words(s.long);
    if (n < 35 || n > 110) at(`long: 35 to 110 words (now ${n})`);
    if (s.goodToKnow.length < 2 || s.goodToKnow.length > 4 || s.goodToKnow.some((g) => g.length > 170)) at("goodToKnow: 2 to 4 notes, each at most 170 characters");
    for (const g of s.goodFor) if (!info.goodFor.includes(g)) at(`goodFor "${g}" is not offered for ${category}: ${info.goodFor.join(", ")}`);
    if (![0, 1, 2, 3, 4].includes(s.priceLevel)) at("priceLevel 0 to 4");
    if (!info.filters.includes("free") && s.priceLevel === 0) at("priceLevel 0 (free) makes no sense here");
    if (s.pick && s.pick !== "must" && s.pick !== "worth") at("pick is must or worth");
    if (category === "events") {
      if (!s.when || !s.when.months.length || s.when.months.some((m) => m < 1 || m > 12) || !s.when.rule) at("events need when.months and when.rule");
      if (!s.venue) at("events need a venue (where it happens, in words)");
      if (!s.find?.anchor && !s.find?.wikipedia) at("events need find.anchor (a real named place for the pin)");
    } else if (s.when) at("only events have `when`");
    if (category === "things-to-do" && ["walk", "tour", "show"].includes(s.type) && !s.find?.anchor && !s.find?.wikipedia) at("walks, tours and shows need find.anchor or find.wikipedia");
    if (s.placeId && !cityPlaces.has(s.placeId)) at(`placeId "${s.placeId}" is not a Place in this city`);
    for (const text of [s.short, s.long, ...s.goodToKnow, s.bookAhead ?? "", s.timeNeeded ?? "", s.when?.rule ?? ""]) {
      for (const [re, why] of RULES) {
        const hit = text.match(re);
        if (hit) at(`"${hit[0]}": ${why}`);
      }
    }
  }
  const need = Number(min ?? 0);
  if (seeds.length < need) problems.push(`only ${seeds.length} entries; at least ${need} are needed`);
  const count = (key: (s: ListingSeed) => string) => Object.entries(seeds.reduce<Record<string, number>>((m, s) => ((m[key(s)] = (m[key(s)] ?? 0) + 1), m), {})).map(([k, v]) => `${k} ${v}`).join(", ");
  console.log(`${city}/${category}: ${seeds.length} entries`);
  console.log(`  types: ${count((s) => s.type)}`);
  console.log(`  areas: ${count((s) => s.area)}`);
  console.log(`  picks: ${count((s) => s.pick ?? "none")}`);
  if (problems.length) {
    console.log(`\n${problems.length} problems:`);
    for (const p of problems) console.log("  - " + p);
    process.exit(1);
  }
  console.log("  ok");
}

main().catch((e) => {
  console.error(e.message ?? e);
  process.exit(1);
});
