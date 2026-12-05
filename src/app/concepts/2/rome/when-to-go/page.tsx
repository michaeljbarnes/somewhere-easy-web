import type { Metadata } from "next";
import { FldHead, Stamp, FldChat } from "@/components/concepts/FldShell";
import { rome, MONTH_LONG, CROWD_WORD, PRICE_WORD, SampleLine } from "@/components/concepts/shared";

export const metadata: Metadata = { title: "When to come to Rome — our month-by-month notes", description: "When’s the best time to go to Rome? Friendly month-by-month notes on weather, crowds and prices.", robots: { index: false } };

export default function When() {
  return (
    <div>
      <FldHead active="When to go" title="When should you come?" intro="The question everyone asks first — so here it is first in our notebook too. Short version: October. Friendly long version: below." />
      <div className="prose-guide mt-7 max-w-3xl rounded-3xl bg-white p-6 text-[1.05rem] ring-1 ring-fld-green/25 sm:p-7">
        <p><strong>Spring</strong> is Rome showing off: artichokes, blossom, evenings getting longer. Easter is wonderful and very busy — book everything early and forgive the queues.</p>
        <p><strong>Summer</strong> is hot, bright and full. It can still be a joy: sights at opening time, a long lunch in the shade, and the city’s real life after dark.</p>
        <p><strong>Autumn</strong> is our favourite. September softens, October glows (about 22°C, calmer streets), and November is quiet, moody and kind to your wallet.</p>
        <p><strong>Winter</strong> means short crisp days, Christmas lights, and the Vatican almost to yourself. Bring a coat; bring an appetite.</p>
      </div>
      <section aria-labelledby="months" className="mt-8">
        <h2 id="months" className="font-serif text-3xl font-black text-fld-green-deep">The year, month by month</h2>
        <ul className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {rome.months!.map((m, i) => (
            <li key={i} className={`rounded-3xl p-5 ring-1 ${i === 9 ? "bg-fld-green-deep text-white ring-fld-green-deep" : "bg-white ring-fld-green/25"}`}>
              <div className="flex items-center justify-between"><h3 className="font-serif text-xl font-bold">{MONTH_LONG[i]}</h3>{i === 9 ? <Stamp>Our pick</Stamp> : <span className="font-mono text-xs opacity-60">{m.highC}° / {m.lowC}°</span>}</div>
              <p className={`mt-2 text-sm leading-relaxed ${i === 9 ? "text-white/85" : "text-fld-ink/80"}`}>{m.highC}°C by day · {m.rainDays} rainy days · streets {CROWD_WORD[m.crowds]} · {PRICE_WORD[m.prices]}{m.note ? `. ${m.note}` : ""}</p>
            </li>
          ))}
        </ul>
      </section>
      <FldChat />
      <div className="mt-5"><SampleLine /></div>
    </div>
  );
}
