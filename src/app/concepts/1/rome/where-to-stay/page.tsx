import type { Metadata } from "next";
import { SupRomeHead, SupChat } from "@/components/concepts/SupShell";
import { rome, SampleLine } from "@/components/concepts/shared";
import { TRAVELER_TYPE_LABELS } from "@/lib/types";

export const metadata: Metadata = { title: "Where to stay in Rome — neighborhoods, honestly compared", description: "Monti, Trastevere, Prati or Testaccio? Where to stay in Rome by neighborhood, with who each suits.", robots: { index: false } };

export default function Stay() {
  return (
    <div>
      <SupRomeHead active="Where to stay" kicker="Rome · Where to stay" title="Where should you sleep in Rome?" standfirst="Four neighborhoods cover almost everyone. Here they are, honestly." />
      <div className="prose-guide mt-6 max-w-3xl font-serif text-lg"><p>Your base shapes your Rome more than any sight does: it decides your mornings, your evenings, and how your feet feel by day three. If it is your first visit, we’d put you in Monti. Here is the fuller picture.</p></div>
      <ol className="mt-8 divide-y divide-sup-ink/15 border-y border-sup-ink/20">
        {rome.neighborhoods!.map((n, i) => (
          <li key={n.name} className="grid gap-3 py-6 sm:grid-cols-[3rem_1fr_1fr]">
            <span className="font-serif text-3xl font-black text-sup-red">{String(i + 1).padStart(2, "0")}</span>
            <div><h2 className="font-serif text-2xl font-bold">{n.name}</h2><p className="mt-1 leading-relaxed text-sup-muted italic">{n.vibe}</p><p className="mt-2 text-sm font-bold">Lovely for: {n.bestFor.map((k) => TRAVELER_TYPE_LABELS[k]).join(", ")}</p></div>
            <div className="text-sm leading-relaxed"><p><strong className="text-sup-red">The good:</strong> {n.pros}</p><p className="mt-1"><strong>The honest bit:</strong> {n.cons}</p><p className="mt-1 font-bold">{"€".repeat(n.priceLevel)} price level</p></div>
          </li>
        ))}
      </ol>
      <SupChat />
      <div className="mt-6"><SampleLine /></div>
    </div>
  );
}
