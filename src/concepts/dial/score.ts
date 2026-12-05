import type { Destination, TravelerType } from "@/lib/types";
import { easeParts } from "@/concepts/shared/facts";

export const PARTIES = [
  { id: "solo", label: "Just me", article: "you traveling solo" },
  { id: "couple", label: "Two of us", article: "the two of you" },
  { id: "young-kids", label: "Family with kids", article: "a family with young kids" },
  { id: "friends", label: "Friends", article: "a group of friends" },
  { id: "first-trip-abroad", label: "First trip abroad", article: "a first trip abroad" },
  { id: "limited-mobility", label: "Step-free matters", article: "a trip where step-free access matters" },
] as const satisfies readonly { id: TravelerType; label: string; article: string }[];

export const HASSLES = [
  { id: "smooth", label: "Keep it smooth", detail: "Plan around the hard parts" },
  { id: "some", label: "Some effort is fine", detail: "A little friction is acceptable" },
  { id: "any", label: "I'll manage", detail: "Difficulty should not decide it" },
] as const;

export type PartyId = (typeof PARTIES)[number]["id"];
export type HassleId = (typeof HASSLES)[number]["id"];
export type DialProfile = { party: PartyId; hassle: HassleId };

export function partyMeta(id: PartyId) {
  return PARTIES.find((p) => p.id === id) ?? PARTIES[0];
}

export function hassleMeta(id: HassleId) {
  return HASSLES.find((h) => h.id === id) ?? HASSLES[1];
}

function fitScore(d: Destination, party: PartyId) {
  return d.travelerFit?.[party] ?? (d.goodFor.includes(party) ? 4 : d.notFor.includes(party) ? 2 : 3);
}

/** Ease for this traveler. Overall ease stays visible beside it; this only moves the needle. */
export function easeForYou(d: Destination, profile: DialProfile | null): number | null {
  if (!d.ease) return null;
  if (!profile) return d.ease.overall;
  const fit = fitScore(d, profile.party);
  let value =
    profile.hassle === "smooth"
      ? d.ease.overall * 0.75 + fit * 0.25
      : profile.hassle === "any"
        ? d.ease.overall * 0.35 + fit * 0.65
        : d.ease.overall * 0.55 + fit * 0.45;
  if (d.notFor.includes(profile.party)) value -= 0.4;
  return Math.round(Math.min(5, Math.max(1, value)) * 10) / 10;
}

export function sortScore(d: Destination, profile: DialProfile | null) {
  const eased = easeForYou(d, profile);
  if (eased !== null) return eased;
  if (!profile) return 0;
  if (d.notFor.includes(profile.party)) return 0.3;
  if (d.goodFor.includes(profile.party)) return 0.7;
  return 0.5;
}

export function orderedByEase<T extends Destination>(list: T[], profile: DialProfile | null) {
  return [...list].sort((a, b) => sortScore(b, profile) - sortScore(a, profile) || a.name.localeCompare(b.name));
}

export function forYouNote(d: Destination, profile: DialProfile | null) {
  const parts = easeParts(d);
  if (!profile) {
    if (!d.ease || parts.length === 0) return "The full ease reading comes with the finished guide.";
    const low = [...parts].sort((a, b) => a.score - b.score)[0];
    return `Overall ease is ${d.ease.overall} of 5. The hardest part is ${low.label.toLowerCase()}: ${low.note}`;
  }
  const who = partyMeta(profile.party).article;
  if (d.notFor.includes(profile.party) && d.notForNote) return d.notForNote;
  if (!d.ease || parts.length === 0) {
    if (d.goodFor.includes(profile.party)) {
      return `Listed as a good fit for ${who}. The full ease reading is not in yet.`;
    }
    return "The full ease reading is not in yet.";
  }
  const low = [...parts].sort((a, b) => a.score - b.score)[0];
  const high = [...parts].sort((a, b) => b.score - a.score)[0];
  if (profile.hassle === "smooth") {
    return `For ${who}, wanting it smooth: watch ${low.label.toLowerCase()}. ${low.note}`;
  }
  if (profile.hassle === "any") {
    return `For ${who}: ${high.label.toLowerCase()} is the easy part. ${high.note}`;
  }
  return `For ${who}: ${low.note}`;
}

export function homeLede(profile: DialProfile) {
  return `Sorted for ${partyMeta(profile.party).article}, with this rule: ${hassleMeta(profile.hassle).label.toLowerCase()}.`;
}

export function profileContext(profile: DialProfile | null, placeName: string) {
  if (!profile) return `No ease setting yet. The place is ${placeName}.`;
  const party = partyMeta(profile.party);
  const hassle = hassleMeta(profile.hassle);
  return `Traveler: ${party.label} (${party.article}). Hassle tolerance: ${hassle.label}, ${hassle.detail}. Place: ${placeName}.`;
}
