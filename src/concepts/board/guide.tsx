"use client";

import Link from "next/link";
import { useState, type ReactNode } from "react";
import type { Destination } from "@/lib/types";
import { TRAVELER_TYPE_LABELS } from "@/lib/types";
import {
  GUIDE_TABS,
  bestMonthNames,
  budgetTiers,
  city,
  presentationSummary,
  dayChoices,
  hoodPrice,
  monthRows,
  placePrice,
  placesIn,
  seasonBlurbs,
  type GuideTab,
  type PlaceSlug,
} from "@/concepts/shared/facts";
import { conceptPaths } from "@/concepts/shared/paths";
import { useDraft, type BudgetTier } from "@/concepts/board/draft";

const paths = conceptPaths(3);

type DecisionKey = "when" | "days" | "stay" | "budget" | "doing";

export function BoardGuide({ place, tab }: { place: PlaceSlug; tab: GuideTab }) {
  const d = city(place);
  const { draft, update, toggleDoing } = useDraft();
  const here = draft.place === place ? draft : { ...draft, place, stay: undefined, doing: [] };
  const forced = tabFocus(tab);
  const [opened, setOpened] = useState<DecisionKey | null>(forced);
  const open = opened ?? firstOpen(here);

  function settle(patch: { when?: string; days?: string; stay?: string; budget?: BudgetTier }) {
    update({ place, ...patch });
    setOpened(null);
  }

  return (
    <article className="space-y-6">
      <p className="text-sm text-muted">
        <Link href={paths.home} className="underline">Home</Link>
        {" / "}
        <Link href={place === "rome" ? paths.italy : paths.home} className="underline">
          {place === "rome" ? "Italy" : "Guides"}
        </Link>
        {" / "}
        {d.name}
      </p>
      <header className="space-y-2">
        <h1 className="text-4xl leading-tight">
          <span className="font-serif">{d.name}.</span> {tab === "" ? "Settle the trip." : heading(tab)}
        </h1>
        <p className="max-w-xl text-muted">{presentationSummary(d)}</p>
      </header>

      <nav aria-label={`${d.name} decisions`} className="flex flex-wrap gap-2">
        {GUIDE_TABS.map((item) => {
          const active = item.key === tab;
          return (
            <Link
              key={item.label}
              href={paths.place(place, item.key)}
              aria-current={active ? "page" : undefined}
              className={`rounded-full px-3 py-2 text-sm ${active ? "bg-ink text-white" : "border border-line bg-card"}`}
            >
              {item.label}
            </Link>
          );
        })}
      </nav>

      <div className="space-y-3">
        <Decision
          index="01"
          title="When to go"
          settled={here.when}
          open={open === "when"}
          onOpen={() => setOpened("when")}
          href={paths.place(place, "when-to-go")}
        >
          <WhenBody d={d} value={here.when} onPick={(when) => settle({ when })} />
        </Decision>
        <Decision
          index="02"
          title="How long"
          settled={here.days}
          open={open === "days"}
          onOpen={() => setOpened("days")}
        >
          <p className="text-sm text-muted">The guide suggests {d.daysNeeded ?? "a few days"}.</p>
          <div className="mt-3 flex flex-wrap gap-2">
            {dayChoices(d).map((days) => (
              <Choice key={days} pressed={here.days === days} onClick={() => settle({ days })}>
                {days}
              </Choice>
            ))}
          </div>
        </Decision>
        <Decision
          index="03"
          title="Where to stay"
          settled={here.stay}
          open={open === "stay"}
          onOpen={() => setOpened("stay")}
          href={paths.place(place, "where-to-stay")}
        >
          <StayBody d={d} place={place} value={here.stay} onPick={(stay) => settle({ stay })} />
        </Decision>
        <Decision
          index="04"
          title="Budget"
          settled={here.budget ? `${here.budget} tier` : undefined}
          open={open === "budget"}
          onOpen={() => setOpened("budget")}
        >
          <p className="text-sm text-muted">Sample prices, per person per day, in local currency. Not for booking.</p>
          <ul className="mt-3 grid gap-2">
            {budgetTiers(d).map((tier) => (
              <li key={tier.tier}>
                <button
                  type="button"
                  aria-pressed={here.budget === tier.tier}
                  onClick={() => settle({ budget: tier.tier })}
                  className={`w-full rounded-2xl border px-3 py-3 text-left ${here.budget === tier.tier ? "border-sea bg-sea-soft" : "border-line bg-paper"}`}
                >
                  <span className="flex flex-wrap items-baseline justify-between gap-2">
                    <span className="font-medium">{tier.tier}</span>
                    <span className="text-sm tabular-nums">{tier.label}</span>
                  </span>
                  <span className="mt-1 block text-sm text-muted">
                    Stay {tier.stay}, food {tier.food}, transport {tier.transport}, activities {tier.activities}
                  </span>
                </button>
              </li>
            ))}
          </ul>
        </Decision>
        <Decision
          index="05"
          title="What to do"
          settled={here.doing.length ? here.doing.join(", ") : undefined}
          open={open === "doing"}
          onOpen={() => setOpened("doing")}
          href={paths.place(place, "things-to-do")}
        >
          <DoBody
            d={d}
            place={place}
            doing={here.doing}
            onToggle={(name) => toggleDoing(place, name)}
          />
        </Decision>
      </div>
      <p className="text-sm text-muted">Last checked {d.lastVerified}. Sample figures.</p>
    </article>
  );
}

function tabFocus(tab: GuideTab): DecisionKey | null {
  if (tab === "when-to-go") return "when";
  if (tab === "where-to-stay") return "stay";
  if (tab === "things-to-do") return "doing";
  return null;
}

function heading(tab: GuideTab) {
  if (tab === "when-to-go") return "When to go.";
  if (tab === "where-to-stay") return "Where to stay.";
  if (tab === "things-to-do") return "What to do.";
  return "";
}

function firstOpen(draft: { when?: string; days?: string; stay?: string; budget?: string; doing: string[] }): DecisionKey {
  if (!draft.when) return "when";
  if (!draft.days) return "days";
  if (!draft.stay) return "stay";
  if (!draft.budget) return "budget";
  if (!draft.doing.length) return "doing";
  return "when";
}

function Decision({
  index,
  title,
  settled,
  open,
  onOpen,
  href,
  children,
}: {
  index: string;
  title: string;
  settled?: string;
  open: boolean;
  onOpen: () => void;
  href?: string;
  children: ReactNode;
}) {
  return (
    <section className={`rounded-3xl border bg-card p-4 ${settled && !open ? "border-sea" : "border-line"}`}>
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h2 className="text-xl">
          <span className="mr-2 text-sm text-muted tabular-nums">{index}</span>
          {title}
        </h2>
        <span className={`text-xs tracking-wide uppercase ${settled ? "text-sea" : "text-muted"}`}>
          {settled ? "Settled" : "Open"}
        </span>
      </div>
      {open ? (
        <div className="mt-3">{children}</div>
      ) : (
        <div className="mt-2 flex flex-wrap items-center justify-between gap-2">
          <p className="min-w-0 text-sm">{settled ?? "Not settled"}</p>
          <span className="flex gap-3 text-sm">
            <button type="button" onClick={onOpen} className="text-sea underline">
              {settled ? "Change" : "Decide"}
            </button>
            {href && (
              <Link href={href} className="text-muted underline">
                Full page
              </Link>
            )}
          </span>
        </div>
      )}
    </section>
  );
}

function Choice({ pressed, onClick, children }: { pressed: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      type="button"
      aria-pressed={pressed}
      onClick={onClick}
      className={`rounded-full px-3 py-2 text-sm ${pressed ? "bg-sea text-white" : "border border-line bg-paper"}`}
    >
      {children}
    </button>
  );
}

function WhenBody({ d, value, onPick }: { d: Destination; value?: string; onPick: (month: string) => void }) {
  const best = bestMonthNames(d);
  const rest = monthRows(d).filter((month) => month.rating < 4);
  const seasons = seasonBlurbs(d);
  return (
    <div className="space-y-3">
      <p className="text-sm">
        Easier months in this sample rate 4 or 5. {seasons.map((season) => season.text).join(" ")}
      </p>
      <div className="flex flex-wrap gap-2">
        {best.map((month) => (
          <Choice key={month.name} pressed={value === month.name} onClick={() => onPick(month.name)}>
            {month.name}
            <span className="block text-xs opacity-80">{month.highF}°F · rating {month.rating}</span>
          </Choice>
        ))}
      </div>
      <details className="text-sm">
        <summary className="cursor-pointer text-muted">Other months</summary>
        <div className="mt-2 flex flex-wrap gap-2">
          {rest.map((month) => (
            <Choice key={month.name} pressed={value === month.name} onClick={() => onPick(month.name)}>
              {month.name}
            </Choice>
          ))}
        </div>
      </details>
    </div>
  );
}

function StayBody({
  d,
  place,
  value,
  onPick,
}: {
  d: Destination;
  place: PlaceSlug;
  value?: string;
  onPick: (stay: string) => void;
}) {
  return (
    <div className="space-y-3">
      {d.gettingAround && <p className="text-sm">{d.gettingAround.summary}</p>}
      {d.gettingAround?.car && <p className="text-sm text-muted">{d.gettingAround.car}</p>}
      {place === "rome" && (
        <p className="text-sm text-muted">
          A sample Riva advisor, and Riva sells trips here, suggests Monti. Sample note, not a booking.
        </p>
      )}
      <ul className="grid gap-2">
        {(d.neighborhoods ?? []).map((hood) => (
          <li key={hood.name}>
            <button
              type="button"
              aria-pressed={value === hood.name}
              onClick={() => onPick(hood.name)}
              className={`w-full rounded-2xl border px-3 py-3 text-left ${value === hood.name ? "border-sea bg-sea-soft" : "border-line"}`}
            >
              <span className="flex flex-wrap items-baseline justify-between gap-2">
                <span className="font-medium">{hood.name}</span>
                <span className="text-sm text-muted">{hoodPrice(hood)}</span>
              </span>
              <span className="mt-1 block text-sm">{hood.vibe}</span>
              <span className="mt-1 block text-sm text-muted">
                {hood.pros} {hood.cons} Suits {hood.bestFor.map((t) => TRAVELER_TYPE_LABELS[t].toLowerCase()).join(", ")}.
              </span>
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}

function DoBody({
  d,
  place,
  doing,
  onToggle,
}: {
  d: Destination;
  place: PlaceSlug;
  doing: string[];
  onToggle: (name: string) => void;
}) {
  const items = placesIn(place).filter((item) => item.tier !== "interest");
  return (
    <div className="space-y-3">
      <p className="text-sm text-muted">Choose the ones to hold in the draft. You can change them later.</p>
      <ul className="grid gap-2">
        {items.map((item) => {
          const on = doing.includes(item.name);
          return (
            <li key={item.id}>
              <button
                type="button"
                aria-pressed={on}
                onClick={() => onToggle(item.name)}
                className={`w-full rounded-2xl border px-3 py-3 text-left ${on ? "border-sea bg-sea-soft" : "border-line"}`}
              >
                <span className="flex flex-wrap items-baseline justify-between gap-2">
                  <span className="font-medium">{item.name}</span>
                  <span className="text-sm text-muted">{on ? "In the draft" : placePrice(item)}</span>
                </span>
                <span className="mt-1 block text-sm">{item.description}</span>
                <span className="mt-1 block text-sm text-muted">
                  {item.why} {item.timeNeeded}
                  {item.bookAhead ? `. Book ahead: ${item.bookAhead}` : ""}
                </span>
              </button>
            </li>
          );
        })}
      </ul>
      {d.food && <p className="text-sm text-muted">Food stays loose: {d.food.dishes.map((dish) => dish.name).join(", ")}.</p>}
    </div>
  );
}
