import Link from "next/link";
import type { Destination, TabKey } from "@/lib/types";
import { RATING_LABELS } from "@/lib/types";
import { getDestination, placeById, placesFor } from "@/lib/content";
import type { RatingSummary } from "@/lib/ratings";
import { Money } from "@/components/Money";
import { bestMonthIdx, cToF, easeFacets, joinList, MONTHS_LONG, MONTHS_SHORT, symbolFor } from "../../_shared/data";
import { bookAhead } from "../../_shared/guides";
import { cCompare, cGuide } from "../../_shared/paths";
import { CurrencySelect, FlightTime, HomeCity } from "../../_shared/prefs";
import { fitSource, fmt, SOFT, stepOf, STRONG } from "./fit";
import { BudgetPicker, EaseList, EventList, FitMatrix, Hoods, MonthGrid, PlaceList, TravelerReviews, type PlaceLite } from "./islands";
import { Arrow, card, Fact, h3, link, Score, Section, Tag } from "./kit";
import { FitHero } from "./lens";

export interface TabProps {
  d: Destination;
  ratings: RatingSummary;
  other?: Destination;
}

const select = "rounded-full border border-l-edge bg-l-card px-3 py-1.5 text-sm font-semibold";

function Overview({ d, ratings, other }: TabProps) {
  const best = bestMonthIdx(d.months ?? []);
  const book = bookAhead(d.slug);
  return (
    <>
      <div className="lg:hidden">
        <FitHero src={fitSource(d)} name={d.name} notFor={d.notFor} notForNote={d.notForNote} />
      </div>

      <section aria-label="Key facts" className={card}>
        <dl className="grid grid-cols-2 gap-x-4 gap-y-4 sm:grid-cols-4">
          <Fact label="Best months">{joinList(best.map((i) => MONTHS_SHORT[i]), "and")}</Fact>
          <Fact label="Days to give it">{d.daysNeeded}</Fact>
          <Fact label="Flight from home">
            <FlightTime to={d} />
          </Fact>
          <Fact label={`Rated, ${ratings.count} reviews`}>{ratings.overall?.toFixed(1) ?? "n/a"} of 5</Fact>
        </dl>
      </section>

      <Section title="What takes effort, and what doesn't" note="Six scores out of 5. The ones that weigh most for your trip come first.">
        <div className={card}>
          <EaseList facets={easeFacets(d)} />
        </div>
      </Section>

      {d.travelerFit && (
        <Section title={`Who ${d.name} is easy for`} note="Tap a row to read the whole guide for that trip.">
          <div className={card}>
            <FitMatrix cols={[{ name: "Fit", who: d.travelerFit }]} caption={`How well ${d.name} suits each kind of traveler, out of 5`} />
            {d.notForNote && (
              <p className="mt-4 rounded-xl bg-l-r1s px-4 py-3 text-[15px]">
                <strong className="font-bold">Not the easy pick for everyone.</strong> {d.notForNote}
              </p>
            )}
          </div>
        </Section>
      )}

      <Section title={`Why go to ${d.name}`}>
        <ul className="grid gap-2.5 lg:grid-cols-3">
          {d.whyGo.map((w) => (
            <li key={w} className="rounded-3xl bg-l-card p-5 text-[17px] leading-snug">
              {w}
            </li>
          ))}
        </ul>
      </Section>

      {book.length > 0 && (
        <Section title="Book these before you go" note="The only parts of this trip that punish leaving it late.">
          <ul className="grid gap-2.5 lg:grid-cols-3">
            {book.map((p) => (
              <li key={p.id} className="rounded-3xl bg-l-card p-5">
                <h3 className={h3}>{p.name}</h3>
                <p className="mt-1.5 text-[15px] text-l-muted">{p.bookAhead}</p>
              </li>
            ))}
          </ul>
        </Section>
      )}

      {other && (
        <Link href={cCompare(2, d.slug, other.slug)} className="flex items-center justify-between gap-4 rounded-3xl bg-l-ink p-5 text-white sm:p-6">
          <span>
            <span className="block text-[13px] font-semibold text-white/75">Still deciding?</span>
            <span className="font-l-display text-[1.5rem] leading-tight font-bold tracking-[-0.02em]">
              {d.name} or {other.name}, for your trip
            </span>
          </span>
          <Arrow />
        </Link>
      )}
    </>
  );
}

function When({ d }: TabProps) {
  const months = d.months ?? [];
  return (
    <>
      <MonthGrid name={d.name} months={months} />
      <Section title="Every month, side by side" note="Average highs and lows. Crowds and prices out of 5, where 5 is the most.">
        <ul className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
          {months.map((m, i) => (
            <li key={i} className="flex gap-3 rounded-2xl bg-l-card p-4">
              <span className={`inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl font-l-display text-[1.05rem] font-bold ${SOFT[stepOf(m.rating)]}`}>
                {m.rating}
                <span className="sr-only"> of 5</span>
              </span>
              <div className="min-w-0">
                <h3 className="font-l-display font-bold">{MONTHS_LONG[i]}</h3>
                <p className="text-sm text-l-muted">
                  {cToF(m.highC)}° / {cToF(m.lowC)}°F · {m.rainDays} rain days · crowds {m.crowds} · prices {m.prices}
                </p>
                {m.note && <p className="mt-1 text-sm">{m.note}</p>}
              </div>
            </li>
          ))}
        </ul>
      </Section>
    </>
  );
}

function Things({ d }: TabProps) {
  const places: PlaceLite[] = placesFor(d.slug).map((p) => ({
    id: p.id,
    name: p.name,
    neighborhood: p.neighborhood,
    tier: p.tier,
    why: p.why,
    description: p.description,
    timeNeeded: p.timeNeeded,
    priceLevel: p.priceLevel,
    bookAhead: p.bookAhead,
    kidFriendly: p.kidFriendly,
    rainyDay: p.rainyDay,
    stepFree: p.stepFree,
  }));
  const plan = d.itineraries?.[0];
  return (
    <>
      <PlaceList places={places} />
      {plan && (
        <Section title={`${plan.days} easy days in ${d.name}`} note="A starting plan. The planner can reshape it for your trip.">
          <ol className="grid gap-2.5 lg:grid-cols-3">
            {plan.plan.map((day, i) => (
              <li key={day.title} className="rounded-3xl bg-l-card p-5">
                <p className="text-[13px] font-bold tracking-[0.08em] text-l-muted uppercase">Day {i + 1}</p>
                <h3 className="mt-0.5 font-l-display text-[1.25rem] leading-tight font-bold">{day.title}</h3>
                <ol className="mt-3 space-y-1.5 text-[15px]">
                  {day.placeIds.map((id) => {
                    const p = placeById(id);
                    return p ? (
                      <li key={id} className="flex gap-2">
                        <span className="mt-[0.55em] h-1.5 w-1.5 shrink-0 rounded-full bg-l-ink" aria-hidden />
                        {p.name}
                      </li>
                    ) : null;
                  })}
                </ol>
                {day.notes && <p className="mt-3 text-sm text-l-muted">{day.notes}</p>}
              </li>
            ))}
          </ol>
        </Section>
      )}
      {d.dayTrips && (
        <Section title="Day trips">
          <ul className="grid gap-2.5 lg:grid-cols-3">
            {d.dayTrips.map((t) => {
              const dest = getDestination(t.destination);
              return (
                <li key={t.destination} className="rounded-3xl bg-l-card p-5">
                  <h3 className={h3}>
                    {dest ? (
                      <Link href={cGuide(2, dest)} className={link}>
                        {dest.name}
                      </Link>
                    ) : (
                      t.destination
                    )}
                  </h3>
                  <p className="mt-1.5 text-[15px] text-l-muted">
                    {t.travelTime} · {t.how}
                  </p>
                </li>
              );
            })}
          </ul>
        </Section>
      )}
    </>
  );
}

function Stay({ d }: TabProps) {
  return (
    <>
      <Hoods hoods={d.neighborhoods ?? []} />
      <p className="text-sm text-l-muted">Price levels run from $ to $$$$ and compare neighborhoods within {d.name}, not across cities.</p>
    </>
  );
}

function Costs({ d }: TabProps) {
  const currency = d.currency ?? "USD";
  return (
    <>
      <div className="flex flex-wrap items-center gap-2 text-sm">
        <span className="text-l-muted">Show prices in</span>
        <CurrencySelect className={select} local={currency} />
      </div>
      {d.budget && <BudgetPicker tiers={d.budget} currency={currency} />}
      {d.everydayPrices && (
        <Section title="Everyday prices" note={`Typical prices in ${d.name}. Samples, not yet fact checked.`}>
          <dl className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
            {d.everydayPrices.map((p) => (
              <div key={p.item} className="flex items-baseline justify-between gap-3 rounded-2xl bg-l-card px-4 py-3.5">
                <dt className="text-[15px]">{p.item}</dt>
                <dd className="font-l-display font-bold tabular-nums">
                  <Money amount={p.price} currency={currency} />
                </dd>
              </div>
            ))}
          </dl>
        </Section>
      )}
      <p className="text-sm text-l-muted">
        Guide prices are in {symbolFor(d)} ({currency}). Converted figures use sample exchange rates.
      </p>
    </>
  );
}

function GettingAround({ d }: TabProps) {
  const g = d.gettingThere;
  const ga = d.gettingAround;
  return (
    <>
      {g && (
        <Section title="Getting there">
          <div className={card}>
            <dl className="grid grid-cols-2 gap-x-4 gap-y-4">
              <Fact label="From your airport">
                <FlightTime to={d} />
              </Fact>
              <Fact label="Flying into">{g.airports.map((a) => a.code).join(" or ")}</Fact>
            </dl>
            <p className="mt-3 text-sm text-l-muted">
              From <HomeCity code />. {g.airports.map((a) => `${a.name} (${a.code})`).join(" and ")}. Change your airport in the lens above.
            </p>
          </div>
        </Section>
      )}
      {g && (
        <Section title="From the airport to your door" note="Fastest first.">
          <ol className="grid gap-2.5 lg:grid-cols-3">
            {[...g.transfers]
              .sort((a, b) => a.minutes - b.minutes)
              .map((t) => (
                <li key={t.option} className="rounded-3xl bg-l-card p-5">
                  <p className="font-l-display text-[1.75rem] leading-none font-bold tabular-nums">{t.minutes} min</p>
                  <h3 className="mt-2 text-[15px] font-bold">{t.option}</h3>
                  <p className="mt-1 text-[15px] text-l-muted">
                    {t.cost}
                    {t.notes ? `. ${t.notes}` : ""}
                  </p>
                </li>
              ))}
          </ol>
        </Section>
      )}
      {ga && (
        <Section title={`Getting around ${d.name}`}>
          <div className={`${card} space-y-4`}>
            <Score value={ga.walkability} label="Walkability" />
            <p className="text-[17px] leading-relaxed">{ga.summary}</p>
            <p className="text-[15px] text-l-muted">{ga.car}</p>
            {ga.passes && <p className="text-[15px] text-l-muted">{ga.passes}</p>}
          </div>
        </Section>
      )}
      {g && (
        <Section title="Entry rules for US travelers" note={`Checked ${g.entryRules.asOf}`}>
          <div className={card}>
            <p className="text-[17px] leading-relaxed">{g.entryRules.summary}</p>
            <p className="mt-3">
              <a href={g.entryRules.url} target="_blank" rel="noreferrer" className={link}>
                Read the official page
              </a>
            </p>
          </div>
        </Section>
      )}
    </>
  );
}

function Food({ d }: TabProps) {
  if (!d.food) return null;
  return (
    <>
      <ul className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
        {d.food.dishes.map((x) => (
          <li key={x.name} className="rounded-3xl bg-l-card p-5">
            <h3 className="font-l-display text-[1.3rem] leading-tight font-bold tracking-[-0.015em]">{x.name}</h3>
            <p className="mt-1.5 text-[15px] text-l-muted">{x.note}</p>
          </li>
        ))}
      </ul>
      <Section title="Good to know">
        <p className={`${card} text-[17px] leading-relaxed`}>{d.food.tips}</p>
      </Section>
    </>
  );
}

function Events({ d }: TabProps) {
  return (
    <>
      <EventList events={d.events ?? []} />
      <p className="text-sm text-l-muted">Recurring festivals and seasonal moments. Dated listings for your trip come next.</p>
    </>
  );
}

// The State Department's own names for its four levels.
const ADVISORY_LEVELS = { 1: "Exercise normal precautions", 2: "Exercise increased caution", 3: "Reconsider travel", 4: "Do not travel" } as const;

function Safety({ d }: TabProps) {
  const a = d.advisory;
  const p = d.practical;
  return (
    <>
      {a && (
        <section aria-label="US travel advisory" className={card}>
          <p className="text-[13px] font-bold tracking-[0.08em] text-l-muted uppercase">US travel advisory</p>
          <p className="mt-1 font-l-display text-[1.75rem] leading-[1.1] font-bold tracking-[-0.02em]">
            Level {a.level} of 4. {ADVISORY_LEVELS[a.level]}.
          </p>
          <ol className="mt-4 grid grid-cols-4 gap-1" aria-hidden>
            {[1, 2, 3, 4].map((n) => (
              <li key={n} className={`h-2 rounded-full ${n <= a.level ? "bg-l-ink" : "bg-l-line"}`} />
            ))}
          </ol>
          <p className="mt-4 text-[17px]">{a.summary}</p>
          <p className="mt-2 text-sm text-l-muted">
            <a href={a.url} target="_blank" rel="noreferrer" className={link}>
              Read the State Department page
            </a>{" "}
            · checked {a.asOf}
          </p>
        </section>
      )}
      {d.ease && (
        <Section title="How safe it feels on the ground">
          <div className={card}>
            <Score value={d.ease.safety[0]} label="Safety" note={d.ease.safety[1]} />
          </div>
        </Section>
      )}
      {p && (
        <Section title="On the ground">
          <dl className="grid gap-2.5 sm:grid-cols-2">
            {(
              [
                ["Staying safe", p.safetyNotes],
                ["Common scams", p.scams],
                ["Emergency number", p.emergency],
                ["Accessibility", p.accessibility],
                ["Language", p.languages],
                ["Tap water", p.tapWater],
                ["Tipping", p.tipping],
                ["Plugs", p.plugs],
              ] as const
            ).map(([k, v]) => (
              <div key={k} className="rounded-3xl bg-l-card p-5">
                <dt className="text-[13px] font-bold tracking-[0.08em] text-l-muted uppercase">{k}</dt>
                <dd className="mt-1.5 text-[17px] leading-snug">{v}</dd>
              </div>
            ))}
          </dl>
        </Section>
      )}
    </>
  );
}

function Reviews({ d, ratings }: TabProps) {
  return (
    <>
      <section aria-label="Overall rating" className={`${card} flex flex-wrap items-center gap-x-5 gap-y-3`}>
        {ratings.overall !== null && (
          <span className={`inline-flex h-[4.5rem] w-[4.5rem] shrink-0 items-center justify-center rounded-2xl font-l-display text-[2rem] font-bold tabular-nums ${STRONG[stepOf(ratings.overall)]}`}>
            {ratings.overall.toFixed(1)}
          </span>
        )}
        <div className="min-w-0 flex-1">
          <p className="font-l-display text-[1.35rem] leading-tight font-bold">Out of 5, from {ratings.count} reviews</p>
          <p className="mt-1 text-[15px] text-l-muted">
            Experts {ratings.expertOverall?.toFixed(1) ?? "n/a"}, travelers {ratings.travelerOverall?.toFixed(1) ?? "n/a"}, blended evenly. Every review is shown, good or
            bad.
          </p>
        </div>
      </section>

      {d.travelerReviews && (
        <Section title="Traveler reviews" note="Trips like yours come first. Verified means we confirmed the trip.">
          <TravelerReviews reviews={d.travelerReviews} />
        </Section>
      )}

      {d.expertReviews && (
        <Section title="Expert reviews" note="Estimated scores are our reading of a published review, not the expert's own.">
          <ul className="grid gap-2.5 lg:grid-cols-2">
            {d.expertReviews.map((r) => (
              <li key={r.expert} className="rounded-3xl bg-l-card p-5">
                <div className="flex items-start gap-3">
                  <span className={`inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl font-l-display text-[1.05rem] font-bold tabular-nums ${STRONG[stepOf(r.scores.overall)]}`}>
                    {fmt(r.scores.overall)}
                  </span>
                  <div className="min-w-0 flex-1">
                    <h3 className="text-[15px] font-bold">{r.expert}</h3>
                    <p className="text-[13px] text-l-muted">{r.role}</p>
                  </div>
                </div>
                <p className="mt-3 text-[17px] leading-snug">{r.summary}</p>
                <p className="mt-3 flex flex-wrap items-center gap-2 text-sm">
                  <Tag tone={r.kind === "estimated" ? "warn" : "plain"}>{r.kind === "estimated" ? "Score estimated by us" : "Their own score"}</Tag>
                  {r.kind === "estimated" && r.sourceUrl && (
                    <a href={r.sourceUrl} target="_blank" rel="noreferrer" className={link}>
                      Their review
                    </a>
                  )}
                </p>
              </li>
            ))}
          </ul>
        </Section>
      )}

      <Section title="Score by category">
        <ul className={`${card} grid gap-x-8 gap-y-4 sm:grid-cols-2`}>
          {ratings.categories.map((c) => (
            <li key={c.key}>
              <Score value={c.value} label={RATING_LABELS[c.key]} />
            </li>
          ))}
        </ul>
      </Section>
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
