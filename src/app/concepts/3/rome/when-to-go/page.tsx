import type { Metadata } from "next";
import { C3RomeHead, C3ChatCTA } from "@/components/concepts/C3RomeShell";
import { rome, SampleNote, MONTH_NAMES } from "@/components/concepts/shared";

export const metadata: Metadata = { title: "When we would book Rome for you — concept 3", description: "How we pick your Rome month from the weather, crowd and price patterns — and what each month is actually like.", robots: { index: false } };

export default function C3When() {
  return (
    <div className="space-y-8">
      <C3RomeHead title="When we’d book you in" active="When to go"><p className="mt-2 max-w-2xl text-lg opacity-80">You give us rough dates; we land them in the right month. Here’s the evidence we use — weather, how busy the streets get, and what prices do.</p></C3RomeHead>
      <section className="rounded-[2rem] bg-eink p-6 text-white sm:p-7"><h2 className="text-3xl font-black">For most travelers, we book October.</h2><p className="mt-2 max-w-prose text-white/85">Around 22°C, moderate streets and mid prices — nothing to plan around. Love the heat? We can book June and start your sights early. Want it quiet and cheap? February, with a coat.</p></section>
      <section aria-labelledby="months"><h2 id="months" className="sr-only">Months</h2>
        <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">{rome.months!.map((m, i) => (
          <li key={i} className="rounded-[1.5rem] bg-white p-5 shadow-sm">
            <div className="flex justify-between"><h3 className="text-xl font-black">{MONTH_NAMES[i]}</h3><span className="font-black text-eaccent">{m.rating >= 4 ? "We’d book it" : m.rating === 3 ? "Bookable, with a plan" : "We’d move your dates"}</span></div>
            <dl className="mt-3 space-y-1.5 text-sm">
              {[["Daytime", `${m.highC}°C`, "bg-dsun"], ["Streets", ["", "Very quiet", "Quiet", "Moderate", "Busy", "Very busy"][m.crowds], "bg-eaccent"], ["Prices", ["", "Lowest", "Low", "Mid", "High", "Highest"][m.prices], "bg-emint"]].map(([k, v, cls]) => (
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
