import Link from "next/link";
import type { ReactNode } from "react";
import type { Destination, Scores, TabKey } from "@/lib/types";
import { RATING_CATEGORIES, RATING_LABELS } from "@/lib/types";
import { placesFor } from "../../_shared/content";
import { reviewMonth } from "../../_shared/data";
import {
  bestMonthNames,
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
import { MAPS } from "../../_shared/maps";
import { cGuide } from "../../_shared/paths";
import { CreditList, Pic } from "../../_shared/Pic";
import { dishPhoto, hoodPhoto, placePhoto } from "../../_shared/photos";
import { hand, link, Note, Print, prose, sheet, Stamp, type } from "./kit";
import { SketchMapFig } from "./Map";
import { CITY_MAP, hoodPins, numberedPlaces, placePins } from "./places";

// The body of each chapter. Every one has its own drawing: a temperature chart,
// a map with numbered pins, a route from the airport, a receipt, a menu card.

const h2 = "font-f-display text-[clamp(1.5rem,5.2vw,1.9rem)] leading-[1.08] font-bold tracking-[-0.015em] text-balance [font-stretch:88%]";
const h3 = "text-[1.3rem] leading-tight font-bold [font-stretch:88%]";
const small = "font-f-type text-[12.5px] leading-snug text-f-soft";
const dt = `${type} text-f-soft`;

/** A sheet of paper with a heading: one part of a chapter. */
function Part({ title, children, intro, className = "" }: { title: string; children: ReactNode; intro?: string; className?: string }) {
  return (
    <section className={`${sheet} mt-7 px-5 py-6 first:mt-0 sm:px-8 sm:py-8 ${className}`}>
      <h2 className={h2}>{title}</h2>
      {intro && <p className={`${prose} mt-2.5 max-w-[44rem]`}>{intro}</p>}
      <div className="mt-5">{children}</div>
    </section>
  );
}

/** A number in a circle, the same one the map uses. */
function Dot({ n, must }: { n: number; must?: boolean }) {
  return (
    <span className={`grid size-7 shrink-0 place-items-center rounded-full text-[13px] leading-none font-bold text-f-land ${must ? "bg-f-stamp" : "bg-f-ink"}`}>{n}</span>
  );
}

const hatch = "bg-[repeating-linear-gradient(135deg,var(--color-f-pencil)_0_1.5px,transparent_1.5px_6px)]";

/** The year as a chart: each month's bar runs from its average low to its average high. */
function YearChart({ d }: { d: Destination }) {
  const rows = monthRows(d);
  const top = Math.max(...rows.map((m) => m.hiF));
  const floor = Math.min(...rows.map((m) => m.loF)) - 6;
  const span = top - floor;
  return (
    <figure>
      <ol aria-label={`Average high and low temperatures in ${d.name}, by month`} className="grid h-56 grid-cols-12 gap-x-1 border-b-[1.5px] border-f-ink sm:h-64 sm:gap-x-2">
        {rows.map((m) => (
          <li key={m.i} className="relative">
            <span className="sr-only">
              {m.long}: high {m.hiF}°F, low {m.loF}°F{m.best ? ", one of the months we'd pick" : m.skip ? ", a month we'd skip" : ""}.
            </span>
            <span
              aria-hidden
              className={`absolute inset-x-0 border-[1.5px] border-f-ink ${m.best ? "bg-f-sun" : m.skip ? hatch : "bg-f-shoal"}`}
              style={{ bottom: `${((m.loF - floor) / span) * 86}%`, height: `${((m.hiF - m.loF) / span) * 86}%` }}
            >
              <span className="absolute inset-x-0 -top-[1.15rem] text-center text-[11px] leading-none font-bold tabular-nums sm:text-[13px]">{m.hiF}°</span>
              <span className="absolute inset-x-0 -bottom-[1.05rem] text-center text-[11px] leading-none text-f-soft tabular-nums sm:text-[13px]">{m.loF}°</span>
            </span>
          </li>
        ))}
      </ol>
      <ol aria-hidden className={`${type} mt-1.5 grid grid-cols-12 gap-x-1 text-center sm:gap-x-2`}>
        {rows.map((m) => (
          <li key={m.i} className={m.best ? "font-bold" : ""}>
            <span className="sm:hidden">{m.short[0]}</span>
            <span className="hidden sm:inline">{m.short}</span>
          </li>
        ))}
      </ol>
      <figcaption className={`${small} mt-4 flex flex-wrap items-center gap-x-5 gap-y-1.5`}>
        <span className="flex items-center gap-1.5">
          <span aria-hidden className="size-3.5 border-[1.5px] border-f-ink bg-f-sun" /> When we&apos;d go
        </span>
        <span className="flex items-center gap-1.5">
          <span aria-hidden className={`size-3.5 border-[1.5px] border-f-ink ${hatch}`} /> When we&apos;d skip
        </span>
        <span>Top of the bar: average high. Bottom: average low. °F.</span>
      </figcaption>
    </figure>
  );
}

function WhenToGo({ d }: { d: Destination }) {
  return (
    <>
      <Part title="The year at a glance">
        <YearChart d={d} />
        <Note className="mt-5">← {bestMonthNames(d)}: that&apos;s when we&apos;d go.</Note>
      </Part>
      <div className="mt-7 grid gap-5 sm:grid-cols-2">
        {seasons(d).map((s) => (
          <section key={s.name} className={`${sheet} px-5 py-5 sm:px-6`}>
            <div className="flex flex-wrap items-start justify-between gap-x-3 gap-y-2">
              <div>
                <h2 className="text-[1.9rem] leading-none font-extrabold tracking-[-0.01em] uppercase [font-stretch:75%]">{s.name}</h2>
                <p className={`${type} mt-1.5 text-f-soft`}>{s.span}</p>
              </div>
              <Stamp tone={s.weight === 3 ? "moss" : s.weight === 1 ? "stamp" : "ink"}>{s.verdict}</Stamp>
            </div>
            <p className="mt-3.5 text-[1.0625rem] leading-relaxed">
              {s.temps}. {s.line}
            </p>
            {s.notes.length > 0 && (
              <ul className={`${hand} mt-3 space-y-1 text-[1rem] text-f-stamp`}>
                {s.notes.map((n) => (
                  <li key={n.month}>
                    {n.month}: {n.note}.
                  </li>
                ))}
              </ul>
            )}
            {s.events.length > 0 && (
              <p className={`${small} mt-3.5 border-t border-dashed border-f-pencil pt-3`}>
                <span className="font-bold text-f-ink">On the calendar:</span> {s.events.map((e) => e.name).join(" · ")}
              </p>
            )}
          </section>
        ))}
      </div>
      <Part title="Month by month" intro="Average highs and lows, and how busy and pricey each month runs.">
        <table className="w-full border-collapse font-f-type text-[12.5px] leading-tight sm:text-[14px]">
          <caption className="sr-only">{d.name} by month: temperatures, rainy days, crowds and prices</caption>
          <thead>
            <tr className="border-y-[1.5px] border-f-ink text-left text-[11px] tracking-[0.06em] uppercase">
              <th scope="col" className="py-2 pr-2 font-bold">
                Month
              </th>
              <th scope="col" className="px-1 py-2 font-bold">
                High / low
              </th>
              <th scope="col" className="px-1 py-2 font-bold">
                Rain
              </th>
              <th scope="col" className="px-1 py-2 font-bold">
                Crowds
              </th>
              <th scope="col" className="py-2 pl-1 font-bold">
                Prices
              </th>
            </tr>
          </thead>
          <tbody>
            {monthRows(d).map((m) => (
              <tr key={m.i} className="border-b border-dashed border-f-pencil align-top">
                <th scope="row" className="py-2 pr-2 text-left font-bold">
                  <span className={m.best ? "f-mark" : ""}>
                    <span className="sm:hidden">{m.short}</span>
                    <span className="hidden sm:inline">{m.long}</span>
                  </span>
                  {m.best && <span className="sr-only"> (a month we&apos;d pick)</span>}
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
        <p className={`${small} mt-3`}>Sample averages. Rain is the number of rainy days in the month. Highlighted months are the ones we&apos;d pick.</p>
      </Part>
    </>
  );
}

function ThingsToDo({ d }: { d: Destination }) {
  const all = numberedPlaces(d.slug);
  const numberOf = new Map(all.map((x) => [x.p.id, x]));
  const groups = sightGroups(d.slug);
  const plan = firstPlan(d);
  const trips = dayTrips(d);
  const hasMap = Boolean(MAPS[d.slug]);
  return (
    <>
      <div className={hasMap ? "lg:grid lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:items-start lg:gap-x-9" : ""}>
        {hasMap && (
          <SketchMapFig
            id={d.slug}
            pins={placePins(all)}
            {...CITY_MAP[d.slug]}
            alt={`Sketch map of ${d.name} with ${all.length} numbered pins. The list that follows names each one.`}
            caption="Red pins are the ones not to miss. The numbers match the list."
            className="mb-7 lg:sticky lg:top-4 lg:mb-0"
          />
        )}
        <div>
          {groups.map((g) => (
            <Part key={g.tier} title={g.title} intro={g.note}>
              <ol>
                {g.places.map((p) => {
                  const { n, must } = numberOf.get(p.id)!;
                  const photo = placePhoto(p.id);
                  return (
                    <li key={p.id} id={p.id} className="flow-root scroll-mt-4 border-t border-dashed border-f-pencil py-5 first:border-t-0 first:pt-0 last:pb-0">
                      {photo && (
                        <div className="float-right mb-2 ml-4 w-[38%] max-w-[10.5rem] rotate-1 border border-f-ink/25 bg-f-land p-1">
                          <Pic photo={photo} sizes="10.5rem" max={500} className="aspect-[4/3] w-full" />
                        </div>
                      )}
                      <p className={`${type} flex items-center gap-2 text-f-soft`}>
                        <Dot n={n} must={must} />
                        <span>
                          {placeKind(p)} · {p.neighborhood}
                        </span>
                      </p>
                      <h3 className={`${h3} mt-2`}>{p.name}</h3>
                      <p className={`${prose} mt-1.5`}>
                        {p.description} {p.why}
                      </p>
                      <p className={`${small} mt-2.5 clear-right`}>{placeFacts(p).join(" · ")}</p>
                      {p.bookAhead && (
                        <p className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1.5">
                          <Stamp>Book ahead</Stamp>
                          <span className={`${hand} text-[1rem] text-f-stamp`}>{p.bookAhead}</span>
                        </p>
                      )}
                    </li>
                  );
                })}
              </ol>
              <CreditList photos={g.places.map((p) => placePhoto(p.id))} className={`${small} mt-4`} />
            </Part>
          ))}
        </div>
      </div>
      {plan && (
        <Part title={`A first visit, in ${plan.days} days`} intro="One way to put the big sights in order, so you're not crossing the city twice.">
          <ol className="grid gap-x-8 gap-y-6 md:grid-cols-3">
            {plan.plan.map((day, i) => (
              <li key={day.title} className="border-t-[1.5px] border-f-ink pt-3">
                <p className={`${hand} text-[1.5rem] leading-none font-semibold text-f-stamp`}>Day {i + 1}</p>
                <h3 className={`${h3} mt-2`}>{day.title}</h3>
                {day.notes && <p className="mt-1.5 text-[1rem] leading-relaxed">{day.notes}.</p>}
                <ol className="mt-3 space-y-1.5">
                  {day.places.map((p) => {
                    const x = numberOf.get(p.id);
                    return (
                      <li key={p.id} className="flex items-center gap-2 text-[0.95rem] leading-snug">
                        {x && <Dot n={x.n} must={x.must} />}
                        <a href={`#${p.id}`} className={link}>
                          {p.name}
                        </a>
                      </li>
                    );
                  })}
                </ol>
              </li>
            ))}
          </ol>
        </Part>
      )}
      {trips.length > 0 && (
        <Part title="Day trips">
          <ul>
            {trips.map((t) => (
              <li key={t.name} className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1 border-t border-dashed border-f-pencil py-3 first:border-t-0 first:pt-0">
                <p className="text-[1.0625rem]">
                  {t.guide ? (
                    <Link href={cGuide(2, t.guide)} className={`${link} font-bold`}>
                      {t.name}
                    </Link>
                  ) : (
                    <span className="font-bold">{t.name}</span>
                  )}
                  <span className="text-f-soft"> · {t.how}</span>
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
  const list = eventsByMonth(d);
  const rows = monthRows(d);
  return (
    <Part title="The calendar">
      <ol aria-hidden className="grid grid-cols-6 gap-1.5 sm:grid-cols-12">
        {rows.map((m) => {
          const count = list.filter((e) => e.month === m.i + 1).length;
          return (
            <li key={m.i} className={`border-[1.5px] border-f-ink px-1 pt-1.5 pb-2 text-center ${count ? "bg-f-sun" : ""}`}>
              <span className={`${type} block ${count ? "font-bold" : "text-f-soft"}`}>{m.short}</span>
              <span className="mt-1 flex h-2 justify-center gap-1">
                {Array.from({ length: count }, (_, i) => (
                  <span key={i} className="size-2 rounded-full bg-f-ink" />
                ))}
              </span>
            </li>
          );
        })}
      </ol>
      <ol className="mt-6">
        {list.map((e) => (
          <li key={e.name} className="grid gap-x-6 gap-y-1 border-t border-dashed border-f-pencil py-4 sm:grid-cols-[7rem_minmax(0,1fr)]">
            <p className={`${type} pt-1 font-bold`}>{e.monthName}</p>
            <div>
              <h3 className={h3}>{e.name}</h3>
              <p className={`${prose} mt-1`}>{e.description}.</p>
            </div>
          </li>
        ))}
      </ol>
      <Note className="mt-3">Dates move from year to year. Check the organizer&apos;s page before you plan around one.</Note>
    </Part>
  );
}

function WhereToStay({ d }: { d: Destination }) {
  const hoods = d.neighborhoods ?? [];
  const pins = hoodPins(d);
  const showMap = Boolean(MAPS[d.slug]) && pins.length >= 3;
  return (
    <>
      {showMap && (
        <SketchMapFig
          id={d.slug}
          pins={pins}
          {...CITY_MAP[d.slug]}
          alt={`Sketch map of ${d.name} with ${pins.length} neighborhoods lettered on it: ${pins.map((p) => p.label).join(", ")}.`}
          caption="We've lettered each neighborhood where the sights we list in it are."
          className="mx-auto mb-7 max-w-[30rem]"
        />
      )}
      <section>
        <h2 className={h2}>The neighborhoods</h2>
        <p className={`${prose} mt-2.5 max-w-[44rem]`}>Where you sleep decides what your evenings look like. Here&apos;s each one, with the good and the catch.</p>
        <ul className="mt-6 grid gap-x-5 gap-y-8 sm:grid-cols-2">
          {hoods.map((h, i) => {
            const photo = hoodPhoto(h.name);
            return (
              <li key={h.name} className={`${sheet} px-5 py-5 sm:px-6`}>
                <h3 className="text-[1.75rem] leading-none font-extrabold tracking-[-0.01em] uppercase [font-stretch:75%]">{h.name}</h3>
                <p className={`${hand} mt-2 text-[1.0625rem] text-f-stamp`}>{h.vibe}</p>
                {photo && <Print photo={photo} sizes="(min-width: 640px) 26rem, 100vw" tilt={i} className="mt-5" />}
                <dl className="mt-5 grid grid-cols-2 gap-x-5 gap-y-3.5 text-[1rem] leading-snug">
                  <div>
                    <dt className={dt}>The good</dt>
                    <dd className="mt-1">{h.pros}</dd>
                  </div>
                  <div>
                    <dt className={dt}>The catch</dt>
                    <dd className="mt-1">{h.cons}</dd>
                  </div>
                  <div>
                    <dt className={dt}>Suits</dt>
                    <dd className="mt-1">{h.bestFor.map(travelerLabel).join(", ")}</dd>
                  </div>
                  <div>
                    <dt className={dt}>Prices</dt>
                    <dd className="mt-1">{hoodCost(h)}</dd>
                  </div>
                </dl>
              </li>
            );
          })}
        </ul>
      </section>
    </>
  );
}

function Food({ d }: { d: Destination }) {
  const dishes = d.food?.dishes ?? [];
  const spots = placesFor(d.slug).filter((p) => p.tags.includes("food"));
  const numberOf = new Map(numberedPlaces(d.slug).map((x) => [x.p.id, x]));
  return (
    <>
      <div className="grid gap-7 lg:grid-cols-[minmax(0,1fr)_minmax(0,20rem)] lg:items-start">
        <section className={`${sheet} px-5 py-7 sm:px-8`}>
          <h2 className={`${type} text-center font-bold`}>
            <span aria-hidden>— </span>What to order<span aria-hidden> —</span>
          </h2>
          <ul className="mt-5">
            {dishes.map((x) => {
              const photo = dishPhoto(x.name);
              return (
                <li key={x.name} className="flex items-center gap-4 border-t border-dashed border-f-pencil py-4 first:border-t-0">
                  {photo ? (
                    <span className="w-20 shrink-0 -rotate-1 border border-f-ink/25 bg-f-land p-1 sm:w-24">
                      <Pic photo={photo} sizes="6rem" max={330} className="aspect-square w-full" />
                    </span>
                  ) : (
                    <span aria-hidden className={`aspect-square w-20 shrink-0 border border-f-ink/25 sm:w-24 ${hatch}`} />
                  )}
                  <div>
                    <h3 className={h3}>{x.name}</h3>
                    <p className="mt-1 text-[1.0625rem] leading-snug">{x.note}.</p>
                  </div>
                </li>
              );
            })}
          </ul>
          <CreditList photos={dishes.map((x) => dishPhoto(x.name))} className={`${small} mt-3`} />
        </section>
        {d.food && (
          <section className="relative lg:mt-6">
            <span aria-hidden className="absolute -top-2.5 left-1/2 z-10 h-5 w-20 -translate-x-1/2 rotate-2 bg-f-tape/90" />
            <div className="rotate-[0.6deg] border-[1.5px] border-f-ink bg-f-sun px-5 py-6">
              <h2 className={`${type} font-bold`}>How eating works here</h2>
              <p className={`${hand} mt-3 text-[1.125rem]`}>{d.food.tips}</p>
            </div>
          </section>
        )}
      </div>
      {spots.length > 0 && (
        <Part title="Where to start">
          <ul>
            {spots.map((p) => {
              const x = numberOf.get(p.id);
              return (
                <li key={p.id} className="border-t border-dashed border-f-pencil py-4 first:border-t-0 first:pt-0 last:pb-0">
                  <p className={`${type} flex items-center gap-2 text-f-soft`}>
                    {x && <Dot n={x.n} must={x.must} />}
                    <span>
                      {placeKind(p)} · {p.neighborhood}
                    </span>
                  </p>
                  <h3 className={`${h3} mt-2`}>{p.name}</h3>
                  <p className={`${prose} mt-1`}>
                    {p.description} {p.why}
                  </p>
                </li>
              );
            })}
          </ul>
          <p className={`${small} mt-4`}>
            The numbers are the pins on{" "}
            <Link href={cGuide(2, d, "things-to-do")} className={link}>
              the map in What to see
            </Link>
            .
          </p>
        </Part>
      )}
    </>
  );
}

function GettingAround({ d }: { d: Destination }) {
  const g = d.gettingThere;
  const a = d.gettingAround;
  const list = flights(d);
  const longest = Math.max(...list.map((f) => f.hours), 1);
  const slowest = Math.max(...(g?.transfers.map((t) => t.minutes) ?? [1]));
  return (
    <>
      {g && (
        <Part title="Flying in" intro={`${g.airports.map((x) => `${x.name} (${x.code})`).join(" and ")}. Nonstop flight times from the US airports on our list:`}>
          <ul className="grid gap-x-10 gap-y-2.5 md:grid-cols-2">
            {list.map((f) => (
              <li key={f.code} className="grid grid-cols-[minmax(0,9.5rem)_minmax(0,1fr)] items-center gap-x-3 text-[0.975rem] leading-tight">
                <span>
                  {f.city} <span className="font-f-type text-[11px] text-f-soft">{f.code}</span>
                </span>
                <span className="flex items-center gap-2">
                  <span aria-hidden className="h-3 border-[1.5px] border-f-ink bg-f-shoal" style={{ width: `${(f.hours / longest) * 62}%` }} />
                  <span className="font-f-type text-[12.5px] whitespace-nowrap tabular-nums">{hoursText(f.hours)}</span>
                </span>
              </li>
            ))}
          </ul>
        </Part>
      )}
      {g && (
        <Part title="From the airport into town">
          <ul className="space-y-7">
            {g.transfers.map((t) => (
              <li key={t.option}>
                <h3 className="text-[1.125rem] leading-snug font-bold">{t.option}</h3>
                <div aria-hidden className="mt-2.5 flex items-center" style={{ width: `${Math.max(46, (t.minutes / slowest) * 100)}%` }}>
                  <span className="size-3.5 shrink-0 rounded-full border-[1.5px] border-f-ink bg-f-land" />
                  <span className="h-0 flex-1 border-t-[1.5px] border-dashed border-f-ink" />
                  <span className="mx-2 font-f-type text-[12.5px] font-bold whitespace-nowrap">{t.minutes} min</span>
                  <span className="h-0 flex-1 border-t-[1.5px] border-dashed border-f-ink" />
                  <span className="size-3.5 shrink-0 rounded-full bg-f-ink" />
                </div>
                <p className={`${small} mt-2`}>
                  About {t.minutes} minutes · {t.cost}
                </p>
                {t.notes && <Note className="mt-1.5">{t.notes}.</Note>}
              </li>
            ))}
          </ul>
        </Part>
      )}
      {a && (
        <Part title="Getting around">
          <div className={`${prose} max-w-[44rem] space-y-4`}>
            <p>{a.summary}</p>
            <p>
              <span className="font-bold">By car.</span> {a.car}
            </p>
            {a.passes && (
              <p>
                <span className="font-bold">Passes.</span> {a.passes}
              </p>
            )}
          </div>
        </Part>
      )}
      {g && (
        <Part title="Entry rules">
          <p className={`${prose} max-w-[44rem]`}>{g.entryRules.summary}</p>
          <p className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2">
            <Stamp>Check before you fly</Stamp>
            <span className={small}>
              Checked {checkedOn(g.entryRules.asOf)}.{" "}
              <a href={g.entryRules.url} rel="noreferrer" className={link}>
                Read the official page
              </a>
            </span>
          </p>
        </Part>
      )}
    </>
  );
}

const leader = "mx-2 mb-1 h-0 min-w-4 flex-1 border-b-2 border-dotted border-f-pencil";

function Costs({ d }: { d: Destination }) {
  return (
    <>
      <section>
        <h2 className={h2}>A day in {d.name}, per person</h2>
        <p className={`${prose} mt-2.5 max-w-[44rem]`}>Four ways to do it. Each covers a place to stay, food, getting around and sights. Flights are extra.</p>
        <ul className="mt-6 grid gap-5 min-[560px]:grid-cols-2 xl:grid-cols-4">
          {dayCosts(d).map((c, i) => (
            <li key={c.tier} className={`${sheet} min-w-0 px-4 py-5 font-f-type ${i % 2 ? "min-[560px]:rotate-[0.5deg]" : "min-[560px]:-rotate-[0.5deg]"}`}>
              <h3 className="text-center text-[13px] font-bold tracking-[0.1em] uppercase">{c.name}</h3>
              <div aria-hidden className="mt-2.5 border-t-[1.5px] border-dashed border-f-pencil" />
              <dl className="mt-3 text-[13px]">
                {c.parts.map((x) => (
                  <div key={x.label} className="flex items-end py-1">
                    <dt>{x.label}</dt>
                    <span aria-hidden className={leader} />
                    <dd className="tabular-nums">{x.price.local}</dd>
                  </div>
                ))}
                <div className="mt-2 flex items-end border-t-[1.5px] border-f-ink pt-2.5">
                  <dt className="text-[13px] font-bold tracking-[0.1em] uppercase">Total</dt>
                  <span aria-hidden className="flex-1" />
                  <dd className="font-f-display text-[2rem] leading-none font-extrabold tabular-nums [font-stretch:80%]">{c.total.local}</dd>
                </div>
              </dl>
              {c.total.usd && <p className="mt-1.5 text-right text-[12px] text-f-soft">about {c.total.usd} a day</p>}
              <p className="mt-3 border-t border-dashed border-f-pencil pt-3 font-f-display text-[0.95rem] leading-snug text-f-soft">{c.note}</p>
            </li>
          ))}
        </ul>
      </section>
      {d.everydayPrices && (
        <Part title="Everyday prices" className="mt-9">
          <dl className="grid gap-x-12 font-f-type text-[14px] md:grid-cols-2">
            {d.everydayPrices.map((x) => (
              <div key={x.item} className="flex items-end py-2">
                <dt>{x.item}</dt>
                <span aria-hidden className={leader} />
                <dd className="text-right tabular-nums">{priceText(price(d, x.price))}</dd>
              </div>
            ))}
          </dl>
          <p className={`${small} mt-4`}>Sample prices in {currencyName(d)}. Dollar figures use a sample exchange rate and are rounded.</p>
        </Part>
      )}
    </>
  );
}

function Tick() {
  return (
    <svg viewBox="0 0 20 20" aria-hidden className="mt-0.5 size-5 shrink-0 fill-none stroke-f-ink" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
      <path d="M3 3.5h14v13H3z" />
      <path d="M6 10.5l3 3 6.5-8" className="stroke-f-stamp" strokeWidth="2.2" />
    </svg>
  );
}

function Safety({ d }: { d: Destination }) {
  const p = d.practical;
  const a = d.advisory;
  return (
    <>
      {a && (
        <Part title="The official advice">
          <div className="flex flex-wrap items-center gap-x-5 gap-y-3">
            <ol aria-hidden className="flex gap-1.5">
              {[1, 2, 3, 4].map((n) => (
                <li key={n} className={`grid size-9 place-items-center border-[1.5px] border-f-ink font-f-type text-[14px] font-bold ${n === a.level ? "bg-f-sun" : "text-f-soft"}`}>
                  {n}
                </li>
              ))}
            </ol>
            <p className={`${type} font-bold`}>US State Department: Level {a.level} of 4</p>
          </div>
          <p className={`${prose} mt-4 max-w-[44rem]`}>{a.summary}</p>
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
          <div className={`${prose} max-w-[44rem] space-y-4`}>
            <p>{p.safetyNotes}</p>
            <p>
              <span className="font-bold">Common scams.</span> {p.scams}
            </p>
          </div>
        </Part>
      )}
      {p && (
        <Part title="Getting around with wheels or a stroller">
          <p className={`${prose} max-w-[44rem]`}>{p.accessibility}</p>
          {d.notForNote && d.notFor.includes("limited-mobility") && <Note className="mt-4 max-w-[40rem]">{d.notForNote}</Note>}
        </Part>
      )}
      {p && (
        <Part title="The practical bits">
          <dl className="grid gap-x-10 gap-y-4 text-[1rem] leading-snug sm:grid-cols-2">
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
              <div key={k} className="relative pl-8">
                <dt className={dt}>
                  <span className="absolute top-0 left-0">
                    <Tick />
                  </span>
                  {k}
                </dt>
                <dd className="mt-0.5">{v}</dd>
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
            <li key={r.expert} className="border-t border-dashed border-f-pencil py-6 first:border-t-0 first:pt-0 last:pb-0">
              <blockquote className="max-w-[44rem] text-[1.4rem] leading-[1.25] font-semibold text-balance [font-stretch:92%]">“{r.summary}”</blockquote>
              <p className="mt-3 text-[1rem]">
                <span className="font-bold">{r.expert}</span>, {r.role}
              </p>
              <p className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-2">
                <Stamp tone={r.kind === "estimated" ? "stamp" : "moss"}>{r.kind === "estimated" ? "Our estimate" : "Expert's rating"}</Stamp>
                <span className="font-f-type text-[14px] font-bold">{r.scores.overall} out of 5</span>
              </p>
              <p className={`${small} mt-2.5 max-w-[44rem]`}>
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
      <section className="mt-9">
        <h2 className={h2}>What travelers say</h2>
        <ul className="mt-6 grid gap-5 md:grid-cols-3">
          {(d.travelerReviews ?? []).map((r, i) => (
            <li key={i} className={`${sheet} px-5 py-5 ${i % 2 ? "md:rotate-[0.6deg]" : "md:-rotate-[0.6deg]"}`}>
              <blockquote className={`${hand} text-[1.125rem]`}>“{r.text}”</blockquote>
              <p className={`${small} mt-4 border-t border-dashed border-f-pencil pt-3`}>
                <span className="font-bold text-f-ink">{r.author}</span> · {travelerLabel(r.travelerType)} · {r.tripDays} days in {reviewMonth(r.month)}
              </p>
              <p className={`${small} mt-1`}>
                {r.scores.overall} out of 5 · {r.verified ? "Trip verified" : "Trip not verified"} · {r.wouldReturn ? "Would go back" : "Wouldn't go back"}
              </p>
            </li>
          ))}
        </ul>
        <p className={`${small} mt-4`}>These reviews are samples written for the first build. Real ones will replace them.</p>
      </section>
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
