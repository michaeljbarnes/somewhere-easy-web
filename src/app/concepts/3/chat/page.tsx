import type { Metadata } from "next";
import Link from "next/link";
import { ConceptChat } from "@/components/concepts/ConceptChat";
import { SampleNote } from "@/components/concepts/shared";
export const metadata: Metadata = { title: "Chat with your dials set — concept 3", description: "The planner chat that starts from your ease dials. First conversation free, then a free account keeps your settings.", robots: { index: false } };
export default function C3Chat() {
  return (
    <div className="mx-auto max-w-3xl space-y-6 pt-6">
      <nav aria-label="Breadcrumb" className="font-mono text-xs tracking-widest uppercase opacity-60"><Link href="/concepts/3/rome" className="underline">Rome dial</Link> / Planner chat</nav>
      <h1 className="text-4xl font-black tracking-tight sm:text-5xl">Chat that already knows how you travel.</h1>
      <p className="max-w-prose text-lg leading-relaxed opacity-80">No “as an AI, please provide details.” Pick a starting card or type — the planner answers inside your dials: month, walking, crowds, budget.</p>
      <ConceptChat concept={3} base="/concepts/3" starters={["Tune Rome for low walking", "October, tight budget — still easy?", "Rome or London with my dials?"]} />
      <SampleNote />
    </div>
  );
}
