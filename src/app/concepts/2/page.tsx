import type { Metadata } from "next";
import { destinations, isFullGuide } from "@/lib/content";
import { C2HomeClient } from "@/components/concepts/c2/C2HomeClient";

export const metadata: Metadata = {
  title: "The Trip Brief (Concept 2) — Somewhere Easy",
  description: "Adaptive trip-planning workspace that narrows every guide to your trip profile and passes your brief straight into the planner.",
};

export default function Concept2Home() {
  const fullGuides = destinations.filter(isFullGuide);
  const countries = destinations.filter((d) => d.level === "country");
  return <C2HomeClient fullGuides={fullGuides} countries={countries} />;
}
