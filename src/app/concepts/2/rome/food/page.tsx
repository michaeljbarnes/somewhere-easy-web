import type { Metadata } from "next";
import Link from "next/link";
import { FldHead, Stamp, FldChat } from "@/components/concepts/FldShell";
import { PHOTOS, PhotoImg, rome, SampleLine } from "@/components/concepts/shared";

export const metadata: Metadata = { title: "Eating in Rome — dishes to hunt down", description: "What to eat in Rome: the five dishes to order first and friendly notes on how lunch and dinner work.", robots: { index: false } };

export default function Food() {
  return (
    <div>
      <FldHead active="Things to do" title="Eat this first" intro="If you only remember five things from this notebook, make them these five dishes. Then let lunch be the plan." />
      <div className="mt-7 grid gap-6 lg:grid-cols-2">
        <PhotoImg photo={PHOTOS.pasta} ratio="aspect-[4/3]" />
        <ul className="space-y-3">
          {rome.food!.dishes.map((d, i) => <li key={d.name} className="rounded-3xl bg-white p-5 ring-1 ring-fld-green/25"><p className="font-mono text-xs font-bold text-fld-green">ORDER #{i + 1}</p><h2 className="mt-1 font-serif text-2xl font-bold text-fld-green-deep">{d.name}</h2><p className="mt-1 leading-relaxed text-fld-ink/80">{d.note}</p></li>)}
        </ul>
      </div>
      <div className="prose-guide mt-8 max-w-3xl rounded-3xl bg-white p-6 ring-1 ring-fld-green/25 sm:p-7">
        <Stamp>Table manners, Roman style</Stamp>
        <p className="mt-3">{rome.food!.tips}</p>
        <p>Our perfect food day: a market wander in Testaccio mid-morning, pizza al taglio standing up at lunch, and a slow trattoria dinner where the house wine arrives without anyone making a fuss about it. <Link href="/concepts/2/rome/things-to-do" className="font-bold text-fld-green underline">More Rome notes →</Link></p>
      </div>
      <FldChat />
      <div className="mt-5"><SampleLine /></div>
    </div>
  );
}
