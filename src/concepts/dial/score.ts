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

/** How much of the planning we take on. This is the traveler's control, not a rating of a place. */
export const HANDLES = [
  { id: "steer", label: "Clear answers, I'll decide", detail: "We keep the choices few and plain" },
  { id: "share", label: "Handle the bookings", detail: "You choose the shape; we reserve" },
  { id: "taken", label: "Take it off my hands", detail: "We line up the plan and the bookings" },
] as const;

export type PartyId = (typeof PARTIES)[number]["id"];
export type HandleId = (typeof HANDLES)[number]["id"];
export type DialProfile = { party: PartyId; handle: HandleId };

export function partyMeta(id: PartyId) {
  return PARTIES.find((p) => p.id === id) ?? PARTIES[0];
}

export function handleMeta(id: HandleId) {
  return HANDLES.find((h) => h.id === id) ?? HANDLES[1];
}

/** Needle position for the traveler's setting. The same on every page. */
export function handleValue(profile: DialProfile | null) {
  if (!profile) return 3;
  if (profile.handle === "steer") return 1.7;
  if (profile.handle === "taken") return 4.5;
  return 3;
}

export function orderedForYou<T extends Destination>(list: T[], profile: DialProfile | null) {
  const rank = (d: Destination) => {
    let n = d.months && d.budget ? 2 : 0;
    if (!profile) return n;
    if (d.goodFor.includes(profile.party)) n += 1;
    if (d.notFor.includes(profile.party)) n -= 1;
    return n;
  };
  return [...list].sort((a, b) => rank(b) - rank(a) || a.name.localeCompare(b.name));
}

export function handledNote(d: Destination, profile: DialProfile | null) {
  const parts = easeParts(d);
  const planning = parts.find((part) => part.key === "planning")?.note;
  const arrival = parts.find((part) => part.key === "arrival")?.note;
  if (profile && d.notFor.includes(profile.party) && d.notForNote) return d.notForNote;
  const practical = [planning, arrival].filter((line): line is string => Boolean(line));
  if (!practical.length) {
    if (profile && d.goodFor.includes(profile.party)) {
      return `Worth a look for ${partyMeta(profile.party).article}. The bookings are not written up yet.`;
    }
    return "The bookings are not written up yet.";
  }
  const lined = practical.map((line) => line.replace(/[.\s]+$/, "")).join(". ");
  if (!profile) return `We can line this up: ${lined}`;
  return `${handleMeta(profile.handle).label}. ${lined}`;
}

export function homeLede(profile: DialProfile) {
  const party = partyMeta(profile.party);
  const handle = handleMeta(profile.handle);
  return `For ${party.article}: ${handle.detail.charAt(0).toLowerCase()}${handle.detail.slice(1)}.`;
}

export function profileContext(profile: DialProfile | null, placeName: string) {
  if (!profile) return `No planning setting yet. The place is ${placeName}. Take the planning and booking off the traveler. Do not score the destination.`;
  const party = partyMeta(profile.party);
  const handle = handleMeta(profile.handle);
  return `Traveler: ${party.label} (${party.article}). How much we take on: ${handle.label}. ${handle.detail}. Place: ${placeName}. Somewhere Easy means we handle the planning and booking. Do not rate the destination.`;
}
