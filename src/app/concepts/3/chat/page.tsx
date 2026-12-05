import type { Metadata } from "next";
import Link from "next/link";
import { ConceptChat } from "@/components/concepts/ConceptChat";
import { SampleNote } from "@/components/concepts/shared";
export const metadata: Metadata = { title: "Chat that already knows how you travel — concept 3", description: "The planner chat that starts from your settings and does the planning work. First conversation free, then a free account.", robots: { index: false } };
export default function C3Chat() {
  return (
    <div className="mx-auto max-w-3xl space-y-6 pt-6">
      <nav aria-label="Breadcrumb" className="font-mono text-xs tracking-widest uppercase opacity-60"><Link href="/concepts/3/rome" className="underline">Your Rome plan</Link> / Planner chat</nav>
      <h1 className="text-4xl font-black tracking-tight sm:text-5xl">Chat that already knows how you travel.</h1>
      <p className="max-w-prose text-lg leading-relaxed opacity-80">No “as an AI, please provide details.” Pick a starting card or type — the planner works inside them: it picks the month, the base, the pace and the booking list.</p>
      <ConceptChat concept={3} base="/concepts/3" starters={["Plan Rome with little walking, please", "October on a lean budget — handle it", "Rome or London? Decide for me"]} />
      <SampleNote />
    </div>
  );
}
