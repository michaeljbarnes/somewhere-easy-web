import type { Metadata } from "next";
import Link from "next/link";
import { C3RomeHead, C3ChatCTA } from "@/components/concepts/C3RomeShell";
import { EaseDial } from "@/components/concepts/Widgets";
import { rome, SampleNote, Dots } from "@/components/concepts/shared";

export const metadata: Metadata = { title: "Rome travel guide: your ease dial — concept 3", description: "Rome tuned to you: set heat, crowds, walking and budget dials and watch Rome's ease score move.", robots: { index: false } };

export default function C3Rome() {
  return (
    <div className="space-y-8">
      <C3RomeHead title="Rome, tuned to you" active="Overview dial">
        <p className="mt-2 max-w-2xl text-lg leading-relaxed opacity-80">{rome.summary} Whether that feels easy depends on the month and on you. Set it here.</p>
      </C3RomeHead>
      <EaseDial />
      <section className="grid gap-4 md:grid-cols-2">
        <div className="rounded-[2rem] bg-white p-6 shadow-sm">
          <h2 className="text-2xl font-black">Where Rome asks for effort</h2>
          <ul className="mt-4 space-y-3">{rome.ease && [["Arrival", rome.ease.arrival], ["Getting around", rome.ease.gettingAround], ["Language", rome.ease.language], ["Safety", rome.ease.safety], ["Accessibility", rome.ease.accessibility], ["Planning ahead", rome.ease.planning]].map(([k, [v, note]]) => (
            <li key={k as string} className="flex flex-wrap items-baseline gap-x-3"><span className="w-36 font-bold">{k}</span><span className="text-eaccent"><Dots value={v as number} label={k as string} /></span><span className="min-w-0 flex-1 text-sm leading-relaxed opacity-80">{note as string}</span></li>
          ))}</ul>
          <p className="mt-4 rounded-xl bg-epaper p-4 text-sm leading-relaxed"><strong>The accessibility dial is real:</strong> {rome.notForNote}</p>
        </div>
        <div className="space-y-4">
          <div className="rounded-[2rem] bg-emint-soft p-6"><h2 className="text-2xl font-black text-emint">Turn one dial, fix the trip</h2><p className="mt-2 leading-relaxed">Low walking? Base in Prati — flatter, metro-served. Heat-sensitive? October moves Rome from fighting-you to easy without changing a single sight.</p><Link href="/concepts/3/rome/when-to-go" className="mt-3 inline-block font-bold text-emint underline underline-offset-4">See months on the dial →</Link></div>
          <div className="rounded-[2rem] bg-white p-6 shadow-sm"><h2 className="text-2xl font-black">What to do, filtered by effort</h2><p className="mt-2 leading-relaxed opacity-80">Step-free, rainy-day and book-ahead flags on every place — so the list bends to your dials, not the other way round.</p><Link href="/concepts/3/rome/things-to-do" className="mt-3 inline-block font-bold text-eaccent underline underline-offset-4">Things to do, tuned →</Link></div>
        </div>
      </section>
      <C3ChatCTA /><SampleNote />
    </div>
  );
}
