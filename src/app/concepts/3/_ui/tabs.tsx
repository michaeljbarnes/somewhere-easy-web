import Link from "next/link";
import type { ReactNode } from "react";
import type { Destination, Place, TabKey } from "@/lib/types";
import { RATING_LABELS, TRAVELER_TYPE_LABELS } from "@/lib/types";
import { getDestination, placeById, placesFor } from "@/app/concepts/_shared/content";
import type { RatingSummary } from "@/lib/ratings";
import { Money } from "@/components/Money";
import { bestMonthIdx, cToF, joinList, lowerFirst, MONTHS_LONG, reviewMonth, shownCategories, tierOf, tierTotal, TRAVELER_SHORT, tripNotes, worstMonthIdx } from "../../_shared/data";
import { bookAhead } from "../../_shared/guides";
import { cChat, cCompare, cGuide } from "../../_shared/paths";
import { CurrencySelect, FlightTime, HomeCity } from "../../_shared/prefs";
import { DayMap, walkMinutes, YearBars } from "./charts";
import { Arrow, blackButton, Blocks, boxButton, h2, Leg, Line, link, mono, Row, Stop, stopTitle } from "./line";
import { STOPS, type Phase } from "./stops";

export interface TabProps {
  d: Destination;
  ratings: RatingSummary;
  other?: Destination;
}

const select = "border-2 border-t-ink bg-t-bg px-2 py-1.5 text-sm font-bold";

function Board({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section aria-label={title} className="border-2 border-t-ink">
      <p className={`bg-t-ink px-3 py-1.5 text-white ${mono}`}>{title}</p>
      <div className="px-3 py-2">{children}</div>
    </section>
  );
}

function Head({ title, note }: { title: string; note?: ReactNode }) {
  return (
    <div className="mb-5">
      <h2 className={h2}>{title}</h2>
      {note && <p className="mt-1.5 max-w-[40rem] text-[15px] text-t-muted">{note}</p>}
    </div>
  );
}

const firstHood = (d: Destination) => d.neighborhoods?.find((h) => h.bestFor.includes("first-trip-abroad")) ?? d.neighborhoods?.[0];
const fastest = (d: Destination) => (d.gettingThere ? [...d.gettingThere.transfers].sort((a, b) => a.minutes - b.minutes)[0] : undefined);

/** One plain fact for each stop, shown on the overview so the whole trip reads in one scroll. */
function stopFact(d: Destination, tab: TabKey, ratings: RatingSummary): ReactNode {
  const months = d.months ?? [];
  const mid = tierOf(d, "Mid");
  const quick = fastest(d);
  const places = placesFor(d.slug);
  switch (tab) {
    case "when-to-go":
      return `Best in ${joinList(bestMonthIdx(months).map((i) => MONTHS_LONG[i]), "and")}. Skip ${joinList(worstMonthIdx(months).map((i) => MONTHS_LONG[i]), "and")} if you can.`;
    case "costs":
      return mid && d.currency ? (
        <>
          About <Money amount={tierTotal(mid)} currency={d.currency} /> a day per person, mid-range.
        </>
      ) : null;
    case "safety":
      return d.advisory ? `US advisory level ${d.advisory.level} of 4. ${d.ease?.safety[1] ?? ""}` : null;
    case "getting-around":
      return (
        <>
          <FlightTime to={d} /> from <HomeCity />
          {quick ? `, then ${quick.minutes} minutes to the center.` : "."}
        </>
      );
    case "where-to-stay":
      return `${d.neighborhoods?.length ?? 0} neighborhoods. On a first visit, start with ${firstHood(d)?.name}.`;
    case "things-to-do":
      return `${places.filter((p) => p.tier === "must-see").length} must-sees, ${bookAhead(d.slug).length} to book ahead. Give it ${d.daysNeeded} days.`;
    case "food":
      return d.food ? `Start with ${lowerFirst(d.food.dishes[0].name)}.` : null;
    case "events":
      return `${d.events?.length ?? 0} dates through the year worth planning around.`;
    case "reviews":
      return `${ratings.overall?.toFixed(1) ?? "No score"} of 5 from ${ratings.count} reviews.`;
    default:
      return null;
  }
}

function Overview({ d, ratings, other }: TabProps) {
  const notes = tripNotes(d);
  const book = bookAhead(d.slug);
  const mid = tierOf(d, "Mid");
  const rest = STOPS.slice(1);
  let phase: Phase | null = null;
  return (
    <>
      <Board title={`${d.name} at a glance`}>
        <dl>
          <Row k={<>From <HomeCity /></>}>
            <FlightTime to={d} />
          </Row>
          <Row k="Give it">{d.daysNeeded} days</Row>
          <Row k="Best months">{joinList(bestMonthIdx(d.months ?? []).map((i) => MONTHS_LONG[i].slice(0, 3)), "and")}</Row>
          {mid && d.currency && (
            <Row k="Mid-range day">
              <Money amount={tierTotal(mid)} currency={d.currency} />
            </Row>
          )}
          <Row k="To book ahead">{book.length} things</Row>
          <Row k={`Rated, ${ratings.count} reviews`}>{ratings.overall?.toFixed(1) ?? "n/a"}/5</Row>
        </dl>
      </Board>

      {notes.length > 0 && (
        <section>
          <Head title="Already worked out for you" note="What you'd otherwise have to look up, in the order the trip meets it." />
          <ol className="grid gap-x-8 border-t-2 border-t-ink sm:grid-cols-2">
            {notes.map((f, i) => (
              <li key={f.key} className="grid grid-cols-[1.5rem_minmax(0,1fr)] gap-x-2 border-b border-t-rule py-3">
                <span className={`pt-1 ${mono}`}>{i + 1}</span>
                <div>
                  <h3 className="font-bold">{f.label}</h3>
                  <p className="text-[15px] text-t-muted">{f.note}</p>
                </div>
              </li>
            ))}
          </ol>
        </section>
      )}

      {book.length > 0 && (
        <section>
          <Head title="What to book before you fly" note="The sights and tables worth booking before you go. The time beside each is how far ahead to do it." />
          <Board title={`Book ahead · ${book.length}`}>
            <dl>
              {book.map((p) => (
                <div key={p.id} className="border-b border-t-rule py-2 last:border-b-0 sm:flex sm:items-baseline sm:justify-between sm:gap-6">
                  <dt className="font-bold">{p.name}</dt>
                  <dd className="text-[15px] text-t-muted sm:text-right">{p.bookAhead}</dd>
                </div>
              ))}
            </dl>
          </Board>
          <p className="mt-3">
            <Link href={`${cChat(3, d.slug)}?q=${encodeURIComponent("What should we book first?")}`} className={boxButton}>
              Have the planner put these in order <Arrow />
            </Link>
          </p>
        </section>
      )}

      <section>
        <Head title="The whole trip, stop by stop" note="Nine stops in the order you'll meet them. Each is its own page." />
        <Line label={`Stops on the ${d.name} line`}>
          {rest.map((s, i) => {
            const head = s.phase !== phase;
            phase = s.phase;
            return (
              <Stop key={s.tab} first={i === 0} mark={head ? "major" : "stop"}>
                {head && <p className={`${mono} text-t-muted`}>{s.phase}</p>}
                <h3 className={stopTitle}>
                  <Link href={cGuide(3, d, s.tab)} className={link}>
                    {s.name}
                  </Link>
                </h3>
                <p className="mt-1 max-w-[38rem] text-[16px]">{stopFact(d, s.tab, ratings)}</p>
              </Stop>
            );
          })}
          <Stop mark="terminal" last>
            <p className={`${mono} text-t-muted`}>End of the line</p>
            <h3 className={stopTitle}>The planner</h3>
            <p className="mt-1 max-w-[38rem] text-[16px]">It has read every stop above. Tell it your dates and who&apos;s going, and it puts the trip together.</p>
            <p className="mt-3 flex flex-wrap gap-2">
              <Link href={cChat(3, d.slug)} className={blackButton}>
                Plan {d.name} with the planner <Arrow />
              </Link>
              {other && (
                <Link href={cCompare(3, d.slug, other.slug)} className={boxButton}>
                  Or compare with {other.name}
                </Link>
              )}
            </p>
          </Stop>
        </Line>
      </section>

      <section>
        <Head title={`Who ${d.name} suits`} />
        <dl className="max-w-[40rem]">
          <Row k="Suits">{d.goodFor.map((t) => TRAVELER_SHORT[t]).join(", ")}</Row>
          {d.notFor.length > 0 && <Row k="Less suited to">{d.notFor.map((t) => TRAVELER_SHORT[t]).join(", ")}</Row>}
        </dl>
        {d.notForNote && <p className="mt-2 max-w-[40rem] text-[15px] text-t-muted">{d.notForNote}</p>}
      </section>

      <section>
        <Head title={`Why go to ${d.name}`} />
        <ul className="max-w-[40rem] space-y-2 text-[17px]">
          {d.whyGo.map((w) => (
            <li key={w} className="grid grid-cols-[1.5rem_minmax(0,1fr)]">
              <span aria-hidden className="mt-[0.7em] h-1 w-3 bg-(--line)" />
              {w}
            </li>
          ))}
        </ul>
      </section>
    </>
  );
}

function When({ d }: TabProps) {
  const months = d.months ?? [];
  const top = Math.max(...months.map((m) => m.rating));
  const best = bestMonthIdx(months);
  const worst = worstMonthIdx(months);
  return (
    <>
      <Board title="The year at a glance">
        <div className="py-2">
          <YearBars months={months} slug={d.slug} label={`${d.name}, month by month, out of 5`} />
        </div>
        <p className="border-t-2 border-t-ink pt-2 pb-1 text-[16px]">
          <strong>Best in {joinList(best.map((i) => MONTHS_LONG[i]), "and")}.</strong> Skip {joinList(worst.map((i) => MONTHS_LONG[i]), "and")} if you can. Each month is scored out of 5
          for weather, crowds and prices together.
        </p>
      </Board>

      <section>
        <Head title="The year, stop by stop" note="Average highs and lows. Crowds and prices out of 5, where 5 is the most. Festivals branch off the month they fall in." />
        <Line label={`${d.name}, January to December`}>
          {months.map((m, i) => {
            const events = (d.events ?? []).filter((e) => e.month === i + 1);
            return (
              <Stop key={i} first={i === 0} last={i === 11} mark={m.rating === top ? "major" : "stop"} pad="pb-6">
                <div className="flex flex-wrap items-center justify-between gap-x-4">
                  <h3 className={stopTitle}>{MONTHS_LONG[i]}</h3>
                  <Blocks value={m.rating} label={`${MONTHS_LONG[i]} rating`} />
                </div>
                <p className="font-t-mono text-xs text-t-muted">
                  {cToF(m.highC)}°/{cToF(m.lowC)}°F · {m.rainDays} rain days · crowds {m.crowds}/5 · prices {m.prices}/5
                </p>
                {m.note && <p className="mt-1 text-[16px]">{m.note}.</p>}
                {events.map((e) => (
                  <p key={e.name} className="mt-2 border-l-[3px] border-(--line) pl-3 text-[15px]">
                    <span className="font-bold">{e.name}.</span> <span className="text-t-muted">{e.description}.</span>
                  </p>
                ))}
              </Stop>
            );
          })}
        </Line>
      </section>
    </>
  );
}

const PARTS = [
  ["stay", "Stay", "bg-t-ink"],
  ["food", "Food", "bg-t-muted"],
  ["transport", "Transport", "bg-t-edge"],
  ["activities", "Things to do", "bg-t-rule"],
] as const;
const TIER_NAME = { Budget: "Budget", Mid: "Mid-range", Upscale: "Upscale", Luxury: "Luxury" } as const;

function Costs({ d }: TabProps) {
  const currency = d.currency ?? "USD";
  const tiers = d.budget ?? [];
  const max = Math.max(1, ...tiers.map(tierTotal));
  return (
    <>
      <p className="flex flex-wrap items-center gap-2 text-sm">
        <span className="text-t-muted">Show prices in</span>
        <CurrencySelect className={select} local={currency} />
      </p>
      <section>
        <Head title="A day, at four speeds" note="Per person, per day. Bars are drawn to the same scale so you can see the jump between levels." />
        <Line label="Daily budgets">
          {tiers.map((t, i) => {
            const total = tierTotal(t);
            return (
              <Stop key={t.tier} first={i === 0} last={i === tiers.length - 1} mark={t.tier === "Mid" ? "major" : "stop"}>
                <div className="flex flex-wrap items-baseline justify-between gap-x-4">
                  <h3 className={stopTitle}>{TIER_NAME[t.tier]}</h3>
                  <p className="font-t-mono text-[1.2rem] font-bold tabular-nums">
                    <Money amount={total} currency={currency} />
                  </p>
                </div>
                <div className="mt-2 flex h-3" style={{ width: `${Math.max(12, (total / max) * 100)}%` }} aria-hidden>
                  {PARTS.map(([k, , cls]) => (
                    <span key={k} className={cls} style={{ width: `${(t[k] / total) * 100}%` }} />
                  ))}
                </div>
                <dl className="mt-2 grid grid-cols-2 gap-x-6 sm:grid-cols-4">
                  {PARTS.map(([k, label, cls]) => (
                    <div key={k} className="py-1">
                      <dt className="flex items-center gap-1.5 text-[13px] text-t-muted">
                        <span aria-hidden className={`h-2.5 w-2.5 ${cls}`} />
                        {label}
                      </dt>
                      <dd className="font-t-mono text-sm font-bold tabular-nums">
                        <Money amount={t[k]} currency={currency} />
                      </dd>
                    </div>
                  ))}
                </dl>
              </Stop>
            );
          })}
        </Line>
      </section>
      {d.everydayPrices && (
        <Board title="Everyday prices">
          <dl>
            {d.everydayPrices.map((p) => (
              <Row key={p.item} k={p.item}>
                <Money amount={p.price} currency={currency} />
              </Row>
            ))}
          </dl>
        </Board>
      )}
      <p className="text-sm text-t-muted">Sample prices in {currency}, not yet fact checked. Converted figures use sample exchange rates.</p>
    </>
  );
}

// The State Department's own names for its four levels.
const ADVISORY_LEVELS = { 1: "Exercise normal precautions", 2: "Exercise increased caution", 3: "Reconsider travel", 4: "Do not travel" } as const;

function Safety({ d }: TabProps) {
  const a = d.advisory;
  const p = d.practical;
  const rules = d.gettingThere?.entryRules;
  return (
    <Line label="Safety, in the order you'll need it">
      {a && (
        <Stop first mark="major">
          <p className={`${mono} text-t-muted`}>Before you book · checked {a.asOf}</p>
          <h2 className={stopTitle}>US travel advisory: level {a.level} of 4</h2>
          <ol className="mt-2 grid max-w-[20rem] grid-cols-4 gap-1" aria-hidden>
            {[1, 2, 3, 4].map((n) => (
              <li key={n} className={`h-2.5 ${n <= a.level ? "bg-t-ink" : "bg-t-rule"}`} />
            ))}
          </ol>
          <p className="mt-2 max-w-[38rem] text-[17px]">
            {ADVISORY_LEVELS[a.level]}. {a.summary} Levels run from 1 to 4, and many popular European countries sit at level 2.
          </p>
          <p className="mt-1">
            <a href={a.url} target="_blank" rel="noreferrer" className={link}>
              Read the State Department page
            </a>
          </p>
        </Stop>
      )}
      {rules && (
        <Stop>
          <p className={`${mono} text-t-muted`}>At the border · checked {rules.asOf}</p>
          <h2 className={stopTitle}>Entry rules for US travelers</h2>
          <p className="mt-1 max-w-[38rem] text-[16px]">{rules.summary}</p>
          <p className="mt-1">
            <a href={rules.url} target="_blank" rel="noreferrer" className={link}>
              Read the official page
            </a>
          </p>
        </Stop>
      )}
      {p &&
        (
          [
            ["On the street", "Staying safe", p.safetyNotes],
            ["On the street", "Common scams", p.scams],
            ["If something goes wrong", "Emergency number", p.emergency],
            ["Getting about", "Accessibility", p.accessibility],
          ] as const
        ).map(([when, title, text]) => (
          <Stop key={title}>
            <p className={`${mono} text-t-muted`}>{when}</p>
            <h2 className={stopTitle}>{title}</h2>
            <p className="mt-1 max-w-[38rem] text-[16px]">{text}</p>
          </Stop>
        ))}
      {p && (
        <Stop last mark="terminal">
          <p className={`${mono} text-t-muted`}>Every day</p>
          <h2 className={stopTitle}>Practical basics</h2>
          <dl className="mt-1 max-w-[38rem]">
            <Row k="Language">{p.languages}</Row>
            <Row k="Plugs">{p.plugs}</Row>
            <Row k="Tap water">{p.tapWater}</Row>
            <Row k="Tipping">{p.tipping}</Row>
          </dl>
        </Stop>
      )}
    </Line>
  );
}

function GettingAround({ d }: TabProps) {
  const g = d.gettingThere;
  const ga = d.gettingAround;
  return (
    <Line label={`From home to ${d.name}`}>
      <Stop first mark="terminal">
        <p className={`${mono} text-t-muted`}>You start here</p>
        <h2 className={stopTitle}>
          <HomeCity code />
        </h2>
        <p className="mt-1 text-[15px] text-t-muted">Change your home airport on the home page; every time on this line follows it.</p>
      </Stop>
      <Leg>
        Flight · <FlightTime to={d} />
      </Leg>
      {g && (
        <Stop>
          <p className={`${mono} text-t-muted`}>At the border · checked {g.entryRules.asOf}</p>
          <h2 className={stopTitle}>Entry rules for US travelers</h2>
          <p className="mt-1 max-w-[38rem] text-[16px]">{g.entryRules.summary}</p>
          <p className="mt-1">
            <a href={g.entryRules.url} target="_blank" rel="noreferrer" className={link}>
              Read the official page
            </a>
          </p>
        </Stop>
      )}
      {g && (
        <Stop mark="major">
          <p className={`${mono} text-t-muted`}>You land here</p>
          <h2 className={stopTitle}>{g.airports.map((a) => `${a.name} (${a.code})`).join(" or ")}</h2>
          <p className="mt-3 text-[15px] font-bold">{g.transfers.length} ways into town, fastest first</p>
          <ul className="mt-1 max-w-[38rem] border-t-2 border-t-ink">
            {[...g.transfers]
              .sort((a, b) => a.minutes - b.minutes)
              .map((t) => (
                <li key={t.option} className="grid grid-cols-[4.25rem_minmax(0,1fr)] gap-x-3 border-b border-t-rule py-2.5">
                  <span className="font-t-mono text-[1.05rem] font-bold tabular-nums">{t.minutes} min</span>
                  <span>
                    <span className="block font-bold">{t.option}</span>
                    <span className="block text-[15px] text-t-muted">
                      {t.cost}
                      {t.notes ? `. ${t.notes}` : ""}
                    </span>
                  </span>
                </li>
              ))}
          </ul>
        </Stop>
      )}
      {ga && (
        <Stop mark="major">
          <p className={`${mono} text-t-muted`}>You&apos;re there</p>
          <h2 className={stopTitle}>Getting around {d.name}</h2>
          <p className="mt-1 max-w-[38rem] text-[17px]">{ga.summary}</p>
        </Stop>
      )}
      {ga && (
        <Stop last={!ga.passes}>
          <h2 className={stopTitle}>By car</h2>
          <p className="mt-1 max-w-[38rem] text-[16px]">{ga.car}</p>
        </Stop>
      )}
      {ga?.passes && (
        <Stop last>
          <h2 className={stopTitle}>Passes</h2>
          <p className="mt-1 max-w-[38rem] text-[16px]">{ga.passes}</p>
        </Stop>
      )}
    </Line>
  );
}

function Stay({ d }: TabProps) {
  const hoods = d.neighborhoods ?? [];
  const pick = firstHood(d);
  return (
    <>
      <Line label={`Neighborhoods in ${d.name}`}>
        {hoods.map((h, i) => (
          <Stop key={h.name} first={i === 0} last={i === hoods.length - 1} mark={h === pick ? "major" : "stop"}>
            {h === pick && <p className={`${mono} text-t-muted`}>Our pick for a first visit</p>}
            <div className="flex flex-wrap items-baseline justify-between gap-x-4">
              <h2 className={stopTitle}>{h.name}</h2>
              <p className="font-t-mono text-sm font-bold" aria-label={`Price level ${h.priceLevel} of 4`}>
                {"$".repeat(h.priceLevel)}
                <span className="text-t-rule">{"$".repeat(4 - h.priceLevel)}</span>
              </p>
            </div>
            <p className="mt-0.5 max-w-[38rem] text-[16px]">{h.vibe}.</p>
            <dl className="mt-2 max-w-[38rem] text-[15px]">
              <div className="grid grid-cols-[4.5rem_minmax(0,1fr)] border-t border-t-rule py-1.5">
                <dt className="font-bold">Good</dt>
                <dd>{h.pros}</dd>
              </div>
              <div className="grid grid-cols-[4.5rem_minmax(0,1fr)] border-t border-t-rule py-1.5">
                <dt className="font-bold">Less so</dt>
                <dd>{h.cons}</dd>
              </div>
              <div className="grid grid-cols-[4.5rem_minmax(0,1fr)] border-y border-t-rule py-1.5">
                <dt className="font-bold">Suits</dt>
                <dd>{h.bestFor.map((t) => TRAVELER_TYPE_LABELS[t]).join(", ")}</dd>
              </div>
            </dl>
          </Stop>
        ))}
      </Line>
      <p className="text-sm text-t-muted">Price levels compare neighborhoods within {d.name}, not across cities.</p>
    </>
  );
}

const TIERS = [
  ["must-see", "Must-sees"],
  ["worth-it", "Worth it"],
  ["interest", "If it's your thing"],
] as const;

function flags(p: Place): string {
  return [p.kidFriendly && "Good with kids", p.stepFree && "Step-free", p.rainyDay && "Rainy day"].filter(Boolean).join(" · ");
}

function Things({ d }: TabProps) {
  const plan = d.itineraries?.[0];
  const days = (plan?.plan ?? []).map((day) => day.placeIds.map(placeById).filter((p): p is Place => Boolean(p)));
  const places = placesFor(d.slug);
  let n = 0;
  return (
    <>
      {plan && (
        <section>
          <Head title={`${plan.days} days, stop by stop`} note="A starting plan. Walking times are estimates from straight-line distance at an unhurried pace, so treat them as a guide." />
          <DayMap days={days} slug={d.slug} />
          <div className="mt-8 grid gap-x-8 gap-y-8 lg:grid-cols-3">
            {plan.plan.map((day, di) => (
              <div key={day.title}>
                <p className={`${mono} text-t-muted`}>Day {di + 1}</p>
                <h3 className="mb-3 text-[1.35rem] leading-tight font-extrabold tracking-[-0.015em]">{day.title}</h3>
                <Line label={`Day ${di + 1}: ${day.title}`}>
                  {days[di].flatMap((p, i) => {
                    n += 1;
                    const next = days[di][i + 1];
                    const walk = next ? walkMinutes(p.coordinates, next.coordinates) : 0;
                    const last = i === days[di].length - 1;
                    return [
                      <Stop key={p.id} first={i === 0} last={last} pad="pb-3">
                        <h4 className="leading-6 font-bold">
                          <span className="mr-1.5 font-t-mono text-sm">{n}</span>
                          {p.name}
                        </h4>
                        <p className="font-t-mono text-xs text-t-muted">
                          {p.timeNeeded}
                          {p.bookAhead ? " · book ahead" : ""}
                        </p>
                      </Stop>,
                      next && <Leg key={`${p.id}-leg`}>{walk > 40 ? `About ${walk} min on foot, or take transit` : `About ${walk} min on foot`}</Leg>,
                    ];
                  })}
                </Line>
                {day.notes && <p className="mt-3 text-[15px] text-t-muted">{day.notes}.</p>}
              </div>
            ))}
          </div>
        </section>
      )}

      {TIERS.map(([tier, label]) => {
        const list = places.filter((p) => p.tier === tier);
        if (!list.length) return null;
        return (
          <section key={tier}>
            <Head title={label} />
            <Line label={label}>
              {list.map((p, i) => (
                <Stop key={p.id} first={i === 0} last={i === list.length - 1} mark={tier === "must-see" ? "major" : "stop"}>
                  <h3 className={stopTitle}>{p.name}</h3>
                  <p className="font-t-mono text-xs text-t-muted">
                    {p.neighborhood} · {p.timeNeeded} · {p.priceLevel === 0 ? "free" : "$".repeat(p.priceLevel)}
                  </p>
                  <p className="mt-1.5 max-w-[38rem] text-[16px]">
                    <span className="font-bold">{p.why}</span> {p.description}
                  </p>
                  {p.bookAhead && (
                    <p className="mt-1.5 max-w-[38rem] border-l-[3px] border-(--line) pl-3 text-[15px]">
                      <span className="font-bold">Book ahead.</span> {p.bookAhead}.
                    </p>
                  )}
                  {flags(p) && <p className="mt-1.5 font-t-mono text-xs text-t-muted">{flags(p)}</p>}
                </Stop>
              ))}
            </Line>
          </section>
        );
      })}

      {d.dayTrips && (
        <section>
          <Head title="Branch lines: day trips" />
          <Line label="Day trips">
            {d.dayTrips.map((t, i) => {
              const dest = getDestination(t.destination);
              return (
                <Stop key={t.destination} first={i === 0} last={i === d.dayTrips!.length - 1} dashed>
                  <div className="flex flex-wrap items-baseline justify-between gap-x-4">
                    <h3 className={stopTitle}>
                      {dest ? (
                        <Link href={cGuide(3, dest)} className={link}>
                          {dest.name}
                        </Link>
                      ) : (
                        t.destination
                      )}
                    </h3>
                    <p className="font-t-mono text-sm font-bold">{t.travelTime}</p>
                  </div>
                  <p className="text-[15px] text-t-muted">{t.how}</p>
                </Stop>
              );
            })}
          </Line>
        </section>
      )}
    </>
  );
}

function Food({ d }: TabProps) {
  if (!d.food) return null;
  return (
    <Line label={`What to eat in ${d.name}`}>
      {d.food.dishes.map((x, i) => (
        <Stop key={x.name} first={i === 0} mark={i === 0 ? "major" : "stop"}>
          {i === 0 && <p className={`${mono} text-t-muted`}>Start here</p>}
          <h2 className={stopTitle}>{x.name}</h2>
          <p className="mt-0.5 max-w-[38rem] text-[16px]">{x.note}.</p>
        </Stop>
      ))}
      <Stop last mark="terminal">
        <p className={`${mono} text-t-muted`}>Good to know</p>
        <h2 className={stopTitle}>How eating out works</h2>
        <p className="mt-1 max-w-[38rem] text-[16px]">{d.food.tips}</p>
      </Stop>
    </Line>
  );
}

function Events({ d }: TabProps) {
  const events = [...(d.events ?? [])].sort((a, b) => a.month - b.month);
  const monthsWith = [...new Set(events.map((e) => e.month))];
  return (
    <>
      <Line label={`Events in ${d.name} through the year`}>
        {monthsWith.map((m, i) => (
          <Stop key={m} first={i === 0} last={i === monthsWith.length - 1}>
            <h2 className={stopTitle}>{MONTHS_LONG[m - 1]}</h2>
            {events
              .filter((e) => e.month === m)
              .map((e) => (
                <p key={e.name} className="mt-1.5 max-w-[38rem] text-[16px]">
                  <span className="font-bold">{e.name}.</span> {e.description}.
                </p>
              ))}
          </Stop>
        ))}
      </Line>
      <p className="text-sm text-t-muted">Recurring festivals and seasonal moments. They raise prices and crowds, so decide whether to catch them or miss them.</p>
    </>
  );
}

function Reviews({ d, ratings }: TabProps) {
  const travelers = [...(d.travelerReviews ?? [])].sort((a, b) => b.month.localeCompare(a.month));
  const experts = d.expertReviews ?? [];
  return (
    <>
      <Board title="How it went for others">
        <dl>
          <Row k={`Overall, ${ratings.count} reviews`}>{ratings.overall?.toFixed(1) ?? "n/a"}/5</Row>
          <Row k="Experts">{ratings.expertOverall?.toFixed(1) ?? "n/a"}/5</Row>
          <Row k="Travelers">{ratings.travelerOverall?.toFixed(1) ?? "n/a"}/5</Row>
          {shownCategories(ratings.categories).map((c) => (
            <Row key={c.key} k={RATING_LABELS[c.key]}>
              <Blocks value={c.value} label={RATING_LABELS[c.key]} />
            </Row>
          ))}
        </dl>
      </Board>

      <section>
        <Head title="Travelers, most recent first" note="Every review is shown, good or bad. Verified means we confirmed the trip." />
        <Line label="Traveler reviews">
          {travelers.map((r, i) => (
            <Stop key={i} first={i === 0} last={i === travelers.length - 1} mark={r.wouldReturn ? "solid" : "stop"}>
              <p className={`${mono} text-t-muted`}>
                {reviewMonth(r.month)} · {TRAVELER_SHORT[r.travelerType]} · {r.tripDays} days
              </p>
              <p className="mt-1 max-w-[38rem] text-[1.2rem] leading-snug font-bold">“{r.text}”</p>
              <p className="mt-1 font-t-mono text-xs text-t-muted">
                {r.scores.overall} of 5 · {r.wouldReturn ? "Would go back" : "Would not go back"} · {r.verified ? "Verified trip" : "Not verified"}
              </p>
            </Stop>
          ))}
        </Line>
        <p className="mt-3 text-[13px] text-t-muted">A filled stop means the traveler would go back. An open one means they would not.</p>
      </section>

      <section>
        <Head title="Experts" note="Estimated scores are our reading of a published review, not the expert's own." />
        <Line label="Expert reviews">
          {experts.map((r, i) => (
            <Stop key={r.expert} first={i === 0} last={i === experts.length - 1}>
              <div className="flex flex-wrap items-baseline justify-between gap-x-4">
                <h3 className={stopTitle}>{r.expert}</h3>
                <p className="font-t-mono text-sm font-bold">
                  {r.scores.overall.toFixed(1)}/5 · {r.kind === "estimated" ? "estimated by us" : "their own score"}
                </p>
              </div>
              <p className="text-[15px] text-t-muted">{r.role}</p>
              <p className="mt-1 max-w-[38rem] text-[16px]">{r.summary}</p>
              {r.kind === "estimated" && r.sourceUrl && (
                <p className="mt-1">
                  <a href={r.sourceUrl} target="_blank" rel="noreferrer" className={link}>
                    Their review
                  </a>
                </p>
              )}
            </Stop>
          ))}
        </Line>
      </section>
    </>
  );
}

export function TabBody({ tab, ...props }: TabProps & { tab: TabKey }) {
  switch (tab) {
    case "":
      return <Overview {...props} />;
    case "when-to-go":
      return <When {...props} />;
    case "things-to-do":
      return <Things {...props} />;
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
