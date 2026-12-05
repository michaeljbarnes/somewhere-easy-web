import Link from "next/link";
import type { ReactNode } from "react";
import type { Destination, Place, TabKey } from "@/lib/types";
import { RATING_LABELS, TRAVELER_TYPE_LABELS, TRAVELER_TYPES } from "@/lib/types";
import { getDestination, placeById, placesFor } from "@/lib/content";
import type { RatingSummary } from "@/lib/ratings";
import { Money } from "@/components/Money";
import {
  bestMonthIdx,
  cToF,
  dayRange,
  easeFacets,
  firstSentence,
  joinList,
  lowerFirst,
  MONTHS_LONG,
  MONTHS_SHORT,
  noEndDot,
  reviewMonth,
  symbolFor,
  tierOf,
  tierTotal,
  TRAVELER_SHORT,
  worstMonthIdx,
} from "../../_shared/data";
import { bookAhead } from "../../_shared/guides";
import { cCompare, cGuide } from "../../_shared/paths";
import { CurrencySelect, FlightTime, HomeCity } from "../../_shared/prefs";
import { DaysChooser, GoChooser, MonthChooser, StayChooser, TierChooser } from "./brief";
import { DECISIONS } from "./decisions";
import { Arrow, Evidence, Leader, Mark, Reason, textLink, Ticks, Verdict } from "./kit";

// Every tab opens the same way: the answer, the reason, the traveler's own call,
// then the evidence. The answers are assembled from the guide record.

export interface TabProps {
  d: Destination;
  ratings: RatingSummary;
  other?: Destination;
}

/** The short answer to each decision, reused by the overview, the home page and the planner desk. */
export function answers(d: Destination): Record<"go" | "month" | "days" | "base" | "tier", ReactNode> {
  const months = d.months ?? [];
  const best = bestMonthIdx(months);
  const mid = tierOf(d, "Mid");
  const hood = firstVisitHood(d);
  return {
    go: goWords(d).plain,
    month: best.length <= 4 ? joinList(best.map((i) => MONTHS_LONG[i])) : joinList(best.map((i) => MONTHS_SHORT[i])),
    days: `${d.daysNeeded} days`,
    base: hood ? hood.name : "See the options",
    tier: mid && d.currency ? (
      <>
        About <Money amount={tierTotal(mid)} currency={d.currency} /> a day
      </>
    ) : (
      "See the costs"
    ),
  };
}

function goWords(d: Destination): { plain: string; rich: ReactNode } {
  const e = d.ease?.overall ?? 3;
  if (e >= 5) return { plain: "Yes. About as easy as travel gets", rich: <>Yes. About <Mark>as easy as travel gets</Mark>.</> };
  if (e >= 4) return { plain: "Yes. An easy trip", rich: <>Yes. This is <Mark>an easy trip</Mark>.</> };
  if (e >= 3) return { plain: "Yes, with some planning", rich: <>Yes, <Mark>with some planning</Mark>.</> };
  if (e >= 2) return { plain: "Maybe. It takes real effort", rich: <>Maybe. It takes <Mark>real effort</Mark>.</> };
  return { plain: "Only if you're ready for hard work", rich: <>Only if you&apos;re ready for <Mark>hard work</Mark>.</> };
}

function firstVisitHood(d: Destination) {
  return d.neighborhoods?.find((h) => h.bestFor.includes("first-trip-abroad")) ?? d.neighborhoods?.[0];
}

const List = ({ children }: { children: ReactNode }) => <ul className="divide-y divide-b-line border-y border-b-line">{children}</ul>;

function PlaceRow({ p, s }: { p: Place; s: string }) {
  const flags = [p.kidFriendly && "Good with kids", p.rainyDay && "Works in rain", p.stepFree && "Step-free"].filter(Boolean) as string[];
  return (
    <li className="grid gap-x-6 gap-y-1 py-4 sm:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
      <div>
        <h3 className="font-b-display text-[1.35rem] leading-tight font-medium">{p.name}</h3>
        <p className="mt-1 font-b-mono text-xs text-b-muted">
          {p.timeNeeded} · {p.priceLevel === 0 ? "Free" : s.repeat(p.priceLevel)} · {p.neighborhood}
        </p>
      </div>
      <div className="text-[15px]">
        <p>
          {p.description} <span className="text-b-muted">{p.why}</span>
        </p>
        {(p.bookAhead || flags.length > 0) && (
          <p className="mt-1.5 text-sm">
            {p.bookAhead && (
              <span className="mr-3 font-medium">
                <Mark>Book ahead</Mark> {lowerFirst(p.bookAhead)}
              </span>
            )}
            <span className="text-b-muted">{flags.join(" · ")}</span>
          </p>
        )}
      </div>
    </li>
  );
}

function Go({ d, ratings, other }: TabProps) {
  const a = answers(d);
  const facets = [...easeFacets(d)].sort((x, y) => x.score - y.score);
  const top = placesFor(d.slug).filter((p) => p.tier === "must-see").slice(0, 5);
  return (
    <>
      <div className="space-y-5">
        <Verdict>{goWords(d).rich}</Verdict>
        <Reason>{d.summary}</Reason>
        <p className="text-sm text-b-muted">
          Ease {d.ease?.overall} of 5{ratings.overall !== null && <> · Rated {ratings.overall.toFixed(1)} of 5 from {ratings.count} reviews</>}
        </p>
      </div>

      <GoChooser slug={d.slug} name={d.name} compareHref={other ? cCompare(1, d.slug, other.slug) : cGuide(1, d)} nextHref={cGuide(1, d, "when-to-go")} />

      <Evidence title="Our answers to the other four" note="Change any of them. It's your trip.">
        <ol className="divide-y divide-b-line border-y border-b-line">
          {DECISIONS.slice(1).map((x) => (
            <li key={x.key}>
              <Link href={cGuide(1, d, x.tab)} className="group grid grid-cols-[2rem_minmax(0,1fr)_auto] items-baseline gap-x-2 py-3.5 hover:bg-b-pen-soft/60">
                <span className="font-b-mono text-[11px] text-b-muted">{x.n}</span>
                <span>
                  <span className="block text-sm text-b-muted">{x.asks}</span>
                  <span className="block font-b-display text-[1.45rem] leading-tight">{a[x.key]}</span>
                </span>
                <Arrow className="self-center text-b-pen transition-transform group-hover:translate-x-0.5" />
              </Link>
            </li>
          ))}
        </ol>
      </Evidence>

      <Evidence title="What takes effort, and what doesn't" note="Hardest first">
        <List>
          {facets.map((f) => (
            <li key={f.key} className="grid grid-cols-[minmax(0,1fr)_auto] gap-x-4 gap-y-0.5 py-3 sm:grid-cols-[11rem_auto_minmax(0,1fr)] sm:items-baseline">
              <span className="font-medium">{f.label}</span>
              <span className="flex items-center gap-2 font-b-mono text-xs">
                <Ticks value={f.score} /> {f.score}/5
              </span>
              <span className="col-span-2 text-[15px] text-b-muted sm:col-span-1">{f.note}</span>
            </li>
          ))}
        </List>
      </Evidence>

      <Evidence title="Who it suits">
        <div className="grid gap-6 sm:grid-cols-2">
          <div>
            <h3 className="text-sm font-semibold">Easy for</h3>
            <p className="mt-1 font-b-display text-xl leading-snug">{joinList(d.goodFor.map((t) => lowerFirst(TRAVELER_TYPE_LABELS[t])), "and")}.</p>
          </div>
          {d.notFor.length > 0 && (
            <div>
              <h3 className="text-sm font-semibold text-b-warn">Harder for</h3>
              <p className="mt-1 font-b-display text-xl leading-snug">{joinList(d.notFor.map((t) => lowerFirst(TRAVELER_TYPE_LABELS[t])), "and")}.</p>
              {d.notForNote && <p className="mt-1.5 text-[15px] text-b-muted">{d.notForNote}</p>}
            </div>
          )}
        </div>
      </Evidence>

      <Evidence title="Why go">
        <ol className="space-y-3">
          {d.whyGo.map((w, i) => (
            <li key={w} className="grid grid-cols-[2rem_minmax(0,1fr)] items-baseline">
              <span className="font-b-mono text-[11px] text-b-muted">{String.fromCharCode(97 + i)}.</span>
              <span className="font-b-display text-xl leading-snug">{w}.</span>
            </li>
          ))}
        </ol>
      </Evidence>

      {top.length > 0 && (
        <Evidence
          title="Don't miss"
          note={
            <Link href={cGuide(1, d, "things-to-do")} className={textLink}>
              All things to do
            </Link>
          }
        >
          <List>
            {top.map((p) => (
              <li key={p.id} className="grid gap-x-6 py-3 sm:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] sm:items-baseline">
                <span className="font-b-display text-xl leading-tight">{p.name}</span>
                <span className="text-[15px] text-b-muted">{p.why}</span>
              </li>
            ))}
          </List>
        </Evidence>
      )}
    </>
  );
}

function When({ d }: TabProps) {
  const months = d.months!;
  const best = bestMonthIdx(months);
  const worst = worstMonthIdx(months);
  const top = months[best[0]].rating;
  const worstNote = worst.map((i) => months[i].note).find(Boolean);
  const events = [...(d.events ?? [])].sort((a, b) => a.month - b.month);
  return (
    <>
      <div className="space-y-5">
        <Verdict>
          Go in <Mark>{joinList(best.map((i) => MONTHS_LONG[i]))}</Mark>.
        </Verdict>
        <Reason>
          {best.length > 1 ? "They rate" : "It rates"} {top} of 5 when you weigh weather, crowds and prices together.
          {worst.length < 5 && (
            <>
              {" "}
              Think twice about {joinList(worst.map((i) => MONTHS_LONG[i]), "and")}
              {worstNote ? `: ${lowerFirst(noEndDot(worstNote))}.` : "."}
            </>
          )}
        </Reason>
      </div>

      <MonthChooser slug={d.slug} name={d.name} months={months.map((m) => ({ rating: m.rating }))} picks={best} />

      <Evidence title="Month by month" note="Average highs and lows. Crowds and prices out of 5.">
        <ol className="divide-y divide-b-line border-y border-b-line">
          {months.map((m, i) => (
            <li
              key={i}
              className="grid grid-cols-[minmax(0,1fr)_auto] gap-x-4 gap-y-1 py-3 sm:grid-cols-[7rem_5.5rem_minmax(0,1fr)] sm:items-baseline lg:grid-cols-[7rem_5.5rem_13rem_minmax(0,1fr)]"
            >
              <span className="font-b-display text-xl leading-tight">{best.includes(i) ? <Mark>{MONTHS_LONG[i]}</Mark> : MONTHS_LONG[i]}</span>
              <span className="flex items-center gap-2 font-b-mono text-xs">
                <Ticks value={m.rating} label={`Rated ${m.rating} of 5`} /> {m.rating}/5
              </span>
              <span className="col-span-2 font-b-mono text-xs text-b-muted sm:col-span-1">
                {cToF(m.highC)}° / {cToF(m.lowC)}°F · {m.rainDays} rain days · crowds {m.crowds} · prices {m.prices}
              </span>
              {m.note && <span className="col-span-2 text-[15px] sm:col-span-3 sm:col-start-1 lg:col-span-1 lg:col-start-auto">{m.note}</span>}
            </li>
          ))}
        </ol>
      </Evidence>

      {events.length > 0 && (
        <Evidence
          title="What's on"
          note={
            <Link href={cGuide(1, d, "events")} className={textLink}>
              All events
            </Link>
          }
        >
          <List>
            {events.map((e) => (
              <li key={e.name} className="grid grid-cols-[3rem_minmax(0,1fr)] items-baseline gap-x-3 py-3">
                <span className="font-b-mono text-xs text-b-muted uppercase">{MONTHS_SHORT[e.month - 1]}</span>
                <span>
                  <span className="font-medium">{e.name}.</span> <span className="text-b-muted">{e.description}</span>
                </span>
              </li>
            ))}
          </List>
        </Evidence>
      )}
    </>
  );
}

function Days({ d }: TabProps) {
  const all = placesFor(d.slug);
  const must = all.filter((p) => p.tier === "must-see");
  const book = bookAhead(d.slug);
  const range = dayRange(d.daysNeeded) ?? [3, 4];
  const options = Array.from({ length: range[1] - range[0] + 4 }, (_, i) => Math.max(1, range[0] - 1) + i);
  const s = symbolFor(d);
  const groups = [
    ["must-see", "Must see"],
    ["worth-it", "Worth it"],
    ["interest", "If it's your thing"],
  ] as const;
  return (
    <>
      <div className="space-y-5">
        <Verdict>
          Give it <Mark>{d.daysNeeded} days</Mark>.
        </Verdict>
        <Reason>
          That covers the {must.length} must-sees without rushing.{" "}
          {book.length > 0 && (
            <>
              {book.length} {book.length === 1 ? "thing needs" : "things need"} booking before you fly.
            </>
          )}
        </Reason>
      </div>

      <DaysChooser slug={d.slug} name={d.name} options={options} range={range} />

      {book.length > 0 && (
        <Evidence title="Book before you fly" note="These sell out">
          <List>
            {book.map((p) => (
              <li key={p.id} className="py-3">
                <Leader label={<span className="font-b-display text-xl leading-tight">{p.name}</span>}>
                  <span className="text-sm">{p.bookAhead}</span>
                </Leader>
              </li>
            ))}
          </List>
        </Evidence>
      )}

      {d.itineraries?.map((it) => (
        <Evidence key={it.days} title={`${d.name} in ${it.days} days`} note="A plan that works. Reorder it with the planner.">
          <ol className="grid gap-x-8 gap-y-6 md:grid-cols-3">
            {it.plan.map((day, i) => (
              <li key={i} className="border-t border-b-line pt-3">
                <p className="font-b-mono text-[11px] tracking-[0.14em] text-b-muted uppercase">Day {i + 1}</p>
                <h3 className="mt-1 font-b-display text-[1.4rem] leading-tight font-medium">{day.title}</h3>
                <ol className="mt-2 list-decimal space-y-0.5 pl-5 text-[15px]">
                  {day.placeIds.map((id) => (
                    <li key={id}>{placeById(id)?.name ?? id}</li>
                  ))}
                </ol>
                {day.notes && <p className="mt-2 text-sm text-b-muted">{day.notes}</p>}
              </li>
            ))}
          </ol>
        </Evidence>
      ))}

      {groups.map(([tier, title]) => {
        const list = all.filter((p) => p.tier === tier);
        if (!list.length) return null;
        return (
          <Evidence key={tier} title={title} note={`${list.length} ${list.length === 1 ? "place" : "places"}`}>
            <List>
              {list.map((p) => (
                <PlaceRow key={p.id} p={p} s={s} />
              ))}
            </List>
          </Evidence>
        );
      })}

      {d.dayTrips?.length ? (
        <Evidence title="Day trips" note="Each costs you a day">
          <List>
            {d.dayTrips.map((t) => {
              const linked = getDestination(t.destination);
              return (
                <li key={t.destination} className="py-3">
                  <Leader
                    label={
                      <span>
                        <span className="font-b-display text-xl leading-tight">
                          {linked ? (
                            <Link href={cGuide(1, linked)} className={textLink}>
                              {linked.name}
                            </Link>
                          ) : (
                            t.destination
                          )}
                        </span>{" "}
                        <span className="text-sm text-b-muted">{t.how}</span>
                      </span>
                    }
                  >
                    {t.travelTime}
                  </Leader>
                </li>
              );
            })}
          </List>
        </Evidence>
      ) : null}
    </>
  );
}

function Stay({ d }: TabProps) {
  const hoods = d.neighborhoods ?? [];
  const pick = firstVisitHood(d);
  const firstVisit = pick?.bestFor.includes("first-trip-abroad");
  const byType = TRAVELER_TYPES.map((t) => [t, hoods.filter((h) => h.bestFor.includes(t)).map((h) => h.name)] as const).filter(([, list]) => list.length);
  return (
    <>
      {pick && (
        <div className="space-y-5">
          <Verdict>
            {firstVisit ? "First visit? Stay in " : "Start with "}
            <Mark>{pick.name}</Mark>.
          </Verdict>
          <Reason>
            {noEndDot(pick.pros)}. The trade-off: {lowerFirst(noEndDot(pick.cons))}.
          </Reason>
        </div>
      )}

      <StayChooser slug={d.slug} name={d.name} hoods={hoods} symbol={symbolFor(d)} pick={pick?.name ?? ""} />

      <Evidence title="By who's traveling">
        <List>
          {byType.map(([t, list]) => (
            <li key={t} className="grid gap-x-6 py-3 sm:grid-cols-[14rem_minmax(0,1fr)] sm:items-baseline">
              <span className="text-[15px] text-b-muted">{TRAVELER_TYPE_LABELS[t]}</span>
              <span className="font-b-display text-xl leading-snug">{joinList(list)}</span>
            </li>
          ))}
        </List>
      </Evidence>
    </>
  );
}

function Costs({ d }: TabProps) {
  const cur = d.currency ?? "USD";
  const mid = tierOf(d, "Mid");
  const low = tierOf(d, "Budget");
  const parts = [
    ["Stay", "stay"],
    ["Food", "food"],
    ["Transport", "transport"],
    ["Activities", "activities"],
  ] as const;
  return (
    <>
      {mid && (
        <div className="space-y-5">
          <Verdict>
            Plan on about{" "}
            <Mark>
              <Money amount={tierTotal(mid)} currency={cur} />
            </Mark>{" "}
            a day.
          </Verdict>
          <Reason>
            Per person, sharing a double room, before flights. That&apos;s a mid-range trip.
            {low && (
              <>
                {" "}
                A careful one runs about <Money amount={tierTotal(low)} currency={cur} />.
              </>
            )}
          </Reason>
        </div>
      )}

      <TierChooser slug={d.slug} name={d.name} tiers={d.budget ?? []} currency={cur} />

      <Evidence
        title="Where a day's money goes"
        note={
          <label className="inline-flex items-center gap-2">
            Show in
            <CurrencySelect local={d.currency} className="rounded-md border border-b-edge bg-b-card px-2 py-1 text-sm text-b-ink" />
          </label>
        }
      >
        <div className="grid gap-x-8 gap-y-6 sm:grid-cols-2">
          {d.budget?.map((b) => (
            <div key={b.tier} className="border-t border-b-line pt-3">
              <div className="flex items-baseline justify-between gap-3">
                <h3 className="font-b-display text-[1.4rem] leading-tight font-medium">{b.tier === "Mid" ? <Mark>{b.tier}</Mark> : b.tier}</h3>
                <span className="font-b-display text-[1.4rem] tabular-nums">
                  <Money amount={tierTotal(b)} currency={cur} />
                </span>
              </div>
              <div className="mt-2 space-y-1 text-[15px] text-b-muted">
                {parts.map(([label, key]) => (
                  <Leader key={key} label={label}>
                    <Money amount={b[key]} currency={cur} />
                  </Leader>
                ))}
              </div>
            </div>
          ))}
        </div>
      </Evidence>

      {d.everydayPrices && (
        <Evidence title="Everyday prices">
          <div className="grid gap-x-10 gap-y-2 text-[15px] sm:grid-cols-2">
            {d.everydayPrices.map((p) => (
              <Leader key={p.item} label={p.item}>
                <Money amount={p.price} currency={cur} />
              </Leader>
            ))}
          </div>
        </Evidence>
      )}
    </>
  );
}

function GettingAround({ d }: TabProps) {
  const g = d.gettingThere;
  const ga = d.gettingAround;
  return (
    <>
      {ga && (
        <div className="space-y-5">
          <Verdict>
            <Mark>{noEndDot(firstSentence(ga.summary))}</Mark>.
          </Verdict>
          <Reason>{ga.summary.slice(firstSentence(ga.summary).length).trim() || ga.car}</Reason>
          <p className="flex items-center gap-2 text-sm text-b-muted">
            Walkability <Ticks value={ga.walkability} /> {ga.walkability}/5
          </p>
        </div>
      )}

      {g && (
        <Evidence title="Getting there">
          <dl className="grid gap-x-10 gap-y-5 sm:grid-cols-2">
            <div>
              <dt className="text-sm text-b-muted">
                From <HomeCity />
              </dt>
              <dd className="font-b-display text-[1.6rem] leading-tight">
                <FlightTime to={d} />
              </dd>
            </div>
            <div>
              <dt className="text-sm text-b-muted">Airports</dt>
              <dd className="font-b-display text-xl leading-snug">{g.airports.map((a) => `${a.name} (${a.code})`).join(", ")}</dd>
            </div>
          </dl>
        </Evidence>
      )}

      {g && (
        <Evidence title="From the airport to your door">
          <List>
            {g.transfers.map((t) => (
              <li key={t.option} className="grid gap-x-6 gap-y-0.5 py-3 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-baseline">
                <span>
                  <span className="font-b-display text-xl leading-tight">{t.option}</span>
                  {t.notes && <span className="block text-[15px] text-b-muted">{t.notes}</span>}
                </span>
                <span className="font-b-mono text-xs">
                  {t.minutes} min · {t.cost}
                </span>
              </li>
            ))}
          </List>
        </Evidence>
      )}

      {g && (
        <Evidence title="Entry rules for US travelers" note={`Checked ${g.entryRules.asOf}`}>
          <p className="max-w-[40rem] text-[17px] leading-relaxed">{g.entryRules.summary}</p>
          <p className="mt-2">
            <a href={g.entryRules.url} target="_blank" rel="noreferrer" className={textLink}>
              Read the official page
            </a>
          </p>
        </Evidence>
      )}

      {ga && (
        <Evidence title="Driving and passes">
          <div className="max-w-[40rem] space-y-2 text-[17px] leading-relaxed">
            <p>{ga.car}</p>
            {ga.passes && <p>{ga.passes}</p>}
          </div>
        </Evidence>
      )}
    </>
  );
}

function Food({ d }: TabProps) {
  if (!d.food) return null;
  const [first, ...rest] = d.food.dishes;
  return (
    <>
      <div className="space-y-5">
        <Verdict>
          Start with <Mark>{lowerFirst(first.name)}</Mark>.
        </Verdict>
        <Reason>{first.note}.</Reason>
      </div>
      <Evidence title="Then work through these">
        <List>
          {rest.map((x) => (
            <li key={x.name} className="grid gap-x-6 py-3 sm:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] sm:items-baseline">
              <span className="font-b-display text-xl leading-tight">{x.name}</span>
              <span className="text-[15px] text-b-muted">{x.note}</span>
            </li>
          ))}
        </List>
      </Evidence>
      <Evidence title="Good to know">
        <p className="max-w-[40rem] text-[17px] leading-relaxed">{d.food.tips}</p>
      </Evidence>
    </>
  );
}

function Events({ d }: TabProps) {
  const events = [...(d.events ?? [])].sort((a, b) => a.month - b.month);
  const counts = events.reduce<Record<number, number>>((acc, e) => ({ ...acc, [e.month]: (acc[e.month] ?? 0) + 1 }), {});
  const max = Math.max(0, ...Object.values(counts));
  const busiest = Object.entries(counts)
    .filter(([, n]) => n === max && max > 1)
    .map(([m]) => MONTHS_LONG[Number(m) - 1]);
  return (
    <>
      <div className="space-y-5">
        <Verdict>
          {busiest.length ? (
            <>
              Most happens in <Mark>{joinList(busiest, "and")}</Mark>.
            </>
          ) : (
            <>
              <Mark>{events.length} dates</Mark> worth planning around.
            </>
          )}
        </Verdict>
        <Reason>Recurring festivals and seasonal moments. They raise prices and crowds, so decide if you want to be there for them or miss them.</Reason>
      </div>
      <Evidence title="Through the year" note="Dated listings for your trip come next">
        <List>
          {events.map((e) => (
            <li key={e.name} className="grid grid-cols-[3rem_minmax(0,1fr)] items-baseline gap-x-3 py-3.5">
              <span className="font-b-mono text-xs text-b-muted uppercase">{MONTHS_SHORT[e.month - 1]}</span>
              <span>
                <span className="block font-b-display text-xl leading-tight">{e.name}</span>
                <span className="text-[15px] text-b-muted">{e.description}</span>
              </span>
            </li>
          ))}
        </List>
      </Evidence>
    </>
  );
}

// The State Department's own names for its four levels.
const ADVISORY_LEVELS = { 1: "normal precautions", 2: "increased caution", 3: "reconsider travel", 4: "do not travel" } as const;

function Safety({ d }: TabProps) {
  const a = d.advisory;
  const p = d.practical;
  return (
    <>
      {a && (
        <div className="space-y-5">
          <Verdict>
            <Mark>Level {a.level} of 4</Mark>: {ADVISORY_LEVELS[a.level]}.
          </Verdict>
          <Reason>
            The US travel advisory says: {lowerFirst(a.summary)} Levels run from 1 (normal precautions) to 4 (do not travel). Many popular
            European countries sit at Level 2.
          </Reason>
          <p className="text-sm text-b-muted">
            <a href={a.url} target="_blank" rel="noreferrer" className={textLink}>
              Read the State Department page
            </a>{" "}
            · checked {a.asOf}
          </p>
        </div>
      )}
      {p && (
        <Evidence title="On the ground">
          <dl className="grid gap-x-10 gap-y-6 sm:grid-cols-2">
            {(
              [
                ["Staying safe", p.safetyNotes],
                ["Common scams", p.scams],
                ["Emergency number", p.emergency],
                ["Accessibility", p.accessibility],
              ] as const
            ).map(([k, v]) => (
              <div key={k} className="border-t border-b-line pt-3">
                <dt className="text-sm text-b-muted">{k}</dt>
                <dd className="mt-1 font-b-display text-xl leading-snug">{v}</dd>
              </div>
            ))}
          </dl>
        </Evidence>
      )}
      {p && (
        <Evidence title="Practical basics">
          <div className="grid gap-x-10 gap-y-2 text-[15px] sm:grid-cols-2">
            {(
              [
                ["Language", p.languages],
                ["Plugs", p.plugs],
                ["Tap water", p.tapWater],
                ["Currency", d.currency ?? ""],
              ] as const
            ).map(([k, v]) => (
              <div key={k} className="grid grid-cols-[6rem_minmax(0,1fr)] gap-x-3 border-t border-b-line py-2">
                <span className="text-b-muted">{k}</span>
                <span>{v}</span>
              </div>
            ))}
            <div className="grid grid-cols-[6rem_minmax(0,1fr)] gap-x-3 border-t border-b-line py-2 sm:col-span-2">
              <span className="text-b-muted">Tipping</span>
              <span>{p.tipping}</span>
            </div>
          </div>
        </Evidence>
      )}
    </>
  );
}

const scoreLine = (scores: Record<string, number | undefined>) =>
  Object.entries(scores)
    .filter(([k]) => k !== "overall")
    .map(([k, v]) => `${RATING_LABELS[k as keyof typeof RATING_LABELS]} ${v}`)
    .join(" · ");

function Reviews({ d, ratings }: TabProps) {
  return (
    <>
      <div className="space-y-5">
        <Verdict>
          <Mark>{ratings.overall?.toFixed(1) ?? "No score"}</Mark> out of 5.
        </Verdict>
        <Reason>
          Experts {ratings.expertOverall?.toFixed(1) ?? "n/a"}, travelers {ratings.travelerOverall?.toFixed(1) ?? "n/a"}, blended evenly across{" "}
          {ratings.count} reviews. Every review is shown, good or bad.
        </Reason>
      </div>

      <Evidence title="Score by category">
        <div className="grid gap-x-10 gap-y-2 text-[15px] sm:grid-cols-2">
          {ratings.categories.map((c) => (
            <Leader key={c.key} label={RATING_LABELS[c.key]}>
              <span className="inline-flex items-center gap-2">
                <Ticks value={c.value} /> {c.value.toFixed(1)}
              </span>
            </Leader>
          ))}
        </div>
      </Evidence>

      <Evidence title="Expert reviews" note="Estimated scores are our reading of a published review, not the expert's own.">
        <List>
          {d.expertReviews?.map((r) => (
            <li key={r.expert} className="grid gap-x-6 gap-y-1 py-4 sm:grid-cols-[minmax(0,1fr)_auto]">
              <div>
                <h3 className="font-b-display text-[1.35rem] leading-tight font-medium">{r.expert}</h3>
                <p className="text-sm text-b-muted">{r.role}</p>
                <p className="mt-2 text-[17px]">{r.summary}</p>
                <p className="mt-1.5 font-b-mono text-xs text-b-muted">{scoreLine(r.scores)}</p>
              </div>
              <div className="sm:text-right">
                <p className="font-b-display text-3xl tabular-nums">{r.scores.overall.toFixed(1)}</p>
                <p className="font-b-mono text-[11px] tracking-[0.1em] uppercase">
                  {r.kind === "claimed" ? "Their own score" : <Mark>Estimated by us</Mark>}
                </p>
                {r.kind === "estimated" && r.sourceUrl && (
                  <a href={r.sourceUrl} target="_blank" rel="noreferrer" className={`${textLink} text-sm`}>
                    Their review
                  </a>
                )}
              </div>
            </li>
          ))}
        </List>
      </Evidence>

      <Evidence title="Traveler reviews" note="Verified means we confirmed the trip.">
        <List>
          {d.travelerReviews?.map((r, i) => (
            <li key={i} className="py-4">
              <p className="font-b-display text-[1.45rem] leading-snug">&ldquo;{r.text}&rdquo;</p>
              <p className="mt-2 text-sm">
                <span className="font-medium">{r.scores.overall} of 5</span> · {TRAVELER_SHORT[r.travelerType]} · {r.tripDays} days · {reviewMonth(r.month)}
                {r.verified && " · Verified trip"}
                {!r.wouldReturn && <span className="text-b-warn"> · Wouldn&apos;t return</span>}
              </p>
              <p className="mt-1 font-b-mono text-xs text-b-muted">{scoreLine(r.scores)}</p>
            </li>
          ))}
        </List>
      </Evidence>
    </>
  );
}

export function TabBody({ tab, ...props }: TabProps & { tab: TabKey }) {
  switch (tab) {
    case "":
      return <Go {...props} />;
    case "when-to-go":
      return <When {...props} />;
    case "things-to-do":
      return <Days {...props} />;
    case "where-to-stay":
      return <Stay {...props} />;
    case "costs":
      return <Costs {...props} />;
    case "getting-around":
      return <GettingAround {...props} />;
    case "food":
      return <Food {...props} />;
    case "events":
      return <Events {...props} />;
    case "safety":
      return <Safety {...props} />;
    case "reviews":
      return <Reviews {...props} />;
  }
}
