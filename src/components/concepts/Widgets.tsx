"use client";
import { useMemo, useState } from "react";
import Link from "next/link";
import { TRAVELER_TYPES, TRAVELER_TYPE_LABELS, type TravelerType } from "@/lib/types";
import { placeById, MONTH_LONG } from "@/lib/content";
import { rome } from "./shared";

/* ---------- Concept 1: who are you? we decide, you check ---------- */
export function VerdictPicker() {
  const [who, setWho] = useState<TravelerType>("couple");
  const fit = rome.travelerFit?.[who] ?? 3;
  const hard = who === "limited-mobility";
  const decision = hard ? "Think twice — then let us plan around it" : fit >= 5 ? "Go. We’ll handle the rest." : fit >= 4 ? "Go — with two things handled first" : "Possible, but let us plan it carefully";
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
      <div className="mt-6">
        <p className="font-mono text-[11px] tracking-[0.25em] uppercase text-white/60">Our decision for {TRAVELER_TYPE_LABELS[who].toLowerCase()}</p>
        <h3 className="mt-2 font-serif text-3xl leading-snug">{decision}</h3>
        <p className="mt-2 max-w-prose text-sm leading-relaxed text-white/75">
          {hard ? "Rome has cobbles, steep steps and patchy step-free access. That is not a no — it means the base, the routes and the bookings matter more. Prati (flatter, metro-served) and step-free sights, planned in advance, change the trip. Tell the planner and we will build it that way." : who === "young-kids" ? "Heat and cobbles are the things to plan around, not the sights. We would book April or October, base you in Prati, and put one big sight before lunch each day. Flights, tickets and timing: handled in the plan." : who === "budget" ? "Eating well for little is straightforward in Rome; beds are where money goes. We would base you in Testaccio or near Termini and keep the day close to the mid budget. You pick the rough dates — we handle the rest." : "October, a base in Monti, and the Colosseum and Vatican tickets booked ahead. That is most of the trip, decided for you. The planner can hold the whole list."}
        </p>
        <p className="mt-3 text-sm text-white/70">Choosing between cities? <Link href="/concepts/1/compare" className="font-semibold text-white underline underline-offset-4">See Rome vs London decided →</Link></p>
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
                <p className="mt-1 font-mono text-xs text-white/50">{p!.timeNeeded} · {p!.neighborhood}{p!.bookAhead ? ` · We book ahead: ${p!.bookAhead}` : ""}</p>
              </div>
            </li>
          ))}
        </ol>
        {d.notes && <p className="mt-4 rounded-xl bg-white/10 p-4 text-sm leading-relaxed text-white/85">How the day flows: {d.notes}.</p>}
      </div>
    </div>
  );
}

/* ---------- Concept 3: set how you travel once — we handle the plan ---------- */
const LEVELS = ["", "Low", "Low–mid", "Mid", "High–mid", "High"];
function Slider({ label, value, set, hint }: { label: string; value: number; set: (n: number) => void; hint: string }) {
  return (
    <label className="block">
      <span className="flex items-baseline justify-between gap-2"><span className="font-bold">{label}</span><span className="font-mono text-sm opacity-60">{LEVELS[value]}</span></span>
      <input type="range" min={1} max={5} step={1} value={value} onChange={(e) => set(Number(e.target.value))} className="mt-2 w-full accent-[#6d28d9]" />
      <span className="text-xs opacity-60">{hint}</span>
    </label>
  );
}
const CROWD_WORD = ["", "Very quiet", "Quiet", "Moderate", "Busy", "Very busy"];
export function HandledPlan() {
  const [heat, setHeat] = useState(3); const [crowds, setCrowds] = useState(3); const [walking, setWalking] = useState(3); const [budget, setBudget] = useState(3);
  const plan = useMemo(() => {
    let best = 9, bestMismatch = Infinity;
    rome.months!.forEach((m, i) => {
      const heatWant = [0, 14, 19, 23, 27, 31][heat];
      const mismatch = Math.abs(m.highC - heatWant) + Math.max(0, m.crowds - crowds) * 6 + m.rainDays * 0.4;
      if (mismatch < bestMismatch) { bestMismatch = mismatch; best = i; }
    });
    const tier = rome.budget![budget <= 2 ? 0 : budget === 3 ? 1 : budget === 4 ? 2 : 3];
    const tierTotal = tier.stay + tier.food + tier.transport + tier.activities;
    return {
      month: best, m: rome.months![best], tier, tierTotal,
      base: walking <= 2 ? "Prati — flatter streets, metro on the doorstep" : walking >= 4 ? "Monti — see it on foot, evenings on your doorstep" : "Monti or Trastevere — central, mostly on foot",
      pace: walking <= 2 ? "One main sight a day, taxis between, long lunches" : walking >= 4 ? "Full walking days, sights strung together on foot" : "One main sight each morning, afternoons unplanned",
    };
  }, [heat, crowds, walking, budget]);
  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_1.1fr]">
      <div className="space-y-5 rounded-[1.75rem] bg-white p-5 shadow-sm sm:p-7">
        <p className="font-mono text-[11px] tracking-[0.25em] uppercase text-eaccent">About you — set once</p>
        <Slider label="Weather you enjoy" value={heat} set={setHeat} hint="Cool and crisp ↔ hot afternoons" />
        <Slider label="Crowds you’re happy in" value={crowds} set={setCrowds} hint="Near-empty ↔ lively is fine" />
        <Slider label="Walking you want in a day" value={walking} set={setWalking} hint="A little ↔ all day on foot" />
        <Slider label="What you’d spend per day" value={budget} set={setBudget} hint="Keep it lean ↔ treat yourselves" />
        <p className="text-sm leading-relaxed opacity-70">That’s all we ask. Dates, base, pace and bookings are our job from here.</p>
      </div>
      <div className="flex flex-col justify-between rounded-[1.75rem] bg-eink p-6 text-white sm:p-8" aria-live="polite">
        <div>
          <p className="font-mono text-[11px] tracking-[0.25em] uppercase text-white/60">Your Rome trip, handled</p>
          <h3 className="mt-3 font-serif text-3xl leading-snug">We’d book {MONTH_LONG[plan.month]} — and handle the rest.</h3>
          <dl className="mt-5 space-y-3 text-sm leading-relaxed">
            <div className="flex gap-3"><dt className="w-24 shrink-0 pt-0.5 font-mono text-[11px] tracking-widest uppercase text-white/60">When</dt><dd>{MONTH_LONG[plan.month]}: around {plan.m.highC}°C, {plan.m.rainDays} rain days, {CROWD_WORD[plan.m.crowds].toLowerCase()} streets</dd></div>
            <div className="flex gap-3"><dt className="w-24 shrink-0 pt-0.5 font-mono text-[11px] tracking-widest uppercase text-white/60">Sleep</dt><dd>{plan.base}</dd></div>
            <div className="flex gap-3"><dt className="w-24 shrink-0 pt-0.5 font-mono text-[11px] tracking-widest uppercase text-white/60">Pace</dt><dd>{plan.pace}</dd></div>
            <div className="flex gap-3"><dt className="w-24 shrink-0 pt-0.5 font-mono text-[11px] tracking-widest uppercase text-white/60">Budget</dt><dd>{plan.tier.tier} days at about €{plan.tierTotal} per person per day — beds, food, getting around and sights included</dd></div>
            <div className="flex gap-3"><dt className="w-24 shrink-0 pt-0.5 font-mono text-[11px] tracking-widest uppercase text-white/60">We book</dt><dd>Colosseum and Vatican timed entries first (they sell out weeks ahead). Everything else can stay loose until you’re there.</dd></div>
          </dl>
        </div>
        <p className="mt-6 rounded-xl bg-white/10 p-4 text-sm leading-relaxed text-white/85">Change any setting and this plan rewrites itself. Save it free and the planner keeps working to these same settings.</p>
      </div>
    </div>
  );
}
