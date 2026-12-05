import type { TabKey } from "@/lib/types";

// The Brief reads the ten guide tabs as five decisions plus five references.
// URLs do not change: each decision is the existing tab page.

export type DecisionKey = "go" | "month" | "days" | "base" | "tier";

export const DECISIONS: { n: string; key: DecisionKey; tab: TabKey; short: string; asks: string; heading: string }[] = [
  { n: "01", key: "go", tab: "", short: "Go", asks: "Should you go?", heading: "should you go?" },
  { n: "02", key: "month", tab: "when-to-go", short: "When", asks: "When?", heading: "when to go" },
  { n: "03", key: "days", tab: "things-to-do", short: "Days", asks: "How long?", heading: "how long, and what to do" },
  { n: "04", key: "base", tab: "where-to-stay", short: "Stay", asks: "Where to stay?", heading: "where to stay" },
  { n: "05", key: "tier", tab: "costs", short: "Cost", asks: "What will it cost?", heading: "what it costs" },
];

export const REFERENCES: { tab: TabKey; label: string; heading: string }[] = [
  { tab: "getting-around", label: "Getting around", heading: "getting there and around" },
  { tab: "food", label: "Food", heading: "what to eat" },
  { tab: "events", label: "Events", heading: "events through the year" },
  { tab: "safety", label: "Safety", heading: "safety and practical basics" },
  { tab: "reviews", label: "Reviews", heading: "reviews" },
];

export const decisionFor = (tab: TabKey) => DECISIONS.find((x) => x.tab === tab);
