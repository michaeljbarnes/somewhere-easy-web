"use client";

import Link from "next/link";
import type { Destination, Neighborhood, Place } from "@/lib/types";
import { TRAVELER_TYPE_LABELS } from "@/lib/types";
import {
  GUIDE_TABS,
  bestMonths,
  dayChoices,
  easeParts,
  flightSpan,
  hoodPrice,
  itineraryLine,
  midBudget,
  monthRows,
  placePrice,
  placesIn,
  type GuideTab,
  type PlaceSlug,
} from "@/concepts/shared/facts";
import { conceptPaths } from "@/concepts/shared/paths";
import { Gauge, Meter } from "@/concepts/dial/gauge";
import { useDial } from "@/concepts/dial/profile";
import { easeForYou, forYouNote } from "@/concepts/dial/score";
import { city } from "@/concepts/shared/facts";

const paths = conceptPaths(1);

export function DialGuide({ place, tab }: { place: PlaceSlug; tab: GuideTab }) {
  const { profile } = useDial();
  const d = city(place);
  const ease = easeForYou(d, profile);
  const note = forYouNote(d, profile);

  return (
    <article className="space-y-8">
      <p className="text-sm text-muted">
        <Link href={paths.home} className="underline">
          Home
        </Link>
        {" / "}
        <Link href={paths.italy} className="underline">
          {place === "rome" ? "Italy" : "United Kingdom"}
        </Link>
        {" / "}
        {d.name}
      </p>

      <header className="grid gap-4 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-end">
        <div className="min-w-0 space-y-3">
          <h1 className="font-serif text-4xl leading-tight sm:text-5xl">{d.name}</h1>
          <p className="text-lg">{d.summary}</p>
          <p className="text-sm text-muted">{note}</p>
        </div>
        {ease !== null && d.ease && (
          <div className="sm:text-right">
            <Gauge
              value={ease}
              label={`${d.name} ease for you ${ease} of 5. Overall ease ${d.ease.overall} of 5.`}
            />
            <p className="text-sm text-muted">Overall {d.ease.overall} of 5</p>
          </div>
        )}
      </header>

      <nav aria-label={`${d.name} guide`} className="flex flex-wrap gap-2">
        {GUIDE_TABS.map((item) => {
          const active = item.key === tab;
          return (
            <Link
              key={item.label}
              href={paths.place(place, item.key)}
              aria-current={active ? "page" : undefined}
              className={`rounded-full px-3 py-2 text-sm ${active ? "bg-sea text-white" : "border border-line bg-card"}`}
            >
              {item.label}
            </Link>
          );
        })}
      </nav>

      {tab === "" && <Overview d={d} />}
      {tab === "when-to-go" && <When d={d} />}
      {tab === "where-to-stay" && <Stay d={d} place={place} />}
      {tab === "things-to-do" && <Do d={d} place={place} />}

      <aside className="rounded-3xl border border-line bg-card p-5">
        <h2 className="font-serif text-2xl">Chat about {d.name}</h2>
        <p className="mt-2 text-sm text-muted">
          The planner already has your ease setting. The first conversation on this device is free.
        </p>
        <Link href={paths.chat(place)} className="mt-4 inline-block rounded-full bg-sea px-4 py-2.5 text-sm font-medium text-white">
          Open the planner
        </Link>
      </aside>
      <p className="text-sm text-muted">Last checked {d.lastVerified}. Sample figures.</p>
    </article>
  );
}

function Overview({ d }: { d: Destination }) {
  const budget = midBudget(d);
  const parts = easeParts(d);
  const plan = itineraryLine(d);
  return (
    <div className="space-y-10">
      <section className="space-y-3">
        <h2 className="font-serif text-2xl">The reading</h2>
        <dl className="grid gap-3 sm:grid-cols-2">
          <Fact term="Best months" detail={bestMonths(d)} />
          <Fact term="Days" detail={d.daysNeeded ?? "A long weekend, at least"} />
          <Fact term="Sample mid budget" detail={budget ? budget.label : "Not listed"} />
          <Fact term="Flights" detail={flightSpan(d) ?? "See the guide for routes"} />
        </dl>
        {d.gettingThere?.entryRules && (
          <p className="text-sm text-muted">
            {d.gettingThere.entryRules.summary}{" "}
            <a className="text-sea underline" href={d.gettingThere.entryRules.url} target="_blank" rel="noreferrer">
              Official page
            </a>
            , as of {d.gettingThere.entryRules.asOf}.
          </p>
        )}
      </section>

      <section className="space-y-3">
        <h2 className="font-serif text-2xl">Why go</h2>
        <ul className="space-y-2">
          {d.whyGo.map((reason) => (
            <li key={reason} className="border-t border-line py-3">
              {reason}
            </li>
          ))}
        </ul>
      </section>

      {parts.length > 0 && (
        <section className="space-y-2">
          <h2 className="font-serif text-2xl">Where the effort is</h2>
          <ul className="divide-y divide-line border-y border-line">
            {parts.map((part) => (
              <li key={part.key} className="grid gap-2 py-3 sm:grid-cols-[9rem_minmax(0,1fr)]">
                <div>
                  <h3 className="text-base font-medium">{part.label}</h3>
                  <p className="text-sm tabular-nums text-muted">{part.score} / 5</p>
                  <Meter value={part.score} label={`${part.label} ${part.score} of 5`} />
                </div>
                <p className="text-sm">{part.note}</p>
              </li>
            ))}
          </ul>
        </section>
      )}

      {d.notForNote && (
        <p className="rounded-2xl bg-sun-soft px-4 py-3 text-sm">
          <span className="font-medium">Harder for some trips.</span> {d.notForNote}
        </p>
      )}

      {plan && (
        <section className="space-y-2">
          <h2 className="font-serif text-2xl">A sample shape</h2>
          <p>{plan}</p>
          <p className="text-sm text-muted">Days you might choose: {dayChoices(d).join(", ")}.</p>
        </section>
      )}

      <p className="text-sm">
        <Link href={paths.compare} className="text-sea underline">
          Compare {d.name === "Rome" ? "Rome and London" : `${d.name} and Rome`}
        </Link>
      </p>
      </div>
  );
}

function Fact({ term, detail }: { term: string; detail: string }) {
  return (
    <div className="rounded-2xl border border-line bg-card px-4 py-3">
      <dt className="text-xs tracking-wide text-muted uppercase">{term}</dt>
      <dd className="mt-1">{detail}</dd>
    </div>
  );
}

function When({ d }: { d: Destination }) {
  const rows = monthRows(d);
  return (
    <section className="space-y-4">
      <h2 className="font-serif text-3xl">When to go</h2>
      <p className="text-muted">
        The best stretch in this sample is {bestMonths(d)}. Ratings mix weather, crowds and prices. Temperatures are
        typical highs and lows.
      </p>
      <ol className="space-y-3">
        {rows.map((month) => (
          <li key={month.name} className="rounded-2xl border border-line bg-card px-4 py-3">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <h3 className="font-serif text-xl">{month.name}</h3>
              <span className="text-sm tabular-nums text-muted">{month.rating} / 5</span>
            </div>
            <Meter value={month.rating} label={`${month.name} rating ${month.rating} of 5`} />
            <p className="mt-2 text-sm">
              {month.highF}°F high, {month.lowF}°F low ({month.highC}° / {month.lowC}°C). About {month.rainDays} rain
              days. Crowds {month.crowds} of 5, prices {month.prices} of 5.
            </p>
            {month.note && <p className="mt-1 text-sm text-muted">{month.note}</p>}
          </li>
        ))}
      </ol>
    </section>
  );
}

function Stay({ d, place }: { d: Destination; place: PlaceSlug }) {
  const hoods = [...(d.neighborhoods ?? [])].sort((a, b) => stayRank(a, place) - stayRank(b, place));
  return (
    <section className="space-y-4">
      <h2 className="font-serif text-3xl">Where to stay</h2>
      {d.gettingAround && <p>{d.gettingAround.summary}</p>}
      {d.gettingAround?.car && <p className="text-sm text-muted">{d.gettingAround.car}</p>}
      {place === "rome" && (
        <p className="text-sm text-muted">
          A sample Riva advisor, and Riva sells trips here, suggests a base in Monti. That is a sample note, not a
          booking.
        </p>
      )}
      <ul className="space-y-3">
        {hoods.map((hood) => (
          <li key={hood.name} className="rounded-2xl border border-line bg-card px-4 py-4">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <h3 className="font-serif text-xl">{hood.name}</h3>
              <span className="text-sm text-muted">{hoodPrice(hood)} prices</span>
            </div>
            <p className="mt-1">{hood.vibe}</p>
            <p className="mt-2 text-sm">{hood.pros}</p>
            <p className="text-sm text-muted">{hood.cons}</p>
            <p className="mt-2 text-sm">
              Often suits {hood.bestFor.map((t) => TRAVELER_TYPE_LABELS[t].toLowerCase()).join(", ")}.
            </p>
          </li>
        ))}
      </ul>
    </section>
  );
}

function stayRank(hood: Neighborhood, place: PlaceSlug) {
  if (place === "rome" && hood.name === "Monti") return 0;
  return hood.priceLevel;
}

function Do({ d, place }: { d: Destination; place: PlaceSlug }) {
  const groups: { title: string; tier: Place["tier"] }[] = [
    { title: "Worth planning around", tier: "must-see" },
    { title: "If you have the time", tier: "worth-it" },
    { title: "When the rest is settled", tier: "interest" },
  ];
  const all = placesIn(place);
  return (
    <section className="space-y-6">
      <h2 className="font-serif text-3xl">Things to do</h2>
      <p className="text-muted">
        Book-ahead notes are the effort. Prices below are sample levels, not live tickets.
      </p>
      {groups.map((group) => {
        const items = all.filter((p) => p.tier === group.tier);
        if (!items.length) return null;
        return (
          <div key={group.tier} className="space-y-3">
            <h3 className="font-serif text-2xl">{group.title}</h3>
            <ul className="space-y-3">
              {items.map((p) => (
                <li key={p.id} className="rounded-2xl border border-line bg-card px-4 py-4">
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <h4 className="font-serif text-xl">{p.name}</h4>
                    <span className="text-sm text-muted">{placePrice(p)}</span>
                  </div>
                  <p className="mt-1 text-sm">{p.description}</p>
                  <p className="mt-1 text-sm text-muted">{p.why}</p>
                  <p className="mt-2 text-sm">
                    {p.timeNeeded}
                    {p.neighborhood ? ` · ${p.neighborhood}` : ""}
                    {p.bookAhead ? ` · Book ahead: ${p.bookAhead}` : ""}
                    {p.stepFree ? " · Step-free" : ""}
                    {p.kidFriendly ? " · Good with kids" : ""}
                  </p>
                </li>
              ))}
            </ul>
          </div>
        );
      })}
      {d.food && (
        <p className="text-sm text-muted">
          Eating: {d.food.dishes.map((dish) => dish.name).join(", ")}. {d.food.tips}
        </p>
      )}
    </section>
  );
}
