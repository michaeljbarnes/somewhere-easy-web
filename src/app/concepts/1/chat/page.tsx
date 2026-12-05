import type { Metadata } from "next";
import Link from "next/link";
import { ConceptChat } from "@/components/concepts/ConceptChat";
import { SampleNote } from "@/components/concepts/shared";

export const metadata: Metadata = { title: "Chat about Rome — concept 1", description: "Ask the planner about Rome. First conversation free, then a free account.", robots: { index: false } };

export default function C1Chat() {
  return (
    <div className="mx-auto max-w-3xl space-y-6 pt-7">
      <nav aria-label="Breadcrumb" className="font-mono text-xs tracking-widest uppercase opacity-60"><Link href="/concepts/1/rome" className="underline">Rome guide</Link> / Chat</nav>
      <h1 className="font-serif text-4xl font-bold sm:text-5xl">Ask, and get a verdict back.</h1>
      <p className="max-w-prose text-lg leading-relaxed opacity-80">The planner has read the whole Rome guide. It answers in verdicts, not lists — and it will tell you when Rome is the wrong pick.</p>
      <ConceptChat concept={1} base="/concepts/1" starters={["Rome or London for a first trip?", "Plan 3 easy days in Rome in October", "Is Rome doable with a stroller?"]} />
      <SampleNote />
    </div>
  );
}
