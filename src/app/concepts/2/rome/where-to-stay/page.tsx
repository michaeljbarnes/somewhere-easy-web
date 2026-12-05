import type { Metadata } from "next";
import { FldHead, Stamp, FldChat } from "@/components/concepts/FldShell";
import { rome, SampleLine } from "@/components/concepts/shared";
import { TRAVELER_TYPE_LABELS } from "@/lib/types";

export const metadata: Metadata = { title: "Where to stay in Rome — neighborhood notes", description: "Where to sleep in Rome: Monti, Trastevere, Prati, Testaccio and more, with honest notes for each.", robots: { index: false } };

export default function Stay() {
  return (
    <div>
      <FldHead active="Where to stay" title="Where should you sleep?" intro="Your neighborhood is your Rome when the sightseeing stops. These are the ones we recommend to friends — with the honest bits included." />
      <ul className="mt-8 grid gap-5 md:grid-cols-2">
        {rome.neighborhoods!.map((n) => (
          <li key={n.name} className="rounded-3xl bg-white p-6 ring-1 ring-fld-green/25">
            <div className="flex flex-wrap items-center justify-between gap-2"><h2 className="font-serif text-2xl font-bold text-fld-green-deep">{n.name}</h2><span aria-label={`Price level ${n.priceLevel} of 4`} className="font-bold text-fld-green">{"€".repeat(n.priceLevel)}<span className="opacity-30">{"€".repeat(4 - n.priceLevel)}</span></span></div>
            <p className="mt-1 leading-relaxed italic text-fld-ink/75">{n.vibe}</p>
            <p className="mt-3 text-sm leading-relaxed"><strong>We love:</strong> {n.pros}</p>
            <p className="mt-1 text-sm leading-relaxed"><strong>Honestly:</strong> {n.cons}</p>
            <p className="mt-3"><Stamp>Good for {n.bestFor.map((k) => TRAVELER_TYPE_LABELS[k]).join(" · ")}</Stamp></p>
          </li>
        ))}
      </ul>
      <div className="prose-guide mt-8 max-w-3xl rounded-3xl bg-fld-sky p-6"><p><strong>First visit?</strong> Monti. Traveling with little ones or wanting flat and calm? Prati. Here for the evenings? Trastevere. Watching the budget and eating like a Roman? Testaccio. Still torn — that’s literally what the chat below is for.</p></div>
      <FldChat />
      <div className="mt-5"><SampleLine /></div>
    </div>
  );
}
