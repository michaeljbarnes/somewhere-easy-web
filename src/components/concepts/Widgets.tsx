"use client";
import { useMemo, useState } from "react";
import Link from "next/link";
import { TRAVELER_TYPES, TRAVELER_TYPE_LABELS, type TravelerType } from "@/lib/types";
import { placeById, MONTH_LONG } from "@/lib/content";
import { rome, london } from "./shared";

/* ---------- Concept 1: who are you? everything re-scores ---------- */
export function VerdictPicker() {
  const [who, setWho] = useState<TravelerType>("couple");
  const fit = rome.travelerFit?.[who] ?? 3;
  const fitL = rome.travelerFit?.[who];
  const londonFit = london.travelerFit?.[who] ?? 3;
  const hard = who === "limited-mobility";
  return (
    <div className="rounded-[1.75rem] bg-vink p-5 text-vpaper sm:p-7">
      <p className="font-mono text-[11px] tracking-[0.25em] uppercase text-white/60">Step 1 — who is this trip for?</p>
      <div className="mt-4 flex flex-wrap gap-2" role="radiogroup" aria-label="Traveler type">
        {TRAVELER_TYPES.map((k) => (
          <button key={k} type="button" role="radio" aria-checked={who === k} onClick={() => setWho(k)}
            className={`rounded-full px-3.5 py-2 text-sm font-medium focus:outline-none focus-visible:ring-2 focus-visible:ring-white ${who === k ? "bg-white text-vink" : "border border-white/30 text-white hover:border-white"}`}>
            {TRAVELER_TYPE_LABELS[k]}
          </button>
        ))}
      </div>
      <div className="mt-6 grid gap-5 sm:grid-cols-[auto_1fr] sm:items-center">
        <p className="font-serif text-6xl leading-none" aria-label={`Rome fit ${fit} out of 5`}>{fit}<span className="text-2xl text-white/50">/5</span></p>
        <div>
          <h3 className="font-serif text-2xl">{hard ? "Rome will be hard work for you. Read this before you book." : fit >= 5 ? `Rome is an easy yes for ${TRAVELER_TYPE_LABELS[who].toLowerCase()}.` : fit >= 4 ? `Rome works well for ${TRAVELER_TYPE_LABELS[who].toLowerCase()} — with two things handled.` : `Rome can work for ${TRAVELER_TYPE_LABELS[who].toLowerCase()}, but it is not the easy option.`}</h3>
          <p className="mt-2 max-w-prose text-sm leading-relaxed text-white/75">
            {hard ? rome.notForNote : who === "young-kids" ? "Heat and cobbles are the problem, not the sights. Go in April or October, base in Prati, plan one big sight before lunch." : who === "budget" ? "Rome eats well cheaply, but beds cost. Testaccio and Termini keep the day near the mid budget without feeling like a compromise." : "October, a base in Monti, and the two big tickets booked ahead. That is most of the trip, decided."}
          </p>
          <p className="mt-3 text-sm text-white/70">For comparison: London scores {londonFit}/5 for you. <Link href="/concepts/1/compare" className="font-semibold text-white underline underline-offset-4">See the head-to-head →</Link></p>
        </div>
      </div>
    </div>
  );
}

/* ---------- Concept 2: your days, hour by hour ---------- */
export function DaysPlanner() {
  const plan = rome.itineraries?.[0];
  const [day, setDay] = useState(0);
  if (!plan) return null;
  const d = plan.plan[day];
  return (
    <div>
      <div className="flex gap-2" role="tablist" aria-label="Itinerary days">
        {plan.plan.map((p, i) => (
          <button key={p.title} role="tab" aria-selected={day === i} onClick={() => setDay(i)}
            className={`min-w-0 flex-1 rounded-t-2xl px-3 py-3 text-left focus:outline-none focus-visible:ring-2 ${day === i ? "bg-dnight text-white" : "bg-white/60 text-dink hover:bg-white"}`}>
            <span className="block font-mono text-[11px] tracking-widest uppercase opacity-60">Day {i + 1}</span>
            <span className="block truncate text-sm font-bold">{p.title}</span>
          </button>
        ))}
      </div>
      <div className="rounded-b-[1.75rem] rounded-tr-[1.75rem] bg-dnight p-5 text-white sm:p-7">
        <ol className="space-y-0">
          {(d.placeIds.map((id) => placeById(id)).filter(Boolean)).map((p, i, arr) => (
            <li key={p!.id} className="relative flex gap-4 pb-6 last:pb-0">
              {i < arr.length - 1 && <span aria-hidden className="absolute top-8 left-[15px] h-[calc(100%-2rem)] w-px bg-white/20" />}
              <span className="z-10 flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-daccent font-mono text-xs font-bold">{i + 1}</span>
              <div className="min-w-0">
                <h3 className="font-bold">{p!.name}</h3>
                <p className="mt-0.5 text-sm leading-relaxed text-white/70">{p!.why}</p>
                <p className="mt-1 font-mono text-xs text-white/50">{p!.timeNeeded} · {p!.neighborhood}{p!.bookAhead ? ` · Book ahead: ${p!.bookAhead}` : ""}</p>
              </div>
            </li>
          ))}
        </ol>
        {d.notes && <p className="mt-4 rounded-xl bg-white/10 p-4 text-sm leading-relaxed text-white/85">How the day flows: {d.notes}.</p>}
      </div>
    </div>
  );
}

/* ---------- Concept 3: tune the dials ---------- */
function Slider({ label, value, set, hint }: { label: string; value: number; set: (n: number) => void; hint: string }) {
  return (
    <label className="block">
      <span className="flex items-baseline justify-between gap-2"><span className="font-bold">{label}</span><span className="font-mono text-sm opacity-60">{value}/5</span></span>
      <input type="range" min={1} max={5} step={1} value={value} onChange={(e) => set(Number(e.target.value))} className="mt-2 w-full accent-[#6d28d9]" aria-describedby={undefined} />
      <span className="text-xs opacity-60">{hint}</span>
    </label>
  );
}
export function EaseDial() {
  const [month, setMonth] = useState(9); // October
  const [heat, setHeat] = useState(3); const [crowds, setCrowds] = useState(3); const [walking, setWalking] = useState(3); const [budget, setBudget] = useState(3);
  const m = rome.months![month];
  const score = useMemo(() => {
    let s = m.rating * 14; // up to 70
    if (m.highC >= 28 && heat <= 2) s -= 22; else if (m.highC >= 28 && heat <= 3) s -= 10;
    s -= Math.max(0, m.crowds - crowds) * 7;
    s -= Math.max(0, 4 - walking) * 4; // Rome asks walking of everyone
    s -= Math.max(0, m.prices - budget) * 6;
    return Math.max(5, Math.min(98, Math.round(s)));
  }, [m, heat, crowds, walking, budget]);
  const verdict = score >= 75 ? "This feels easy. Book it." : score >= 55 ? "Easy, with one fix below." : score >= 38 ? "Doable — but change the month first." : "This version of Rome will fight you. Retune it.";
  const fix = m.highC >= 28 ? "Heat is the drag. April, May or October removes it without losing the city." : m.crowds >= 5 ? "Crowds are the drag. Start sights at opening, or shift a month either side." : m.prices >= 5 ? "Price is the drag. The shoulder month before or after keeps the weather, drops the cost." : "Nothing is fighting you. Keep mornings for the big sights and evenings outside.";
  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_1.1fr]">
      <div className="space-y-5 rounded-[1.75rem] bg-white p-5 shadow-sm sm:p-7">
        <label className="block"><span className="font-bold">When are you thinking?</span>
          <select value={month} onChange={(e) => setMonth(Number(e.target.value))} className="mt-2 w-full rounded-xl border border-eink/20 bg-white px-3 py-2.5 text-base focus:outline-2 focus:outline-eaccent">
            {MONTH_LONG.map((n, i) => <option key={n} value={i}>{n} — {rome.months![i].highC}°C, crowds {rome.months![i].crowds}/5</option>)}
          </select>
        </label>
        <Slider label="Heat you can enjoy" value={heat} set={setHeat} hint="1 = cool only · 5 = love the heat" />
        <Slider label="Crowds you can shrug off" value={crowds} set={setCrowds} hint="1 = need it quiet · 5 = crowds are fine" />
        <Slider label="Walking in a day" value={walking} set={setWalking} hint="1 = little · 5 = all day on foot" />
        <Slider label="Budget stretch" value={budget} set={setBudget} hint="1 = keep it lean · 5 = splurge happily" />
      </div>
      <div className="flex flex-col justify-between rounded-[1.75rem] bg-eink p-6 text-white sm:p-8" aria-live="polite">
        <div>
          <p className="font-mono text-[11px] tracking-[0.25em] uppercase text-white/60">Rome in {MONTH_LONG[month]}, tuned to you</p>
          <p className="mt-4 font-serif text-7xl leading-none">{score}<span className="text-2xl text-white/50"> / 100 easy</span></p>
          <div className="mt-4 h-3 overflow-hidden rounded-full bg-white/15"><div className="h-full rounded-full bg-emint-soft transition-all duration-500" style={{ width: `${score}%` }} /></div>
          <h3 className="mt-5 font-serif text-2xl">{verdict}</h3>
          <p className="mt-2 max-w-prose text-sm leading-relaxed text-white/80">{fix}</p>
        </div>
        <dl className="mt-6 grid grid-cols-3 gap-3 text-center">
          {[["High", `${m.highC}°C`], ["Rain days", String(m.rainDays)], ["Crowds", `${m.crowds}/5`]].map(([k, v]) => (
            <div key={k} className="rounded-xl bg-white/10 px-2 py-3"><dt className="text-[11px] tracking-widest uppercase text-white/60">{k}</dt><dd className="mt-1 font-bold">{v}</dd></div>
          ))}
        </dl>
      </div>
    </div>
  );
}
