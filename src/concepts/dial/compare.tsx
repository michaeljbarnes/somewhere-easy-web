"use client";

import Link from "next/link";
import type { Destination } from "@/lib/types";
import { bestMonths, city, easeParts, flightSpan, midBudget } from "@/concepts/shared/facts";
import { conceptPaths } from "@/concepts/shared/paths";
import { Gauge } from "@/concepts/dial/gauge";
import { useDial } from "@/concepts/dial/profile";
import { easeForYou, forYouNote, hassleMeta, partyMeta } from "@/concepts/dial/score";

const paths = conceptPaths(1);

export function DialCompare() {
  const { profile } = useDial();
  const rome = city("rome");
  const london = city("london");
  const romeEase = easeForYou(rome, profile);
  const londonEase = easeForYou(london, profile);
  const winner =
    romeEase !== null && londonEase !== null && Math.abs(romeEase - londonEase) >= 0.15
      ? romeEase > londonEase
        ? rome
        : london
      : null;

  return (
    <article className="space-y-8">
      <header className="space-y-3">
        <p className="text-xs tracking-[0.16em] text-muted uppercase">Comparison</p>
        <h1 className="font-serif text-4xl leading-tight">Rome and London, on ease</h1>
        <p className="text-muted">
          {profile
            ? `Read for ${partyMeta(profile.party).article}, with this rule: ${hassleMeta(profile.hassle).label.toLowerCase()}.`
            : "Overall ease, until you set the dial."}
        </p>
        {winner && romeEase !== null && londonEase !== null && (
          <p>
            {winner.name} reads easier for this setting (
            {(winner === rome ? romeEase : londonEase)?.toFixed(1)} against {(winner === rome ? londonEase : romeEase)?.toFixed(1)}
            ). Overall, Rome is {rome.ease?.overall} of 5 and London is {london.ease?.overall} of 5.
          </p>
        )}
      </header>

      <div className="grid gap-4 sm:grid-cols-2">
        <PlaceColumn d={rome} ease={romeEase} note={forYouNote(rome, profile)} />
        <PlaceColumn d={london} ease={londonEase} note={forYouNote(london, profile)} />
      </div>

      <section className="space-y-3">
        <h2 className="font-serif text-2xl">Side by side</h2>
        <ul className="divide-y divide-line border-y border-line">
          <Row label="Best months" a={bestMonths(rome)} b={bestMonths(london)} />
          <Row label="Days" a={rome.daysNeeded ?? ""} b={london.daysNeeded ?? ""} />
          <Row label="Sample mid budget" a={midBudget(rome)?.label ?? ""} b={midBudget(london)?.label ?? ""} />
          <Row label="Flights" a={flightSpan(rome) ?? ""} b={flightSpan(london) ?? ""} />
          <Row label="Language" a={partNote(rome, "Language")} b={partNote(london, "Language")} />
          <Row label="Arrival" a={partNote(rome, "Arrival")} b={partNote(london, "Arrival")} />
          <Row
            label="US advisory"
            a={rome.advisory ? `Level ${rome.advisory.level}` : ""}
            b={london.advisory ? `Level ${london.advisory.level}` : ""}
          />
        </ul>
        <p className="text-sm text-muted">Budgets are sample figures in local currency, per person per day.</p>
      </section>

      <p>
        <Link href={paths.chat(winner?.slug === "london" ? "london" : "rome")} className="text-sea underline">
          Ask the planner which one fits
        </Link>
      </p>
    </article>
  );
}

function partNote(d: Destination, label: string) {
  return easeParts(d).find((part) => part.label === label)?.note ?? "";
}

function PlaceColumn({ d, ease, note }: { d: Destination; ease: number | null; note: string }) {
  return (
    <section className="rounded-3xl border border-line bg-card p-4">
      <h2 className="font-serif text-3xl">
        <Link href={paths.place(d.slug)} className="underline-offset-4 hover:underline">
          {d.name}
        </Link>
      </h2>
      {ease !== null && <Gauge value={ease} label={`${d.name} ease for you ${ease} of 5`} />}
      <p className="text-sm">{note}</p>
    </section>
  );
}

function Row({ label, a, b }: { label: string; a: string; b: string }) {
  return (
    <li className="grid gap-2 py-3 sm:grid-cols-[8rem_minmax(0,1fr)_minmax(0,1fr)]">
      <h3 className="text-sm font-medium">{label}</h3>
      <p className="text-sm">
        <span className="text-muted sm:hidden">Rome. </span>
        {a}
      </p>
      <p className="text-sm">
        <span className="text-muted sm:hidden">London. </span>
        {b}
      </p>
    </li>
  );
}
