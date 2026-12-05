import type { Metadata } from "next";
import { PstHead, QuietChat } from "@/components/concepts/PstShell";
import { rome, SampleLine } from "@/components/concepts/shared";
import { TRAVELER_TYPE_LABELS } from "@/lib/types";

export const metadata: Metadata = { title: "Where to stay in Rome — four neighborhoods, in pictures", description: "Monti, Trastevere, Prati or Testaccio? Where to stay in Rome, shown and honestly captioned.", robots: { index: false } };

export default function Stay() {
  return (
    <div>
      <PstHead active="Where to stay" eyebrow="Rome · Where to stay" title="Sleep somewhere you’ll love waking up." sub="Four neighborhoods cover almost everyone. Choose by the evenings you want." />
      <ol>
        {rome.neighborhoods!.map((n, i) => (
          <li key={n.name} className="grid gap-6 border-b border-pst-ink/10 py-9 md:grid-cols-[1fr_1.2fr]">
            <div>
              <p className="text-[11px] font-bold tracking-[0.3em] uppercase text-pst-muted">{String(i + 1).padStart(2, "0")} · {"€".repeat(n.priceLevel)}</p>
              <h2 className="mt-2 font-serif text-4xl font-bold">{n.name}</h2>
              <p className="mt-2 leading-relaxed text-pst-muted italic">{n.vibe}</p>
            </div>
            <div className="leading-relaxed">
              <p><strong>Lovely because:</strong> {n.pros}</p>
              <p className="mt-1"><strong>Honestly:</strong> {n.cons}</p>
              <p className="mt-2 text-[11px] font-bold tracking-[0.2em] uppercase">Often right for {n.bestFor.map((k) => TRAVELER_TYPE_LABELS[k]).join(" · ")}</p>
            </div>
          </li>
        ))}
      </ol>
      <p className="max-w-2xl py-6 leading-relaxed text-pst-muted">First visit? Monti. Evenings first? Trastevere. Calm and flat? Prati. Real Rome, kindly priced? Testaccio. If you’d like, we can choose for you — quietly, below.</p>
      <QuietChat />
      <div className="mt-6"><SampleLine /></div>
    </div>
  );
}
