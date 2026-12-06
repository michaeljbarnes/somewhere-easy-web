import Link from "next/link";
import type { ReactNode } from "react";
import type { Destination, TabKey } from "@/lib/types";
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
  joinList,
  monthRows,
  placeFacts,
  placeKind,
  price,
  priceText,
  reviewMonth,
  scoreList,
  seasons,
  sightGroups,
  travelerLabel,
} from "@/lib/editorial";
import { dishPhoto, hoodPhoto, placePhoto } from "@/lib/photos";
import { CITY_MAP, hoodPins, numberedPlaces, placePins } from "@/lib/pins";
import { guidePath, placesFor } from "@/lib/shown";
import { CITIES } from "@/content/geo/cities";
import { guideListings, guidePin, staysPath, topPicks, type GuideListings } from "@/lib/listings/guide";
import { browsePath, listingPath } from "@/lib/listings/paths";
import { CATEGORIES } from "@/lib/listings/taxonomy";
import { count } from "@/lib/listings/text";
import type { Listing, ListingCategory, MapRoute } from "@/lib/listings/types";
import { kindLine, shapesOf } from "@/lib/listings/view";
import { button, buttonQuiet, Facts, h3, label, NoPhoto, Part, Photo, prose, RowLink, Rows, small, tapLink } from "./kit";
import { CityMap } from "./map/CityMap";
import type { MapPin } from "./map/types";
import { CreditList, Pic } from "./Pic";
import { hasMap, SketchMap } from "./SketchMap";

// The body of each tab. Every part has one job and reads top to bottom in a
// single column on a phone.

const text = `${prose} max-w-[42rem]`;
const item = "border-t border-dashed border-pencil py-6 first:border-t-0 first:pt-0 last:pb-0";

/** A number in a circle, the same one the map uses. */
function Dot({ n, must }: { n: number; must?: boolean }) {
  return (
    <span aria-hidden className={`grid size-7 shrink-0 place-items-center rounded-full text-[0.875rem] leading-none font-bold text-land ${must ? "bg-stamp" : "bg-ink"}`}>
      {n}
    </span>
  );
}

/** A line of typed facts, wrapping where it needs to. */
function Meta({ items, className = "" }: { items: ReactNode[]; className?: string }) {
  return (
    <ul className={`${small} flex flex-wrap gap-x-4 gap-y-0.5 ${className}`}>
      {items.map((x, i) => (
        <li key={i}>{x}</li>
      ))}
    </ul>
  );
}

/** A pick's name. It links to the pick's own page when it has one. */
function PickName({ name, to, className = "" }: { name: string; to?: Listing; className?: string }) {
  if (!to) return <h3 className={`${h3} ${className}`}>{name}</h3>;
  return (
    <h3 className={`${h3} -my-1.5 ${className}`}>
      <Link href={listingPath(to)} className={tapLink}>
        {name}
      </Link>
    </h3>
  );
}

/** The one way from a tab's short list to the full one. */
function SeeAll({ d, g, category, intro }: { d: Destination; g: GuideListings; category: ListingCategory; intro: string }) {
  const n = g.counts[category];
  if (!n) return null;
  const { many } = CATEGORIES[category];
  return (
    <Part id="all" title="The full list" intro={`${intro} The full list has ${n} ${many} in ${d.name}, and you can narrow it down by kind, neighborhood and price.`}>
      <Link href={browsePath(d.slug, category)} className={button}>
        See all {n} {many} in {d.name}
      </Link>
    </Part>
  );
}

/** How far apart a route's stops are, in words. */
const stretch = (r: MapRoute): string => `${count(r.stops.length, "stop", "stops")}, about ${r.km < 1 ? "1" : Math.round(r.km)} km from first to last`;

const hatch = "bg-[repeating-linear-gradient(135deg,var(--color-pencil)_0_1.5px,transparent_1.5px_6px)]";

/** The year as a chart: each month's bar runs from its average low to its average high. */
function YearChart({ d }: { d: Destination }) {
  const rows = monthRows(d);
  const top = Math.max(...rows.map((m) => m.hiF));
  const floor = Math.min(...rows.map((m) => m.loF));
  const span = top - floor || 1;
  return (
    <figure className="max-w-[42rem]">
      <ol className="space-y-1.5">
        {rows.map((m) => (
          <li key={m.i} className="grid grid-cols-[2.75rem_minmax(0,1fr)_5.75rem] items-center gap-x-2">
            <span className={`${label} ${m.best ? "font-bold" : "text-soft"}`}>{m.short}</span>
            <span aria-hidden className="relative block h-5">
              <span
                className={`absolute inset-y-0 border-[1.5px] border-ink ${m.best ? "bg-sun" : m.skip ? hatch : "bg-shoal"}`}
                style={{ left: `${((m.loF - floor) / span) * 100}%`, right: `${((top - m.hiF) / span) * 100}%` }}
              />
            </span>
            <span className="text-right font-type text-[0.875rem] leading-none tabular-nums">
              {m.loF}° to {m.hiF}°<span className="sr-only">F{m.best ? ", a month we'd pick" : m.skip ? ", a month we'd skip" : ""}</span>
            </span>
          </li>
        ))}
      </ol>
      <figcaption className={`${small} mt-4 space-y-1`}>
        <span className="flex items-center gap-2">
          <span aria-hidden className="size-4 shrink-0 border-[1.5px] border-ink bg-sun" /> The months we&apos;d go
        </span>
        <span className="flex items-center gap-2">
          <span aria-hidden className={`size-4 shrink-0 border-[1.5px] border-ink ${hatch}`} /> The months we&apos;d skip
        </span>
        <span className="block">Each bar runs from the average low to the average high, in °F. Sample averages.</span>
      </figcaption>
    </figure>
  );
}

function WhenToGo({ d }: { d: Destination }) {
  return (
    <>
      <Part id="year" title="The year at a glance">
        <YearChart d={d} />
      </Part>
      <Part id="seasons" title="Season by season">
        <ul className="grid gap-x-12 gap-y-9 md:grid-cols-2">
          {seasons(d).map((s) => (
            <li key={s.name}>
              <h3 className={h3}>{s.name}</h3>
              <p className={`${label} mt-1 text-soft`}>{s.span}</p>
              <p className="mt-3 text-[1.0625rem] leading-relaxed">
                <strong>{s.verdict}.</strong> {s.temps}. {s.line}
              </p>
              {s.events.length > 0 && <p className="mt-2 text-base leading-relaxed text-soft">On the calendar: {joinList(s.events.map((e) => e.name), "and")}.</p>}
            </li>
          ))}
        </ul>
      </Part>
      <Part id="months" title="Month by month" intro="How wet, busy and pricey each month runs.">
        <ol className="max-w-[42rem] border-t border-dashed border-pencil">
          {monthRows(d).map((m) => (
            <li key={m.i} className="gap-x-6 border-b border-dashed border-pencil py-3 sm:grid sm:grid-cols-[8rem_1fr]">
              <h3 className="text-[1.0625rem] leading-snug font-bold">{m.long}</h3>
              <p className="text-[1.0625rem] leading-snug">
                {m.rain} rainy {m.rain === 1 ? "day" : "days"}, {m.crowdWord} crowds, {m.priceWord} prices.
                {m.best && <strong> A month we&apos;d pick.</strong>}
                {m.note && <span className="text-soft"> {m.note}.</span>}
              </p>
            </li>
          ))}
        </ol>
      </Part>
    </>
  );
}

function ThingsToDo({ d, g }: { d: Destination; g: GuideListings }) {
  const all = numberedPlaces(d.slug);
  const numberOf = new Map(all.map((x) => [x.p.id, x]));
  const groups = sightGroups(d.slug);
  const plan = firstPlan(d);
  const trips = dayTrips(d);
  const pins = all.map(({ p, n, must }): MapPin => {
    const l = g.forPlace(p.id);
    if (l) return guidePin(l, g.names, n, must ? "stamp" : "ink");
    return { id: p.id, lng: p.coordinates.lng, lat: p.coordinates.lat, n, tone: must ? "stamp" : "ink", title: p.name, kind: `${placeKind(p)} · ${p.neighborhood}`, href: `#${p.id}` };
  });
  return (
    <>
      {hasMap(d.slug) && (
        <Part id="map" title="On the map">
          {g.has ? (
            <CityMap
              city={d.slug}
              pins={pins}
              alt={`Map of ${d.name} with ${all.length} numbered pins. The lists that follow name each one.`}
              caption="Red pins are the ones not to miss. The numbers match the lists below."
              className="max-w-[38rem]"
            />
          ) : (
            <SketchMap
              id={d.slug}
              pins={placePins(all)}
              {...CITY_MAP[d.slug]}
              alt={`Sketch map of ${d.name} with ${all.length} numbered pins. The lists that follow name each one.`}
              caption="Red pins are the ones not to miss. The numbers match the lists below."
              className="max-w-[34rem]"
            />
          )}
        </Part>
      )}
      {groups.map((group) => (
        <Part key={group.tier} id={group.tier} title={group.title} intro={group.note}>
          <ol>
            {group.places.map((p) => {
              const { n, must } = numberOf.get(p.id)!;
              const photo = must ? placePhoto(p.id) : undefined;
              return (
                <li key={p.id} id={p.id} className={`${item} scroll-mt-16 gap-x-10 md:grid md:grid-cols-[minmax(0,1fr)_17rem]`}>
                  <div>
                    <p className={`${label} flex items-center gap-2.5 text-soft`}>
                      <Dot n={n} must={must} />
                      <span>
                        {placeKind(p)} · {p.neighborhood}
                      </span>
                    </p>
                    <PickName name={p.name} to={g.forPlace(p.id)} className="mt-2.5" />
                    <p className={`${prose} mt-1.5`}>
                      {p.description} {p.why}
                    </p>
                    <Meta items={placeFacts(p)} className="mt-3" />
                    {p.bookAhead && (
                      <p className="mt-3 text-[1.0625rem] leading-snug">
                        <strong>Book ahead.</strong> {p.bookAhead}
                      </p>
                    )}
                  </div>
                  {photo && <Photo photo={photo} sizes="(min-width: 768px) 17rem, 100vw" shape="aspect-[3/2]" max={960} className="mt-5 md:mt-0" />}
                </li>
              );
            })}
          </ol>
        </Part>
      ))}
      <SeeAll d={d} g={g} category="things-to-do" intro="Those are the ones we'd build a trip around." />
      {plan && (
        <Part id="plan" title={`A first visit, in ${plan.days} days`} intro="One way to put the big sights in order, so you're not crossing the city twice.">
          <ol className="max-w-[42rem]">
            {plan.plan.map((day, i) => (
              <li key={day.title} className={`${item} gap-x-6 sm:grid sm:grid-cols-[5rem_1fr]`}>
                <p className={`${label} font-bold sm:pt-1`}>Day {i + 1}</p>
                <div>
                  <h3 className={h3}>{day.title}</h3>
                  {g.days[i] && <p className={`${label} mt-1 text-soft`}>{stretch(g.days[i])}</p>}
                  {day.notes && <p className={`${prose} mt-1`}>{day.notes}.</p>}
                  <ol className="mt-1">
                    {day.places.map((p) => (
                      <li key={p.id}>
                        <a href={`#${p.id}`} className={`${tapLink} text-[1.0625rem]`}>
                          {p.name}
                        </a>
                      </li>
                    ))}
                  </ol>
                </div>
              </li>
            ))}
          </ol>
        </Part>
      )}
      {g.walks.length > 0 && (
        <Part id="walks" title="Walks we'd take" intro="Each one strings together places from the full list. Distances are measured straight from stop to stop, so the walk itself is a little longer.">
          <ul className="max-w-[42rem]">
            {g.walks.map(({ route, stops }) => (
              <li key={route.id} className={`${item} py-5`}>
                <h3 className={h3}>{route.name}</h3>
                <p className={`${label} mt-1 text-soft`}>{stretch(route)}</p>
                <p className={`${prose} mt-2`}>{route.summary}</p>
                <ol className="mt-1 flex flex-wrap gap-x-6">
                  {stops.map((l, i) => (
                    <li key={l.id} className="flex items-baseline gap-2">
                      <span className={`${label} text-soft`}>{i + 1}</span>
                      <Link href={listingPath(l)} className={`${tapLink} min-w-11 text-[1.0625rem]`}>
                        {l.name}
                      </Link>
                    </li>
                  ))}
                </ol>
              </li>
            ))}
          </ul>
        </Part>
      )}
      {trips.length > 0 && (
        <Part id="day-trips" title="Day trips">
          <ul className="max-w-[42rem]">
            {trips.map((t) => (
              <li key={t.name} className={`${item} py-4`}>
                <h3 className={h3}>{t.name}</h3>
                <p className={`${prose} mt-1`}>
                  {t.how}. {t.travelTime} each way.
                </p>
                {t.guide && (
                  <Link href={guidePath(t.guide)} className={`${tapLink} text-[1.0625rem] font-semibold`}>
                    Open the {t.name} guide
                  </Link>
                )}
              </li>
            ))}
          </ul>
        </Part>
      )}
    </>
  );
}

function Events({ d, g }: { d: Destination; g: GuideListings }) {
  let n = 0;
  const list = eventsByMonth(d).map((e) => {
    const l = g.forEvent(e.name);
    return { e, l, n: l ? ++n : undefined };
  });
  const pins = list.flatMap(({ l, n }) => (l && n ? [guidePin(l, g.names, n, l.pick === "must" ? "stamp" : "ink")] : []));
  return (
    <>
      <Part id="calendar" title="Through the year" intro="Dates move from year to year. Check the organizer's page before you plan around one.">
        <ol className="max-w-[42rem]">
          {list.map(({ e, l, n }) => (
            <li key={e.name} className={`${item} gap-x-6 py-5 sm:grid sm:grid-cols-[8rem_1fr]`}>
              <p className={`${label} flex items-center gap-2.5 font-bold max-sm:mb-2 sm:pt-0.5`}>
                {n && <Dot n={n} must={l?.pick === "must"} />}
                {e.monthName}
              </p>
              <div>
                <PickName name={e.name} to={l} />
                <p className={`${prose} mt-1`}>{e.description}.</p>
              </div>
            </li>
          ))}
        </ol>
      </Part>
      {pins.length >= 3 && chapterHasMap(d, "events") && (
        <Part id="map" title="Where they happen">
          <CityMap
            city={d.slug}
            pins={pins}
            alt={`Map of ${d.name} with ${pins.length} numbered pins, one for each event in the list above.`}
            caption="Where each one happens, or where it starts. The numbers match the list above."
            className="max-w-[38rem]"
          />
        </Part>
      )}
      <SeeAll d={d} g={g} category="events" intro="Those are the ones worth planning a trip around." />
    </>
  );
}

function WhereToStay({ d, g }: { d: Destination; g: GuideListings }) {
  const hoods = d.neighborhoods ?? [];
  const pins = hoodPins(d);
  let n = 0;
  const numbered = hoods.map((h) => {
    const area = g.forHood(h.name);
    return { h, area, n: area?.shape ? ++n : undefined };
  });
  const drawn = numbered.flatMap(({ h, area, n }) => (area && n ? [{ h, area, n }] : []));
  return (
    <>
      {g.has && drawn.length >= 3 ? (
        <Part id="map" title="On the map">
          <CityMap
            city={d.slug}
            areas={shapesOf(drawn.map((x) => x.area))}
            areaNames="hide"
            pins={drawn.map(({ h, area, n }): MapPin => {
              const [lng, lat] = area.center.coordinates;
              const stays = g.staysIn(area.slug);
              return { id: area.id, lng, lat, n, title: h.name, kind: "Neighborhood", text: h.vibe, href: stays ? staysPath(d.slug, area.slug) : undefined };
            })}
            alt={`Map of ${d.name} with ${drawn.length} neighborhoods outlined and numbered: ${drawn.map((x) => x.h.name).join(", ")}.`}
            caption="The outlines are rough, drawn by us to show where each neighborhood sits. The numbers match the list below."
            className="max-w-[38rem]"
          />
        </Part>
      ) : (
        hasMap(d.slug) &&
        chapterHasMap(d, "where-to-stay") && (
          <Part id="map" title="On the map">
            <SketchMap
              id={d.slug}
              pins={pins}
              {...CITY_MAP[d.slug]}
              alt={`Sketch map of ${d.name} with ${pins.length} neighborhoods lettered on it: ${pins.map((p) => p.label).join(", ")}.`}
              caption="Each neighborhood is lettered where the sights we list in it are."
              className="max-w-[34rem]"
            />
          </Part>
        )
      )}
      <Part id="neighborhoods" title="The neighborhoods" intro="Where you sleep decides what your evenings look like. Here's each one, with the good and the catch.">
        <ul>
          {numbered.map(({ h, area, n }) => {
            const photo = hoodPhoto(h.name);
            const stays = area ? g.staysIn(area.slug) : 0;
            return (
              <li key={h.name} className={`${item} gap-x-10 py-8 md:grid md:grid-cols-[minmax(0,1fr)_17rem]`}>
                <div>
                  <h3 className="flex items-center gap-3 text-[1.5rem] leading-tight font-bold">
                    {n && g.has && drawn.length >= 3 && <Dot n={n} />}
                    {h.name}
                  </h3>
                  <p className={`${prose} mt-1 text-soft`}>{h.vibe}</p>
                  <Facts
                    className="mt-4"
                    facts={[
                      { label: "The good", value: h.pros },
                      { label: "The catch", value: h.cons },
                      { label: "Suits", value: h.bestFor.map(travelerLabel).join(", ") },
                      { label: "Prices", value: hoodCost(h) },
                    ]}
                  />
                  {area && stays > 0 && (
                    <Link href={staysPath(d.slug, area.slug)} className={`${tapLink} mt-2 text-[1.0625rem] font-semibold`}>
                      See {count(stays, "place", "places")} to stay in {h.name}
                    </Link>
                  )}
                </div>
                {photo && <Photo photo={photo} sizes="(min-width: 768px) 17rem, 100vw" shape="aspect-[3/2]" max={960} className="mt-5 md:mt-0" />}
              </li>
            );
          })}
        </ul>
        {hoods.length > 1 && (
          <p className="mt-8">
            <Link href="/compare/neighborhoods" className={buttonQuiet}>
              Compare two neighborhoods
            </Link>
          </p>
        )}
      </Part>
      <SeeAll d={d} g={g} category="where-to-stay" intro="Picked a neighborhood? Then pick a bed." />
    </>
  );
}

async function Food({ d, g }: { d: Destination; g: GuideListings }) {
  const dishes = d.food?.dishes ?? [];
  const spots = placesFor(d.slug).filter((p) => p.tags.includes("food"));
  const picks = g.has ? await topPicks(d.slug, "food") : [];
  return (
    <>
      <Part id="order" title="What to order">
        <ul className="max-w-[42rem]">
          {dishes.map((x) => {
            const photo = dishPhoto(x.name);
            return (
              <li key={x.name} className={`${item} flex items-center gap-4 py-4`}>
                {photo ? (
                  <Pic photo={photo} sizes="6rem" max={330} className="aspect-square w-20 shrink-0 border-[1.5px] border-ink sm:w-24" />
                ) : (
                  <NoPhoto shape="aspect-square" className="w-20 shrink-0 sm:w-24" bare />
                )}
                <div>
                  <h3 className={h3}>{x.name}</h3>
                  <p className="mt-1 text-[1.0625rem] leading-snug">{x.note}.</p>
                </div>
              </li>
            );
          })}
        </ul>
        <CreditList photos={dishes.map((x) => dishPhoto(x.name))} className="mt-3" />
        {dishes.some((x) => !dishPhoto(x.name)) && (
          <p className={`${small} mt-1`}>
            No photo yet for {joinList(dishes.filter((x) => !dishPhoto(x.name)).map((x) => x.name), "or")}: we only use pictures we&apos;re licensed to.
          </p>
        )}
      </Part>
      {d.food && (
        <Part id="how" title="How eating works here">
          <p className={text}>{d.food.tips}</p>
        </Part>
      )}
      {spots.length > 0 && (
        <Part id="start" title="Where to start">
          <Rows className="max-w-[42rem]">
            {spots.map((p) => {
              const l = g.forPlace(p.id);
              return <RowLink key={p.id} href={l ? listingPath(l) : `${guidePath(d, "things-to-do")}#${p.id}`} title={p.name} text={`${placeKind(p)} in ${p.neighborhood}. ${p.why}`} />;
            })}
          </Rows>
        </Part>
      )}
      {picks.length > 0 && (
        <Part id="picks" title="Where we'd eat" intro={`${picks.length === 1 ? "One place" : `${picks.length} places`} we'd send a friend to first. Sample picks, not yet checked by an editor.`}>
          <Rows ordered className="max-w-[42rem]">
            {picks.map((l, i) => (
              <RowLink key={l.id} href={listingPath(l)} n={i + 1} title={l.name} tag={kindLine(l, g.names)} text={l.short} />
            ))}
          </Rows>
          {chapterHasMap(d, "food") && (
            <CityMap
              city={d.slug}
              pins={picks.map((l, i) => guidePin(l, g.names, i + 1))}
              alt={`Map of ${d.name} with ${picks.length} numbered pins, one for each place to eat in the list above.`}
              caption="The numbers match the list above."
              className="mt-8 max-w-[38rem]"
            />
          )}
        </Part>
      )}
      <SeeAll d={d} g={g} category="food" intro="That's the short list." />
    </>
  );
}

function GettingAround({ d }: { d: Destination }) {
  const g = d.gettingThere;
  const a = d.gettingAround;
  const list = flights(d);
  return (
    <>
      {g && (
        <Part id="flying" title="Flying in" intro={`${g.airports.map((x) => `${x.name} (${x.code})`).join(" and ")}. Nonstop flight times from the US airports on our list:`}>
          <dl className="max-w-[42rem] gap-x-12 md:columns-2">
            {list.map((f) => (
              <div key={f.code} className="flex break-inside-avoid items-baseline justify-between gap-4 border-b border-dashed border-pencil py-2.5 text-[1.0625rem] leading-snug">
                <dt>
                  {f.city} <span className={small}>{f.code}</span>
                </dt>
                <dd className="whitespace-nowrap tabular-nums">{hoursText(f.hours)}</dd>
              </div>
            ))}
          </dl>
        </Part>
      )}
      {g && (
        <Part id="transfers" title="From the airport into town">
          <ul className="max-w-[42rem]">
            {g.transfers.map((t) => (
              <li key={t.option} className={`${item} py-5`}>
                <h3 className={h3}>{t.option}</h3>
                <p className={`${prose} mt-1`}>
                  About {t.minutes} minutes, {t.cost}.{t.notes ? ` ${t.notes}.` : ""}
                </p>
              </li>
            ))}
          </ul>
        </Part>
      )}
      {a && (
        <Part id="around" title="Getting around">
          <div className={`${text} space-y-4`}>
            <p>{a.summary}</p>
            <p>
              <strong>By car.</strong> {a.car}
            </p>
            {a.passes && (
              <p>
                <strong>Passes.</strong> {a.passes}
              </p>
            )}
          </div>
        </Part>
      )}
      {g && (
        <Part id="entry" title="Entry rules">
          <p className={text}>{g.entryRules.summary}</p>
          <p className={`${small} mt-3`}>Checked {checkedOn(g.entryRules.asOf)}. Rules change, so check before you fly.</p>
          <a href={g.entryRules.url} rel="noreferrer" className={`${tapLink} text-[1.0625rem] font-semibold`}>
            Read the official page
          </a>
        </Part>
      )}
    </>
  );
}

function Costs({ d }: { d: Destination }) {
  return (
    <>
      <Part id="day" title={`A day in ${d.name}, per person`} intro="Four ways to do it. Each covers a place to stay, food, getting around and sights. Flights are extra.">
        <ul className="grid gap-x-12 gap-y-10 md:grid-cols-2">
          {dayCosts(d).map((c) => (
            <li key={c.tier}>
              <h3 className={h3}>{c.name}</h3>
              <p className="mt-1.5">
                <span className="text-[2.25rem] leading-none font-extrabold tabular-nums [font-stretch:80%]">{c.total.local}</span>
                {c.total.usd && <span className="ml-2.5 text-base text-soft">about {c.total.usd} a day</span>}
              </p>
              <p className="mt-2 text-base leading-relaxed text-soft">{c.note}</p>
              <dl className="mt-3 border-t border-dashed border-pencil">
                {c.parts.map((x) => (
                  <div key={x.label} className="flex items-baseline justify-between gap-4 border-b border-dashed border-pencil py-2 text-base leading-snug">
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
        <Part id="everyday" title="Everyday prices">
          <dl className="max-w-[42rem] border-t border-dashed border-pencil">
            {d.everydayPrices.map((x) => (
              <div key={x.item} className="flex items-baseline justify-between gap-4 border-b border-dashed border-pencil py-2.5 text-[1.0625rem] leading-snug">
                <dt>{x.item}</dt>
                <dd className="text-right tabular-nums">{priceText(price(d, x.price))}</dd>
              </div>
            ))}
          </dl>
          <p className={`${small} mt-4 max-w-[42rem]`}>Sample prices in {currencyName(d)}. Dollar figures use a sample exchange rate and are rounded.</p>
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
        <Part id="advice" title="The official advice">
          <p className={text}>
            <strong>US State Department: Level {a.level} of 4.</strong> {a.summary}
          </p>
          <p className={`${small} mt-3`}>Checked {checkedOn(a.asOf)}.</p>
          <a href={a.url} rel="noreferrer" className={`${tapLink} text-[1.0625rem] font-semibold`}>
            Read the full advisory
          </a>
        </Part>
      )}
      {p && (
        <Part id="watch" title="What to watch for">
          <div className={`${text} space-y-4`}>
            <p>{p.safetyNotes}</p>
            <p>
              <strong>Common scams.</strong> {p.scams}
            </p>
          </div>
        </Part>
      )}
      {p && (
        <Part id="access" title="Getting around with wheels or a stroller">
          <div className={`${text} space-y-4`}>
            <p>{p.accessibility}</p>
            {d.notForNote && d.notFor.includes("limited-mobility") && <p>{d.notForNote}</p>}
          </div>
        </Part>
      )}
      {p && (
        <Part id="practical" title="The practical bits">
          <Facts
            className="max-w-[42rem]"
            facts={[
              { label: "In an emergency", value: p.emergency },
              { label: "Tap water", value: p.tapWater },
              { label: "Tipping", value: p.tipping },
              { label: "Language", value: p.languages },
              { label: "Plugs", value: p.plugs },
              { label: "Money", value: currencyName(d) },
            ]}
          />
        </Part>
      )}
    </>
  );
}

function Reviews({ d }: { d: Destination }) {
  const experts = d.expertReviews ?? [];
  const travelers = d.travelerReviews ?? [];
  return (
    <>
      {experts.length > 0 && (
        <Part id="experts" title="What the experts say">
          <ul className="max-w-[42rem]">
            {experts.map((r) => (
              <li key={r.expert} className={item}>
                <blockquote className="text-[1.25rem] leading-[1.4] font-semibold">“{r.summary}”</blockquote>
                <p className="mt-3 text-[1.0625rem] leading-snug">
                  <strong>{r.expert}</strong>, {r.role}
                </p>
                <p className="mt-3 text-[1.0625rem] leading-snug">
                  <strong>{r.kind === "estimated" ? "Our estimate" : "The expert's rating"}: {r.scores.overall} out of 5.</strong>{" "}
                  {r.kind === "estimated" ? "We worked this out from the expert's published review. It is not the expert's own rating." : ""}
                </p>
                <Meta items={scoreList(r.scores).filter((x) => !x.startsWith("Overall"))} className="mt-2" />
                {r.sourceUrl && (
                  <a href={r.sourceUrl} rel="noreferrer" className={`${tapLink} text-[1.0625rem] font-semibold`}>
                    Read {r.expert}&apos;s review
                  </a>
                )}
              </li>
            ))}
          </ul>
        </Part>
      )}
      {travelers.length > 0 && (
        <Part id="travelers" title="What travelers say">
          <ul className="max-w-[42rem]">
            {travelers.map((r, i) => (
              <li key={i} className={item}>
                <blockquote className={prose}>“{r.text}”</blockquote>
                <p className="mt-3 text-base leading-snug">
                  <strong>{r.author}</strong>, {travelerLabel(r.travelerType).toLowerCase()}, {r.tripDays} days in {reviewMonth(r.month)}
                </p>
                <Meta items={[`${r.scores.overall} out of 5`, r.verified ? "Trip verified" : "Trip not verified", r.wouldReturn ? "Would go back" : "Wouldn't go back"]} className="mt-1.5" />
              </li>
            ))}
          </ul>
          <p className={`${small} mt-6`}>These reviews are samples written for the first build. Real ones will replace them.</p>
        </Part>
      )}
    </>
  );
}

/** Whether a tab carries a map. Those tabs leave the photo out, so a page never carries both. */
export function chapterHasMap(d: Destination, tab: TabKey): boolean {
  if (!hasMap(d.slug)) return false;
  // Cities with listings have a map layer, so their food and events picks go on the map too.
  const listed = d.slug in CITIES;
  return tab === "things-to-do" || (tab === "where-to-stay" && (listed || hoodPins(d).length >= 3)) || (listed && (tab === "food" || tab === "events"));
}

export async function ChapterBody({ d, tab }: { d: Destination; tab: TabKey }) {
  const g = await guideListings(d);
  switch (tab) {
    case "when-to-go":
      return <WhenToGo d={d} />;
    case "things-to-do":
      return <ThingsToDo d={d} g={g} />;
    case "events":
      return <Events d={d} g={g} />;
    case "where-to-stay":
      return <WhereToStay d={d} g={g} />;
    case "food":
      return <Food d={d} g={g} />;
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
