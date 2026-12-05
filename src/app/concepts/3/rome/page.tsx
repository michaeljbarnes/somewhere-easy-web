import type { Metadata } from "next";
import Link from "next/link";
import { C3RomeHead, C3ChatCTA } from "@/components/concepts/C3RomeShell";
import { HandledPlan } from "@/components/concepts/Widgets";
import { rome, SampleNote } from "@/components/concepts/shared";

export const metadata: Metadata = { title: "Rome travel guide, handled for you — concept 3", description: "Your Rome plan made for you: month, base, pace and bookings decided from how you travel.", robots: { index: false } };

const HANDLED: [string, string][] = [
  ["Getting there", "Leonardo Express from Fiumicino to Termini, about 32 minutes — booked, with the cheaper regional train as the backup."],
  ["Getting around", "Walk the center, metro for the Vatican and Termini. No car to rent, no restricted-zone fines to decode."],
  ["Tickets", "Colosseum (1–3 weeks ahead), Vatican (2–4 weeks) and Borghese (required) — on a booking list with dates, not on your mind."],
  ["Speaking", "English is common anywhere visitors go. We’ll keep a few Italian phrases in your plan anyway."],
  ["Staying safe", "Watch bags in crowded sights and on bus 64; official white taxis from the rank. Short version, in your plan."],
  ["Step-free routes", "Cobbles and older buildings mean routes need choosing in advance. Say the word and we choose them."],
];

export default function C3Rome() {
  return (
    <div className="space-y-8">
      <C3RomeHead title="Rome, handled for you" active="Your Rome plan">
        <p className="mt-2 max-w-2xl text-lg leading-relaxed opacity-80">{rome.summary} You don’t need to research it — set how you travel and the plan below is yours.</p>
      </C3RomeHead>
      <HandledPlan />
      <section className="grid gap-4 md:grid-cols-2">
        <div className="rounded-[2rem] bg-white p-6 shadow-sm">
          <h2 className="text-2xl font-black">Everything else, already thought through</h2>
          <ul className="mt-4 space-y-3">{HANDLED.map(([k, note]) => (
            <li key={k} className="flex gap-3"><span aria-hidden className="font-black text-emint">✓</span><p className="min-w-0 leading-relaxed"><strong>{k}.</strong> <span className="opacity-80">{note}</span></p></li>
          ))}</ul>
          <p className="mt-4 rounded-xl bg-epaper p-4 text-sm leading-relaxed"><strong>Step-free matters?</strong> {rome.notForNote} Tell the planner and your base, routes and sights are chosen with that first — not as an afterthought.</p>
        </div>
        <div className="space-y-4">
          <div className="rounded-[2rem] bg-emint-soft p-6"><h2 className="text-2xl font-black text-emint">Change a setting, the plan follows</h2><p className="mt-2 leading-relaxed">Less walking? Your base moves to Prati and taxis appear between sights. Cooler weather? We move the month, not the city. It’s the same trip, replanned — by us.</p><Link href="/concepts/3/rome/when-to-go" className="mt-3 inline-block font-bold text-emint underline underline-offset-4">See how we pick your month →</Link></div>
          <div className="rounded-[2rem] bg-white p-6 shadow-sm"><h2 className="text-2xl font-black">Things to do, pre-sorted for you</h2><p className="mt-2 leading-relaxed opacity-80">Step-free, rainy-day and book-ahead facts on every place, so your plan only includes what fits how you travel.</p><Link href="/concepts/3/rome/things-to-do" className="mt-3 inline-block font-bold text-eaccent underline underline-offset-4">Things to do, sorted →</Link></div>
        </div>
      </section>
      <C3ChatCTA /><SampleNote />
    </div>
  );
}
