import type { Metadata } from "next";
import { destinations, isFullGuide } from "@/lib/content";
import { C2HomeClient } from "@/components/concepts/c2/C2HomeClient";

export const metadata: Metadata = {
  title: "The Calibrator (Concept 2) — Somewhere Easy",
  description: "Fit-first travel decision engine that adapts every page to who is going, when, and from where.",
};

export default function Concept2Home() {
  const fullGuides = destinations.filter(isFullGuide);
  const countries = destinations.filter((d) => d.level === "country");
  return <C2HomeClient fullGuides={fullGuides} countries={countries} />;
}
