import Link from "next/link";
import type { ReactNode } from "react";
import type { Destination, Place, Scores, TabKey } from "@/lib/types";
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
import { caps, h2, h3, lede, link, name, prose, Shot, small, wrap } from "./kit";

// The body of each chapter. Pictures come first wherever we have an honest one;
// where we don't, the words stand on their own between two thin rules.

const two = (n: number) => String(n).padStart(2, "0");

/** One part of a chapter: a thin rule, a heading and what follows. */
function Part({ title, intro, children }: { title: string; intro?: string; children: ReactNode }) {
  return (
    <section className={`${wrap} mt-14 first:mt-0 sm:mt-20`}>
      <div className="border-t border-p-seam pt-7">
        <h2 className={h2}>{title}</h2>
        {intro && <p className={`${prose} mt-3 max-w-[42rem] text-p-mist`}>{intro}</p>}
        <div className="mt-7">{children}</div>
      </div>
    </section>
  );
}

/** The year as twelve bars, each from its month's average low to its average high. */
function Year({ d }: { d: Destination }) {
  const rows = monthRows(d);
  const top = Math.max(...rows.map((m) => m.hiF));
  const floor = Math.min(...rows.map((m) => m.loF)) - 6;
  const span = top - floor;
  return (
    <figure>
      <ol aria-label={`Average high and low temperatures in ${d.name}, by month`} className="grid h-56 grid-cols-12 gap-x-1 border-b border-p-mist sm:h-72 sm:gap-x-3">
        {rows.map((m) => (
          <li key={m.i} className="relative">
            <span className="sr-only">
              {m.long}: high {m.hiF}°F, low {m.loF}°F{m.best ? ", one of the months we'd pick" : m.skip ? ", a month we'd skip" : ""}.
            </span>
            <span
              aria-hidden
              className={`absolute inset-x-0 ${m.best ? "bg-p-brass" : m.skip ? "border border-p-mist" : "bg-p-seam"}`}
              style={{ bottom: `${((m.loF - floor) / span) * 86}%`, height: `${((m.hiF - m.loF) / span) * 86}%` }}
            >
              <span className="absolute inset-x-0 -top-5 text-center text-[11px] leading-none tabular-nums sm:text-[13px]">{m.hiF}°</span>
              <span className="absolute inset-x-0 -bottom-5 text-center text-[11px] leading-none text-p-mist tabular-nums sm:text-[13px]">{m.loF}°</span>
            </span>
          </li>
        ))}
      </ol>
      <ol aria-hidden className="mt-2.5 grid grid-cols-12 gap-x-1 text-center text-[11.5px] leading-none font-medium uppercase sm:gap-x-3 sm:tracking-[0.14em]">
        {rows.map((m) => (
          <li key={m.i} className={m.best ? "text-p-brass" : "text-p-mist"}>
            <span className="sm:hidden">{m.short[0]}</span>
            <span className="hidden sm:inline">{m.short}</span>
          </li>
        ))}
      </ol>
      <figcaption className={`${small} mt-5 flex flex-wrap items-center gap-x-6 gap-y-1.5`}>
        <span className="flex items-center gap-2">
          <span aria-hidden className="size-3 bg-p-brass" /> When we&apos;d go
        </span>
        <span className="flex items-center gap-2">
          <span aria-hidden className="size-3 border border-p-mist" /> When we&apos;d skip
        </span>
        <span>Top of each bar: average high. Bottom: average low. °F.</span>
      </figcaption>
    </figure>
  );
}

function WhenToGo({ d }: { d: Destination }) {
  return (
    <>
      <Part title="The year at a glance">
        <Year d={d} />
      </Part>
      <div className={`${wrap} mt-14 sm:mt-20`}>
        <ol className="border-t border-p-seam">
          {seasons(d).map((s) => (
            <li key={s.name} className="grid gap-x-12 gap-y-4 border-b border-p-seam py-8 md:grid-cols-[minmax(0,17rem)_minmax(0,1fr)]">
              <div>
                <h2 className={`${name} text-[clamp(2rem,9vw,2.75rem)]`}>{s.name}</h2>
                <p className={`${caps} mt-2.5 text-p-mist`}>{s.span}</p>
              </div>
              <div className="max-w-[42rem]">
                <p className={`${caps} ${s.weight === 3 ? "text-p-brass" : "text-p-mist"}`}>{s.verdict}</p>
                <p className={`${prose} mt-2.5`}>
                  {s.temps}. {s.line}
                </p>
                {s.notes.length > 0 && (
                  <ul className="mt-3 space-y-1 text-[1rem] leading-snug text-p-mist">
                    {s.notes.map((n) => (
                      <li key={n.month}>
                        <span className="text-p-bone">{n.month}:</span> {n.note}.
                      </li>
                    ))}
                  </ul>
                )}
                {s.events.length > 0 && (
                  <p className={`${small} mt-4`}>
                    <span className="text-p-bone">On the calendar:</span> {s.events.map((e) => e.name).join(" · ")}
                  </p>
                )}
              </div>
            </li>
          ))}
        </ol>
      </div>
      <Part title="Month by month" intro="Average highs and lows, and how busy and pricey each month runs.">
        <table className="w-full border-collapse text-[0.875rem] leading-tight sm:text-[1rem]">
          <caption className="sr-only">{d.name} by month: temperatures, rainy days, crowds and prices</caption>
          <thead>
            <tr className="border-b border-p-mist text-left text-[11px] tracking-[0.12em] text-p-mist uppercase">
              <th scope="col" className="py-2.5 pr-2 font-medium">
                Month
              </th>
              <th scope="col" className="px-1 py-2.5 font-medium">
                High / low
              </th>
              <th scope="col" className="px-1 py-2.5 font-medium">
                Rain
              </th>
              <th scope="col" className="px-1 py-2.5 font-medium">
                Crowds
              </th>
              <th scope="col" className="py-2.5 pl-1 font-medium">
                Prices
              </th>
            </tr>
          </thead>
          <tbody>
            {monthRows(d).map((m) => (
              <tr key={m.i} className="border-b border-p-seam align-top">
                <th scope="row" className={`py-3 pr-2 text-left font-medium ${m.best ? "text-p-brass" : ""}`}>
                  <span className="sm:hidden">{m.short}</span>
                  <span className="hidden sm:inline">{m.long}</span>
                  {m.best && <span className="sr-only"> (a month we&apos;d pick)</span>}
                </th>
                <td className="px-1 py-3 tabular-nums">
                  {m.hiF}° / {m.loF}°F
                </td>
                <td className="px-1 py-3 tabular-nums">
                  {m.rain}
                  <span className="sr-only sm:not-sr-only"> days</span>
                </td>
                <td className="px-1 py-3">{m.crowdWord}</td>
                <td className="py-3 pl-1">{m.priceWord}</td>
              </tr>
            ))}
          </tbody>
        </table>
        <p className={`${small} mt-4`}>Sample averages. Rain is the number of rainy days in the month. The months in gold are the ones we&apos;d pick.</p>
      </Part>
    </>
  );
}

/** One sight: its picture if we have one, then what it is, why go and what to know. */
function Sight({ p, n, wide = false }: { p: Place; n: number; wide?: boolean }) {
  const photo = placePhoto(p.id);
  return (
    <li id={p.id} className={`scroll-mt-6 ${wide ? "sm:col-span-2" : ""}`}>
      {photo ? (
        <Pic
          photo={photo}
          sizes={wide ? "100vw" : "(min-width: 640px) 50vw, 100vw"}
          max={wide ? 1920 : 1280}
          className={`w-full ${wide ? "aspect-[3/2] sm:aspect-[21/9]" : "aspect-[3/2]"}`}
        />
      ) : (
        <div aria-hidden className="border-t border-p-seam" />
      )}
      <div className={wide ? "max-w-[44rem]" : ""}>
        <p className={`${caps} mt-4 text-p-mist`}>
          <span className="text-p-brass">{two(n)}</span> · {placeKind(p)} · {p.neighborhood}
        </p>
        <h3 className={`mt-2 ${wide ? "text-[clamp(1.6rem,6vw,2.1rem)] leading-tight font-light" : "text-[1.5rem] leading-tight font-light"}`}>{p.name}</h3>
        <p className={`${prose} mt-2`}>
          {p.description} {p.why}
        </p>
        <p className={`${small} mt-2.5`}>{placeFacts(p).join(" · ")}</p>
        {p.bookAhead && (
          <p className="mt-3 text-[1rem] leading-snug">
            <span className={`${caps} mr-2 text-p-brass`}>Book ahead</span>
            {p.bookAhead}
          </p>
        )}
      </div>
    </li>
  );
}

function ThingsToDo({ d }: { d: Destination }) {
  const groups = sightGroups(d.slug);
  let count = 0;
  const numberOf = new Map(groups.flatMap((g) => g.places.map((p) => [p.id, ++count] as const)));
  const plan = firstPlan(d);
  const trips = dayTrips(d);
  return (
    <>
      {groups.map((g) => {
        const must = g.tier === "must-see";
        return (
          <Part key={g.tier} title={g.title} intro={g.note}>
            <ol className={`grid gap-x-6 gap-y-12 sm:grid-cols-2 ${must ? "" : "lg:grid-cols-3"}`}>
              {g.places.map((p, i) => (
                <Sight key={p.id} p={p} n={numberOf.get(p.id)!} wide={must && i === 0} />
              ))}
            </ol>
            <CreditList photos={g.places.map((p) => placePhoto(p.id))} className={`${small} mt-6`} />
          </Part>
        );
      })}
      {plan && (
        <Part title={`A first visit, in ${plan.days} days`} intro="One way to put the big sights in order, so you're not crossing the city twice.">
          <ol className="grid gap-x-10 gap-y-9 md:grid-cols-3">
            {plan.plan.map((day, i) => (
              <li key={day.title}>
                <p className={`${name} text-[2.25rem] text-p-brass`}>Day {i + 1}</p>
                <h3 className={`${h3} mt-3`}>{day.title}</h3>
                {day.notes && <p className="mt-1.5 text-[1rem] leading-relaxed text-p-mist">{day.notes}.</p>}
                <ol className="mt-4 border-t border-p-seam">
                  {day.places.map((p) => (
                    <li key={p.id} className="border-b border-p-seam">
                      <a href={`#${p.id}`} className="flex items-baseline gap-3 py-2.5 text-[1rem] leading-snug hover:text-p-brass">
                        <span className={`${caps} text-p-mist`}>{two(numberOf.get(p.id) ?? 0)}</span>
                        {p.name}
                      </a>
                    </li>
                  ))}
                </ol>
              </li>
            ))}
          </ol>
        </Part>
      )}
      {trips.length > 0 && (
        <Part title="Day trips">
          <ul className="border-t border-p-seam">
            {trips.map((t) => (
              <li key={t.name} className="flex flex-wrap items-baseline justify-between gap-x-8 gap-y-1 border-b border-p-seam py-4">
                <p className="text-[1.125rem]">
                  {t.guide ? (
                    <Link href={cGuide(3, t.guide)} className={link}>
                      {t.name}
                    </Link>
                  ) : (
                    t.name
                  )}
                  <span className="text-p-mist"> · {t.how}</span>
                </p>
                <p className={`${caps} text-p-mist`}>{t.travelTime} each way</p>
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
    <Part title="The calendar" intro="What's on, month by month.">
      <ol className="border-t border-p-seam">
        {eventsByMonth(d).map((e) => (
          <li key={e.name} className="grid gap-x-10 gap-y-2 border-b border-p-seam py-7 sm:grid-cols-[minmax(0,13rem)_minmax(0,1fr)]">
            <p className={`${name} text-[1.6rem] text-p-brass`}>{e.monthName}</p>
            <div className="max-w-[42rem]">
              <h3 className="text-[1.5rem] leading-tight font-light">{e.name}</h3>
              <p className={`${prose} mt-1.5 text-p-mist`}>{e.description}.</p>
            </div>
          </li>
        ))}
      </ol>
      <p className={`${small} mt-5`}>Dates move from year to year. Check the organizer&apos;s page before you plan around one.</p>
    </Part>
  );
}

function WhereToStay({ d }: { d: Destination }) {
  const hoods = d.neighborhoods ?? [];
  return (
    <>
      <div className={wrap}>
        <div className="border-t border-p-seam pt-7">
          <h2 className={h2}>The neighborhoods</h2>
          <p className={`${prose} mt-3 max-w-[42rem] text-p-mist`}>Where you sleep decides what your evenings look like. Here&apos;s each one, with the good and the catch.</p>
        </div>
      </div>
      <ul className="mt-10 space-y-14 sm:space-y-20">
        {hoods.map((h, i) => {
          const photo = hoodPhoto(h.name);
          const facts = (
            <dl className="grid grid-cols-2 gap-x-6 gap-y-5 text-[1.0625rem] leading-snug">
              {(
                [
                  ["The good", h.pros],
                  ["The catch", h.cons],
                  ["Suits", h.bestFor.map(travelerLabel).join(", ")],
                  ["Prices", hoodCost(h)],
                ] as const
              ).map(([k, v]) => (
                <div key={k}>
                  <dt className={`${caps} text-p-mist`}>{k}</dt>
                  <dd className="mt-1.5">{v}</dd>
                </div>
              ))}
            </dl>
          );
          const head = (
            <>
              <p className={`${caps} text-p-brass`}>{two(i + 1)}</p>
              <h3 className={`${name} mt-3 text-[clamp(1.6rem,6.5vw,2.25rem)]`}>{h.name}</h3>
              <p className={`${lede} mt-3`}>{h.vibe}</p>
            </>
          );
          return photo ? (
            <li key={h.name} className={`${wrap} grid items-center gap-x-14 gap-y-7 md:grid-cols-2`}>
              <Shot photo={photo} shape="aspect-[3/2] md:aspect-[4/5]" sizes="(min-width: 768px) 50vw, 100vw" className={i % 2 ? "md:order-2" : ""} />
              <div>
                {head}
                <div className="mt-7 border-t border-p-seam pt-6">{facts}</div>
              </div>
            </li>
          ) : (
            <li key={h.name} className={wrap}>
              <div className="grid items-center gap-x-14 gap-y-7 border-y border-p-seam py-9 md:grid-cols-2">
                <div>{head}</div>
                {facts}
              </div>
            </li>
          );
        })}
      </ul>
    </>
  );
}

function Food({ d }: { d: Destination }) {
  const dishes = d.food?.dishes ?? [];
  const shown = dishes.filter((x) => dishPhoto(x.name));
  const plain = dishes.filter((x) => !dishPhoto(x.name));
  const spots = placesFor(d.slug).filter((p) => p.tags.includes("food"));
  return (
    <>
      <Part title="What to order">
        <ul className="grid grid-cols-2 gap-x-3 gap-y-9 sm:grid-cols-3 sm:gap-x-5 lg:grid-cols-5">
          {shown.map((x) => (
            <li key={x.name}>
              <Pic photo={dishPhoto(x.name)!} sizes="(min-width: 1024px) 20vw, (min-width: 640px) 33vw, 50vw" max={500} className="aspect-square w-full" />
              <h3 className="mt-3.5 text-[1.2rem] leading-snug">{x.name}</h3>
              <p className="mt-1 text-[0.975rem] leading-snug text-p-mist">{x.note}.</p>
            </li>
          ))}
        </ul>
        {plain.length > 0 && (
          <ul className="mt-9 border-t border-p-seam">
            {plain.map((x) => (
              <li key={x.name} className="grid gap-x-10 gap-y-1 border-b border-p-seam py-4 sm:grid-cols-[minmax(0,13rem)_minmax(0,1fr)]">
                <h3 className="text-[1.2rem] leading-snug">{x.name}</h3>
                <p className="text-[1.0625rem] leading-snug text-p-mist">{x.note}.</p>
              </li>
            ))}
          </ul>
        )}
        <CreditList photos={shown.map((x) => dishPhoto(x.name))} className={`${small} mt-6`} />
      </Part>
      {d.food && (
        <section aria-labelledby="eating" className={`${wrap} mt-14 sm:mt-20`}>
          <div className="border-y border-p-seam py-10 text-center sm:py-14">
            <h2 id="eating" className={`${caps} text-p-brass`}>
              How eating works here
            </h2>
            <p className={`${lede} mx-auto mt-5 max-w-[44rem] text-pretty`}>{d.food.tips}</p>
          </div>
        </section>
      )}
      {spots.length > 0 && (
        <Part title="Where to start">
          <ul className="border-t border-p-seam">
            {spots.map((p) => (
              <li key={p.id} className="grid gap-x-10 gap-y-2 border-b border-p-seam py-6 sm:grid-cols-[minmax(0,17rem)_minmax(0,1fr)]">
                <div>
                  <p className={`${caps} text-p-mist`}>
                    {placeKind(p)} · {p.neighborhood}
                  </p>
                  <h3 className="mt-2 text-[1.5rem] leading-tight font-light">
                    <Link href={`${cGuide(3, d, "things-to-do")}#${p.id}`} className="hover:text-p-brass">
                      {p.name}
                    </Link>
                  </h3>
                </div>
                <p className={`${prose} max-w-[42rem] text-p-mist`}>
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
          <ul className="grid grid-cols-2 gap-x-6 md:grid-cols-4">
            {flights(d).map((f) => (
              <li key={f.code} className="border-t border-p-seam py-4">
                <p className={`${caps} text-p-mist`}>
                  {f.city} · {f.code}
                </p>
                <p className="mt-1.5 text-[1.5rem] leading-none font-light tabular-nums">{hoursText(f.hours)}</p>
              </li>
            ))}
          </ul>
        </Part>
      )}
      {g && (
        <Part title="From the airport into town">
          <ul className="border-t border-p-seam">
            {g.transfers.map((t) => (
              <li key={t.option} className="grid grid-cols-[5.25rem_minmax(0,1fr)] items-start gap-x-5 border-b border-p-seam py-6 sm:grid-cols-[8.5rem_minmax(0,1fr)] sm:gap-x-8">
                <p>
                  <span className="block text-[2.75rem] leading-[0.9] font-extralight tabular-nums sm:text-[3.5rem]">{t.minutes}</span>
                  <span className={`${caps} mt-1.5 block text-p-mist`}>minutes</span>
                </p>
                <div className="max-w-[42rem]">
                  <h3 className="text-[1.4rem] leading-tight font-light">{t.option}</h3>
                  {t.notes && <p className="mt-1.5 text-[1.0625rem] leading-relaxed text-p-mist">{t.notes}.</p>}
                  <p className={`${caps} mt-2.5 text-p-mist`}>{t.cost}</p>
                </div>
              </li>
            ))}
          </ul>
        </Part>
      )}
      {a && (
        <Part title="Getting around">
          <div className={`${prose} max-w-[42rem] space-y-4`}>
            <p>{a.summary}</p>
            <p>
              <span className={`${caps} mr-2 text-p-brass`}>By car</span> {a.car}
            </p>
            {a.passes && (
              <p>
                <span className={`${caps} mr-2 text-p-brass`}>Passes</span> {a.passes}
              </p>
            )}
          </div>
        </Part>
      )}
      {g && (
        <Part title="Entry rules">
          <p className={`${prose} max-w-[42rem]`}>{g.entryRules.summary}</p>
          <p className={`${small} mt-4`}>
            Checked {checkedOn(g.entryRules.asOf)}. Rules change, so{" "}
            <a href={g.entryRules.url} rel="noreferrer" className={`${link} text-p-bone`}>
              read the official page
            </a>{" "}
            before you fly.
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
        <ul className="grid gap-px border border-p-seam bg-p-seam sm:grid-cols-2 xl:grid-cols-4">
          {dayCosts(d).map((c) => (
            <li key={c.tier} className="min-w-0 bg-p-night px-5 py-7">
              <h3 className={`${caps} text-p-brass`}>{c.name}</h3>
              <p className="mt-4 text-[3.25rem] leading-none font-extralight tabular-nums">{c.total.local}</p>
              <p className={`${small} mt-2`}>{c.total.usd ? `about ${c.total.usd} a day` : "a day"}</p>
              <dl className="mt-5 border-t border-p-seam text-[0.975rem]">
                {c.parts.map((x) => (
                  <div key={x.label} className="flex items-baseline justify-between gap-3 border-b border-p-seam py-2.5">
                    <dt className="text-p-mist">{x.label}</dt>
                    <dd className="tabular-nums">{x.price.local}</dd>
                  </div>
                ))}
              </dl>
              <p className="mt-4 text-[0.975rem] leading-snug text-p-mist">{c.note}</p>
            </li>
          ))}
        </ul>
      </Part>
      {d.everydayPrices && (
        <Part title="Everyday prices">
          <dl className="grid gap-x-14 border-t border-p-seam text-[1.0625rem] md:grid-cols-2">
            {d.everydayPrices.map((x) => (
              <div key={x.item} className="flex items-baseline justify-between gap-4 border-b border-p-seam py-3.5">
                <dt>{x.item}</dt>
                <dd className="text-right text-p-mist tabular-nums">{priceText(price(d, x.price))}</dd>
              </div>
            ))}
          </dl>
          <p className={`${small} mt-4`}>Sample prices in {currencyName(d)}. Dollar figures use a sample exchange rate and are rounded.</p>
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
          <p className={`${caps} text-p-mist`}>US State Department travel advisory</p>
          <div className="mt-3 flex flex-wrap items-end gap-x-8 gap-y-4">
            <p className="text-[3.25rem] leading-none font-extralight">
              Level {a.level}
              <span className="text-p-mist"> of 4</span>
            </p>
            <ol aria-hidden className="flex gap-1.5 pb-2.5">
              {[1, 2, 3, 4].map((n) => (
                <li key={n} className={`h-1.5 w-11 ${n === a.level ? "bg-p-brass" : "bg-p-seam"}`} />
              ))}
            </ol>
          </div>
          <p className={`${prose} mt-5 max-w-[42rem]`}>{a.summary}</p>
          <p className={`${small} mt-3`}>
            Checked {checkedOn(a.asOf)}.{" "}
            <a href={a.url} rel="noreferrer" className={`${link} text-p-bone`}>
              Read the full advisory
            </a>
          </p>
        </Part>
      )}
      {p && (
        <Part title="What to watch for">
          <div className={`${prose} max-w-[42rem] space-y-4`}>
            <p>{p.safetyNotes}</p>
            <p>
              <span className={`${caps} mr-2 text-p-brass`}>Common scams</span> {p.scams}
            </p>
          </div>
        </Part>
      )}
      {p && (
        <Part title="Getting around with wheels or a stroller">
          <p className={`${prose} max-w-[42rem]`}>{p.accessibility}</p>
          {d.notForNote && d.notFor.includes("limited-mobility") && <p className={`${prose} mt-4 max-w-[42rem] text-p-mist`}>{d.notForNote}</p>}
        </Part>
      )}
      {p && (
        <Part title="The practical bits">
          <dl className="grid gap-x-10 sm:grid-cols-2 lg:grid-cols-3">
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
              <div key={k} className="border-t border-p-seam py-4">
                <dt className={`${caps} text-p-mist`}>{k}</dt>
                <dd className="mt-1.5 text-[1.125rem] leading-snug">{v}</dd>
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
        <ul className="border-t border-p-seam">
          {(d.expertReviews ?? []).map((r) => (
            <li key={r.expert} className="border-b border-p-seam py-8">
              <blockquote className="max-w-[46rem] text-[clamp(1.4rem,5.5vw,1.9rem)] leading-[1.3] font-light text-balance">“{r.summary}”</blockquote>
              <p className="mt-4 text-[1.0625rem]">
                {r.expert}, <span className="text-p-mist">{r.role}</span>
              </p>
              <p className="mt-4 flex flex-wrap items-baseline gap-x-4 gap-y-1">
                <span className={`${caps} text-p-brass`}>{r.kind === "estimated" ? "Our estimate" : "Expert's rating"}</span>
                <span className="text-[1.0625rem]">{r.scores.overall} out of 5</span>
              </p>
              <p className={`${small} mt-2 max-w-[44rem]`}>
                {r.kind === "estimated" ? "Our estimate, worked out from the expert's published review. It is not the expert's own rating." : "The expert's own rating."}{" "}
                {r.sourceUrl && (
                  <a href={r.sourceUrl} rel="noreferrer" className={`${link} text-p-bone`}>
                    Read the review
                  </a>
                )}
              </p>
              <p className={`${small} mt-1`}>{scoreList(r.scores).join(" · ")}</p>
            </li>
          ))}
        </ul>
      </Part>
      <Part title="What travelers say" intro="Notes sent home, more or less.">
        <ul className="grid gap-5 md:grid-cols-3">
          {(d.travelerReviews ?? []).map((r, i) => (
            <li key={i} data-card className="flex flex-col bg-p-card px-5 py-6 text-p-ink">
              <blockquote className="text-[1.25rem] leading-snug font-light">“{r.text}”</blockquote>
              <div className="mt-auto pt-6">
                <p className={`${caps} border-t border-p-ink/35 pt-3.5`}>
                  {r.author} · {travelerLabel(r.travelerType)}
                </p>
                <p className="mt-1.5 text-[0.9375rem] leading-snug text-p-pen">
                  {r.tripDays} days in {reviewMonth(r.month)} · {r.scores.overall} out of 5 · {r.verified ? "Trip verified" : "Trip not verified"} · {r.wouldReturn ? "Would go back" : "Wouldn't go back"}
                </p>
              </div>
            </li>
          ))}
        </ul>
        <p className={`${small} mt-5`}>These reviews are samples written for the first build. Real ones will replace them.</p>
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
