import type { TabKey } from "@/lib/types";

// The guide's ten pages, in the order a trip meets them rather than the order
// a website usually lists them. URLs are unchanged; only the sequence is ours.

export type Phase = "Start" | "Before you book" | "Getting there" | "On the ground" | "Afterwards";

export interface StopDef {
  tab: TabKey;
  name: string;
  phase: Phase;
  /** Page heading: "When to go to Rome". */
  title: (place: string) => string;
}

export const STOPS: StopDef[] = [
  { tab: "", name: "Overview", phase: "Start", title: (n) => `${n} travel guide` },
  { tab: "when-to-go", name: "When to go", phase: "Before you book", title: (n) => `When to go to ${n}` },
  { tab: "costs", name: "Costs", phase: "Before you book", title: (n) => `What ${n} costs` },
  { tab: "safety", name: "Safety", phase: "Before you book", title: (n) => `Safety in ${n}` },
  { tab: "getting-around", name: "Getting around", phase: "Getting there", title: (n) => `Getting to and around ${n}` },
  { tab: "where-to-stay", name: "Stay", phase: "On the ground", title: (n) => `Where to stay in ${n}` },
  { tab: "things-to-do", name: "Things to do", phase: "On the ground", title: (n) => `Things to do in ${n}` },
  { tab: "food", name: "Food", phase: "On the ground", title: (n) => `What to eat in ${n}` },
  { tab: "events", name: "Events", phase: "On the ground", title: (n) => `Events in ${n}` },
  { tab: "reviews", name: "Reviews", phase: "Afterwards", title: (n) => `${n} reviews` },
];

export const stopIndex = (tab: TabKey) => STOPS.findIndex((s) => s.tab === tab);
