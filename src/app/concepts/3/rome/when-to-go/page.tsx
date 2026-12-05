import type { Metadata } from "next";
import { C3RomeHead, C3ChatCTA } from "@/components/concepts/C3RomeShell";
import { rome, SampleNote, MONTH_NAMES } from "@/components/concepts/shared";

export const metadata: Metadata = { title: "When to go to Rome, on your dials — concept 3", description: "Rome months scored against heat, crowds and prices so you can pick the month that feels easy to you.", robots: { index: false } };

export default function C3When() {
  return (
    <div className="space-y-8">
      <C3RomeHead title="When feels easy?" active="When to go"><p className="mt-2 max-w-2xl text-lg opacity-80">Twelve months, three dials each. The best month is the one whose trade-offs you actually like.</p></C3RomeHead>
      <section className="rounded-[2rem] bg-eink p-6 text-white sm:p-7"><h2 className="text-3xl font-black">Most hands land on October.</h2><p className="mt-2 max-w-prose text-white/85">22°C, crowds 3/5, prices mid — no dial is in the red. Heat-lovers can honestly pick June; quiet-seekers, February at half the price.</p></section>
      <section aria-labelledby="months"><h2 id="months" className="sr-only">Months</h2>
        <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">{rome.months!.map((m, i) => (
          <li key={i} className="rounded-[1.5rem] bg-white p-5 shadow-sm">
            <div className="flex justify-between"><h3 className="text-xl font-black">{MONTH_NAMES[i]}</h3><span className="font-black text-eaccent">{m.rating}/5 easy</span></div>
            <dl className="mt-3 space-y-1.5 text-sm">
              {[["Heat", `${m.highC}°C`, m.highC >= 28 ? "bg-[#b91c1c]" : m.highC >= 22 ? "bg-dsun" : "bg-emint"], ["Crowds", `${m.crowds}/5`, m.crowds >= 5 ? "bg-[#b91c1c]" : "bg-eaccent"], ["Prices", `${m.prices}/5`, m.prices >= 5 ? "bg-[#b91c1c]" : "bg-emint"]].map(([k, v, cls]) => (
                <div key={k as string} className="flex items-center gap-2"><dt className="w-16 opacity-70">{k}</dt><dd className="h-2 flex-1 overflow-hidden rounded-full bg-eink/10"><span className={`block h-full ${cls}`} style={{ width: `${(k === "Heat" ? Math.min(100, (m.highC / 32) * 100) : ((k === "Crowds" ? m.crowds : m.prices) / 5) * 100)}%` }} /></dd><span className="w-10 text-right font-mono text-xs">{v}</span></div>
              ))}
            </dl>
            {m.note && <p className="mt-2 text-sm font-medium">{m.note}</p>}
          </li>))}</ul>
      </section>
      <C3ChatCTA /><SampleNote />
    </div>
  );
}
