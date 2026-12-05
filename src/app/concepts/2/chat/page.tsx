import type { Metadata } from "next";
import Link from "next/link";
import { ConceptChat } from "@/components/concepts/ConceptChat";
import { SampleNote } from "@/components/concepts/shared";
export const metadata: Metadata = { title: "Re-time your Rome days — concept 2 chat", description: "Chat that edits your itinerary: slower mornings, kids, rain plans. First conversation free.", robots: { index: false } };
export default function C2Chat() {
  return (
    <div className="mx-auto max-w-3xl space-y-6 pt-7">
      <nav aria-label="Breadcrumb" className="font-mono text-xs tracking-widest uppercase opacity-60"><Link href="/concepts/2/rome" className="underline">Rome in 3 days</Link> / Planner chat</nav>
      <h1 className="font-serif text-4xl font-bold sm:text-5xl">Now talk the days into shape.</h1>
      <p className="max-w-prose text-lg leading-relaxed opacity-80">This chat does not start from a blank page. It starts from your three Rome days and re-times them around real life.</p>
      <ConceptChat concept={2} base="/concepts/2" starters={["Make Day 2 slower — late start, please", "Re-time this for a 4-year-old", "Rain is forecast Thursday. Swap what?"]} />
      <SampleNote />
    </div>
  );
}
