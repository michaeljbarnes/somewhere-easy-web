import Link from "next/link";
import type { ReactNode } from "react";
import type { Destination, Scores, TabKey } from "@/lib/types";
import { RATING_CATEGORIES, RATING_LABELS } from "@/lib/types";
import { placesFor } from "../../_shared/content";
import { reviewMonth } from "../../_shared/data";
import {
  checkedOn,
  currencyName,
  dayCosts,
  dayTrips,
  eventsByMonth,
  firstPlan,
  flights,
  hoodCost,
  hoursText,
  monthRows,
  placeFacts,
  placeKind,
  price,
  priceText,
  seasons,
  sightGroups,
  travelerLabel,
} from "../../_shared/editorial";
import { cGuide } from "../../_shared/paths";
import { CreditList, Pic } from "../../_shared/Pic";
import { dishPhoto, hoodPhoto, placePhoto } from "../../_shared/photos";
import { Figure, label, link, prose } from "./kit";

// The body of each chapter. Every one is set the same way a magazine sets a
// service piece: a heading, a short paragraph, then the list or table you came for.

const h2 = "font-s-display text-[clamp(1.6rem,5.5vw,2.1rem)] leading-[1.1] font-medium tracking-[-0.01em] text-balance";
const h3 = "font-s-display text-[1.45rem] leading-[1.15] font-medium";
const small = "font-s-label text-[13px] leading-snug text-s-soft";
const dt = "font-s-label text-[11px] font-semibold tracking-[0.12em] text-s-soft uppercase";

function Part({ title, children, intro }: { title: string; children: ReactNode; intro?: string }) {
  return (
    <section className="mt-12 first:mt-0">
      <h2 className={h2}>{title}</h2>
      {intro && <p className={`${prose} mt-3`}>{intro}</p>}
      <div className="mt-5">{children}</div>
    </section>
  );
}

function WhenToGo({ d }: { d: Destination }) {
  return (
    <>
      <div>
        {seasons(d).map((s) => (
          <section key={s.name} className="border-t border-s-rule py-6 first:border-t-0 first:pt-0">
            <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
              <h2 className="font-s-display text-[2.25rem] leading-none font-medium tracking-[-0.01em]">{s.name}</h2>
              <p className={`${label} ${s.weight === 3 ? "text-(--accent)" : "text-s-soft"}`}>{s.verdict}</p>
            </div>
            <p className={`${label} mt-1.5 text-s-soft`}>{s.span}</p>
            <p className={`${prose} mt-3`}>
              {s.temps}. {s.line}
            </p>
            {s.notes.length > 0 && (
              <ul className={`${prose} mt-2`}>
                {s.notes.map((n) => (
                  <li key={n.month}>
                    <span className="font-semibold">{n.month}.</span> {n.note}.
                  </li>
                ))}
              </ul>
            )}
            {s.events.length > 0 && (
              <p className={`${small} mt-3`}>
                <span className="font-semibold text-s-ink">On the calendar:</span> {s.events.map((e) => e.name).join(" · ")}
              </p>
            )}
          </section>
        ))}
      </div>
      <Part title="Month by month" intro="Average highs and lows, and how busy and pricey each month runs.">
        <table className="w-full border-collapse font-s-label text-[13px] leading-tight sm:text-[14px]">
          <caption className="sr-only">{d.name} by month: temperatures, rainy days, crowds and prices</caption>
          <thead>
            <tr className="border-y border-s-ink text-left text-[11px] tracking-[0.08em] uppercase">
              <th scope="col" className="py-2 pr-2 font-semibold">
                Month
              </th>
              <th scope="col" className="px-1 py-2 font-semibold">
                High / low
              </th>
              <th scope="col" className="px-1 py-2 font-semibold">
                Rain
              </th>
              <th scope="col" className="px-1 py-2 font-semibold">
                Crowds
              </th>
              <th scope="col" className="py-2 pl-1 font-semibold">
                Prices
              </th>
            </tr>
          </thead>
          <tbody>
            {monthRows(d).map((m) => (
              <tr key={m.i} className="border-b border-s-rule align-top">
                <th scope="row" className="py-2 pr-2 text-left font-semibold">
                  <span className="sm:hidden">{m.short}</span>
                  <span className="hidden sm:inline">{m.long}</span>
                  {m.best && <span className="block text-[10px] tracking-[0.1em] text-(--accent) uppercase">Best</span>}
                </th>
                <td className="px-1 py-2 tabular-nums">
                  {m.hiF}° / {m.loF}°F
                </td>
                <td className="px-1 py-2 tabular-nums">
                  {m.rain}
                  <span className="sr-only sm:not-sr-only"> days</span>
                </td>
                <td className="px-1 py-2">{m.crowdWord}</td>
                <td className="py-2 pl-1">{m.priceWord}</td>
              </tr>
            ))}
          </tbody>
        </table>
        <p className={`${small} mt-3`}>Sample averages. Rain is the number of rainy days in the month.</p>
      </Part>
    </>
  );
}

function ThingsToDo({ d }: { d: Destination }) {
  const groups = sightGroups(d.slug);
  const plan = firstPlan(d);
  const trips = dayTrips(d);
  let n = 0;
  return (
    <>
      {groups.map((g) => (
        <Part key={g.tier} title={g.title} intro={g.note}>
          <ol>
            {g.places.map((p) => {
              n += 1;
              const photo = placePhoto(p.id);
              return (
                <li key={p.id} className={`grid gap-x-7 gap-y-4 border-t border-s-rule py-6 ${photo ? "sm:grid-cols-[minmax(0,1fr)_12rem]" : ""}`}>
                  <div>
                    <p className={`${label} text-s-soft`}>
                      <span className="text-(--accent)">{String(n).padStart(2, "0")}</span> · {placeKind(p)} · {p.neighborhood}
                    </p>
                    <h3 className={`${h3} mt-2`}>{p.name}</h3>
                    <p className={`${prose} mt-2`}>
                      {p.description} {p.why}
                    </p>
                    <p className={`${small} mt-3`}>{placeFacts(p).join(" · ")}</p>
                    {p.bookAhead && (
                      <p className="mt-1.5 font-s-label text-[13px] leading-snug font-semibold text-(--accent)">Book ahead: {p.bookAhead}</p>
                    )}
                  </div>
                  {photo && <Figure photo={photo} sizes="(min-width: 640px) 12rem, 100vw" max={960} shape="aspect-[3/2] sm:aspect-[4/5]" caption="" />}
                </li>
              );
            })}
          </ol>
        </Part>
      ))}
      {plan && (
        <Part title={`A first visit, in ${plan.days} days`} intro="One way to put the big sights in order, so you're not crossing the city twice.">
          <ol>
            {plan.plan.map((day, i) => (
              <li key={day.title} className="grid grid-cols-[3.5rem_minmax(0,1fr)] gap-x-4 border-t border-s-rule py-5">
                <p className="font-s-display text-[2.5rem] leading-none font-medium text-(--accent)">{i + 1}</p>
                <div>
                  <p className={`${label} text-s-soft`}>Day {i + 1}</p>
                  <h3 className={`${h3} mt-1`}>{day.title}</h3>
                  {day.notes && <p className={`${prose} mt-1.5`}>{day.notes}.</p>}
                  <p className={`${small} mt-2`}>{day.places.map((p) => p.name).join(" · ")}</p>
                </div>
              </li>
            ))}
          </ol>
        </Part>
      )}
      {trips.length > 0 && (
        <Part title="Day trips">
          <ul>
            {trips.map((t) => (
              <li key={t.name} className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1 border-t border-s-rule py-3.5">
                <p className="font-s-text text-[1.0625rem]">
                  {t.guide ? (
                    <Link href={cGuide(1, t.guide)} className={`${link} font-semibold`}>
                      {t.name}
                    </Link>
                  ) : (
                    <span className="font-semibold">{t.name}</span>
                  )}
                  <span className="text-s-soft"> · {t.how}</span>
                </p>
                <p className={small}>{t.travelTime} each way</p>
              </li>
            ))}
          </ul>
        </Part>
      )}
    </>
  );
}

function Events({ d }: { d: Destination }) {
  return (
    <Part title="The calendar">
      <ol>
        {eventsByMonth(d).map((e) => (
          <li key={e.name} className="grid gap-x-6 gap-y-1 border-t border-s-rule py-5 sm:grid-cols-[8rem_minmax(0,1fr)]">
            <p className={`${label} pt-1.5 text-(--accent)`}>{e.monthName}</p>
            <div>
              <h3 className={h3}>{e.name}</h3>
              <p className={`${prose} mt-1.5`}>{e.description}.</p>
            </div>
          </li>
        ))}
      </ol>
      <p className={`${small} mt-3`}>Dates move from year to year. Check the organizer&apos;s page before you plan around one.</p>
    </Part>
  );
}

function WhereToStay({ d }: { d: Destination }) {
  return (
    <Part title="The neighborhoods" intro="Where you sleep decides what your evenings look like. Here's each one, with the good and the catch.">
      <ul>
        {(d.neighborhoods ?? []).map((h) => {
          const photo = hoodPhoto(h.name);
          return (
            <li key={h.name} className={`grid gap-x-7 gap-y-4 border-t border-s-rule py-7 ${photo ? "sm:grid-cols-[13rem_minmax(0,1fr)]" : ""}`}>
              {photo && <Figure photo={photo} sizes="(min-width: 640px) 13rem, 100vw" max={960} shape="aspect-[3/2] sm:aspect-[4/5]" />}
              <div>
                <h3 className={h3}>{h.name}</h3>
                <p className="mt-1 font-s-text text-[1.125rem] leading-snug text-s-soft italic">{h.vibe}</p>
                <dl className="mt-4 grid gap-x-6 gap-y-3 font-s-text text-[1rem] leading-snug min-[420px]:grid-cols-2">
                  <div>
                    <dt className={dt}>The good</dt>
                    <dd className="mt-0.5">{h.pros}</dd>
                  </div>
                  <div>
                    <dt className={dt}>The catch</dt>
                    <dd className="mt-0.5">{h.cons}</dd>
                  </div>
                  <div>
                    <dt className={dt}>Suits</dt>
                    <dd className="mt-0.5">{h.bestFor.map(travelerLabel).join(", ")}</dd>
                  </div>
                  <div>
                    <dt className={dt}>Prices</dt>
                    <dd className="mt-0.5">{hoodCost(h)}</dd>
                  </div>
                </dl>
              </div>
            </li>
          );
        })}
      </ul>
    </Part>
  );
}

function Food({ d }: { d: Destination }) {
  const dishes = d.food?.dishes ?? [];
  const spots = placesFor(d.slug).filter((p) => p.tags.includes("food"));
  return (
    <>
      <Part title="What to order">
        <ul>
          {dishes.map((x) => {
            const photo = dishPhoto(x.name);
            return (
              <li key={x.name} className="grid grid-cols-[5.5rem_minmax(0,1fr)] items-center gap-x-5 border-t border-s-rule py-4 sm:grid-cols-[7rem_minmax(0,1fr)]">
                {photo ? <Pic photo={photo} sizes="7rem" max={330} className="aspect-square w-full" /> : <span aria-hidden className="aspect-square w-full bg-s-wash" />}
                <div>
                  <h3 className={h3}>{x.name}</h3>
                  <p className={`${prose} mt-1`}>{x.note}.</p>
                </div>
              </li>
            );
          })}
        </ul>
        <CreditList photos={dishes.map((x) => dishPhoto(x.name))} className={`${small} mt-3`} />
      </Part>
      {d.food && (
        <Part title="How eating works here">
          <p className={prose}>{d.food.tips}</p>
        </Part>
      )}
      {spots.length > 0 && (
        <Part title="Where to start">
          <ul>
            {spots.map((p) => (
              <li key={p.id} className="border-t border-s-rule py-4">
                <p className={`${label} text-s-soft`}>
                  {placeKind(p)} · {p.neighborhood}
                </p>
                <h3 className={`${h3} mt-1.5`}>{p.name}</h3>
                <p className={`${prose} mt-1`}>
                  {p.description} {p.why}
                </p>
              </li>
            ))}
          </ul>
        </Part>
      )}
    </>
  );
}

function GettingAround({ d }: { d: Destination }) {
  const g = d.gettingThere;
  const a = d.gettingAround;
  return (
    <>
      {g && (
        <Part title="Flying in" intro={`${g.airports.map((x) => `${x.name} (${x.code})`).join(" and ")}. Nonstop flight times from the US airports on our list:`}>
          <ul className="grid gap-x-8 font-s-text text-[1rem] min-[420px]:grid-cols-2">
            {flights(d).map((f) => (
              <li key={f.code} className="flex items-baseline justify-between gap-3 border-t border-s-rule py-2">
                <span>
                  {f.city} <span className="font-s-label text-[12px] text-s-soft">{f.code}</span>
                </span>
                <span className="tabular-nums">{hoursText(f.hours)}</span>
              </li>
            ))}
          </ul>
        </Part>
      )}
      {g && (
        <Part title="From the airport into town">
          <ul>
            {g.transfers.map((t) => (
              <li key={t.option} className="grid gap-x-6 gap-y-1 border-t border-s-rule py-4 sm:grid-cols-[minmax(0,1fr)_11rem]">
                <div>
                  <h3 className="font-s-text text-[1.125rem] leading-snug font-semibold">{t.option}</h3>
                  {t.notes && <p className={`${prose} mt-0.5 text-s-soft`}>{t.notes}.</p>}
                </div>
                <p className="font-s-label text-[14px] leading-snug sm:text-right">
                  About {t.minutes} minutes
                  <span className="block text-s-soft">{t.cost}</span>
                </p>
              </li>
            ))}
          </ul>
        </Part>
      )}
      {a && (
        <Part title="Getting around">
          <div className={`${prose} space-y-4`}>
            <p>{a.summary}</p>
            <p>
              <span className="font-semibold">By car.</span> {a.car}
            </p>
            {a.passes && (
              <p>
                <span className="font-semibold">Passes.</span> {a.passes}
              </p>
            )}
          </div>
        </Part>
      )}
      {g && (
        <Part title="Entry rules">
          <p className={prose}>{g.entryRules.summary}</p>
          <p className={`${small} mt-3`}>
            Checked {checkedOn(g.entryRules.asOf)}.{" "}
            <a href={g.entryRules.url} rel="noreferrer" className={link}>
              Read the official page
            </a>
          </p>
        </Part>
      )}
    </>
  );
}

function Costs({ d }: { d: Destination }) {
  return (
    <>
      <Part title={`A day in ${d.name}, per person`} intro="Four ways to do it. Each covers a place to stay, food, getting around and sights. Flights are extra.">
        <ul>
          {dayCosts(d).map((c) => (
            <li key={c.tier} className="grid gap-x-8 gap-y-3 border-t border-s-rule py-6 sm:grid-cols-[minmax(0,5fr)_minmax(0,6fr)]">
              <div>
                <h3 className={`${label} text-(--accent)`}>{c.name}</h3>
                <p className="mt-2 font-s-display text-[2.75rem] leading-none font-medium tabular-nums">{c.total.local}</p>
                {c.total.usd && <p className={`${small} mt-1.5`}>about {c.total.usd} a day</p>}
                <p className="mt-3 font-s-text text-[1rem] leading-snug text-s-soft">{c.note}</p>
              </div>
              <dl className="self-end font-s-text text-[1rem]">
                {c.parts.map((x) => (
                  <div key={x.label} className="flex items-baseline justify-between gap-3 border-b border-s-rule py-1.5">
                    <dt>{x.label}</dt>
                    <dd className="tabular-nums">{x.price.local}</dd>
                  </div>
                ))}
              </dl>
            </li>
          ))}
        </ul>
      </Part>
      {d.everydayPrices && (
        <Part title="Everyday prices">
          <dl className="font-s-text text-[1.0625rem]">
            {d.everydayPrices.map((x) => (
              <div key={x.item} className="flex items-baseline justify-between gap-4 border-t border-s-rule py-2.5">
                <dt>{x.item}</dt>
                <dd className="text-right tabular-nums">{priceText(price(d, x.price))}</dd>
              </div>
            ))}
          </dl>
          <p className={`${small} mt-3`}>Sample prices in {currencyName(d)}. Dollar figures use a sample exchange rate and are rounded.</p>
        </Part>
      )}
    </>
  );
}

function Safety({ d }: { d: Destination }) {
  const p = d.practical;
  const a = d.advisory;
  return (
    <>
      {a && (
        <Part title="The official advice">
          <p className={prose}>
            The US State Department has this at <span className="font-semibold">Level {a.level} of 4</span>: {a.summary}
          </p>
          <p className={`${small} mt-3`}>
            Checked {checkedOn(a.asOf)}.{" "}
            <a href={a.url} rel="noreferrer" className={link}>
              Read the full advisory
            </a>
          </p>
        </Part>
      )}
      {p && (
        <Part title="What to watch for">
          <div className={`${prose} space-y-4`}>
            <p>{p.safetyNotes}</p>
            <p>
              <span className="font-semibold">Common scams.</span> {p.scams}
            </p>
          </div>
        </Part>
      )}
      {p && (
        <Part title="Getting around with wheels or a stroller">
          <p className={prose}>{p.accessibility}</p>
          {d.notForNote && d.notFor.includes("limited-mobility") && <p className={`${prose} mt-4`}>{d.notForNote}</p>}
        </Part>
      )}
      {p && (
        <Part title="The practical bits">
          <dl className="grid gap-x-8 font-s-text text-[1rem] leading-snug sm:grid-cols-2">
            {(
              [
                ["In an emergency", p.emergency],
                ["Tap water", p.tapWater],
                ["Tipping", p.tipping],
                ["Language", p.languages],
                ["Plugs", p.plugs],
                ["Money", currencyName(d)],
              ] as const
            ).map(([k, v]) => (
              <div key={k} className="border-t border-s-rule py-3">
                <dt className={dt}>{k}</dt>
                <dd className="mt-1">{v}</dd>
              </div>
            ))}
          </dl>
        </Part>
      )}
    </>
  );
}

/** The category scores a reviewer gave, without the old "ease" one: we don't rate places by ease. */
const scoreList = (s: Scores) => RATING_CATEGORIES.filter((k) => k !== "ease" && s[k] !== undefined).map((k) => `${RATING_LABELS[k]} ${s[k]}`);

function Reviews({ d }: { d: Destination }) {
  return (
    <>
      <Part title="What the experts say">
        <ul>
          {(d.expertReviews ?? []).map((r) => (
            <li key={r.expert} className="border-t border-s-rule py-6">
              <blockquote className="font-s-display text-[1.5rem] leading-[1.25] font-medium text-balance">“{r.summary}”</blockquote>
              <p className="mt-3 font-s-text text-[1rem]">
                <span className="font-semibold">{r.expert}</span>, {r.role}
              </p>
              <p className={`${small} mt-2`}>
                <span className="font-semibold text-s-ink">{r.scores.overall} out of 5.</span>{" "}
                {r.kind === "estimated" ? "Our estimate, worked out from the expert's published review. It is not the expert's own rating." : "The expert's own rating."}{" "}
                {r.sourceUrl && (
                  <a href={r.sourceUrl} rel="noreferrer" className={link}>
                    Read the review
                  </a>
                )}
              </p>
              <p className={`${small} mt-1`}>{scoreList(r.scores).join(" · ")}</p>
            </li>
          ))}
        </ul>
      </Part>
      <Part title="What travelers say">
        <ul>
          {(d.travelerReviews ?? []).map((r, i) => (
            <li key={i} className="border-t border-s-rule py-6">
              <blockquote className={`${prose} italic`}>“{r.text}”</blockquote>
              <p className={`${small} mt-3`}>
                <span className="font-semibold text-s-ink">{r.author}</span> · {travelerLabel(r.travelerType)} · {r.tripDays} days in {reviewMonth(r.month)}
              </p>
              <p className={`${small} mt-1`}>
                {r.scores.overall} out of 5 · {r.verified ? "Trip verified" : "Trip not verified"} · {r.wouldReturn ? "Would go back" : "Wouldn't go back"}
              </p>
            </li>
          ))}
        </ul>
        <p className={`${small} mt-3`}>These reviews are samples written for the first build. Real ones will replace them.</p>
      </Part>
    </>
  );
}

export function ChapterBody({ d, tab }: { d: Destination; tab: TabKey }) {
  switch (tab) {
    case "when-to-go":
      return <WhenToGo d={d} />;
    case "things-to-do":
      return <ThingsToDo d={d} />;
    case "events":
      return <Events d={d} />;
    case "where-to-stay":
      return <WhereToStay d={d} />;
    case "food":
      return <Food d={d} />;
    case "getting-around":
      return <GettingAround d={d} />;
    case "costs":
      return <Costs d={d} />;
    case "safety":
      return <Safety d={d} />;
    case "reviews":
      return <Reviews d={d} />;
    default:
      return null;
  }
}
