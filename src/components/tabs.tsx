import Link from "next/link";
import type { Destination, Place, TabKey } from "@/lib/types";
import { RATING_LABELS, TRAVELER_TYPE_LABELS } from "@/lib/types";
import { getDestination, guidePath, MONTH_LONG, MONTH_NAMES, placeById, placesFor } from "@/lib/content";
import type { RatingSummary } from "@/lib/ratings";
import { Card, Pill, Section } from "./Chrome";
import { comparablePlaces, hoodPairPath, placePairPath, slugify } from "@/lib/compare";
import { Dots, Stars } from "./Stars";
import { Money } from "./Money";

const cToF = (c: number) => Math.round((c * 9) / 5 + 32);

function Advisory({ d, full = false }: { d: Destination; full?: boolean }) {
  if (!d.advisory) return null;
  const a = d.advisory;
  const serious = a.level >= 3;
  return (
    <div className={`rounded-xl p-4 ${serious ? "bg-alert-soft" : "bg-sea-soft"}`}>
      <div className="flex flex-wrap items-baseline gap-2">
        <span className={`font-semibold ${serious ? "text-alert" : "text-sea"}`}>US travel advisory: Level {a.level}</span>
        <span className="text-sm text-ink">{a.summary}</span>
      </div>
      {full && (
        <p className="mt-2 text-sm text-muted">
          Levels run from 1 (normal precautions) to 4 (do not travel). Many popular European countries sit at Level 2.{" "}
          <a className="text-sea underline" href={a.url} target="_blank" rel="noreferrer">
            Read the State Department page
          </a>{" "}
          · checked {a.asOf}
        </p>
      )}
    </div>
  );
}

const SYMBOLS: Record<string, string> = { EUR: "€", GBP: "£", USD: "$", JPY: "¥" };
const sym = (d: Destination) => SYMBOLS[d.currency ?? "USD"] ?? "$";

function PlaceCard({ p, s }: { p: Place; s: string }) {
  return (
    <Card className="space-y-2">
      <div className="flex items-start justify-between gap-3">
        <h3 className="text-lg leading-snug">{p.name}</h3>
        <span className="shrink-0 text-sm text-muted">{p.priceLevel === 0 ? "Free" : s.repeat(p.priceLevel)}</span>
      </div>
      <p className="text-sm text-ink">{p.description}</p>
      <p className="text-sm text-muted">{p.why}</p>
      <div className="flex flex-wrap gap-1.5 pt-1">
        <Pill tone="plain">{p.timeNeeded}</Pill>
        {p.bookAhead && <Pill tone="sun">Book ahead: {p.bookAhead}</Pill>}
        {p.kidFriendly && <Pill>Good with kids</Pill>}
        {p.rainyDay && <Pill>Rainy day</Pill>}
        {p.stepFree && <Pill>Step-free</Pill>}
      </div>
    </Card>
  );
}

function Itineraries({ d }: { d: Destination }) {
  if (!d.itineraries?.length) return null;
  return (
    <>
      {d.itineraries.map((it) => (
        <Section key={it.days} title={`${d.name} in ${it.days} days`}>
          <ol className="grid gap-3 md:grid-cols-3">
            {it.plan.map((day, i) => (
              <li key={i}>
                <Card className="h-full space-y-2">
                  <div className="text-xs font-medium uppercase tracking-wide text-muted">Day {i + 1}</div>
                  <h3 className="text-lg">{day.title}</h3>
                  <ul className="list-disc space-y-0.5 pl-5 text-sm">
                    {day.placeIds.map((id) => (
                      <li key={id}>{placeById(id)?.name ?? id}</li>
                    ))}
                  </ul>
                  {day.notes && <p className="text-sm text-muted">{day.notes}</p>}
                </Card>
              </li>
            ))}
          </ol>
        </Section>
      ))}
    </>
  );
}

function Overview({ d }: { d: Destination }) {
  const top = placesFor(d.slug).filter((p) => p.tier === "must-see").slice(0, 6);
  return (
    <div className="space-y-10">
      {d.advisory && d.advisory.level >= 3 && <Advisory d={d} full />}
      <div className="grid gap-6 md:grid-cols-3">
        <Card className="md:col-span-2">
          <h2 className="mb-3 text-2xl">Why go</h2>
          <ul className="space-y-2">
            {d.whyGo.map((w) => (
              <li key={w} className="flex gap-2">
                <span className="text-sea">✓</span>
                <span>{w}</span>
              </li>
            ))}
          </ul>
        </Card>
        <Card className="space-y-3">
          <div>
            <h3 className="mb-1 text-base">Great for</h3>
            <div className="flex flex-wrap gap-1.5">
              {d.goodFor.map((t) => (
                <Pill key={t}>{TRAVELER_TYPE_LABELS[t]}</Pill>
              ))}
            </div>
          </div>
          {d.notFor.length > 0 && (
            <div>
              <h3 className="mb-1 text-base">Harder for</h3>
              <div className="flex flex-wrap gap-1.5">
                {d.notFor.map((t) => (
                  <Pill key={t} tone="sun">
                    {TRAVELER_TYPE_LABELS[t]}
                  </Pill>
                ))}
              </div>
              {d.notForNote && <p className="mt-2 text-sm text-muted">{d.notForNote}</p>}
            </div>
          )}
        </Card>
      </div>

      {d.ease && (
        <Section title="How easy is it?">
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {(
              [
                ["Arrival", d.ease.arrival],
                ["Getting around", d.ease.gettingAround],
                ["Language", d.ease.language],
                ["Safety", d.ease.safety],
                ["Accessibility", d.ease.accessibility],
                ["Planning", d.ease.planning],
              ] as const
            ).map(([label, [score, note]]) => (
              <Card key={label} className="space-y-1">
                <div className="flex items-center justify-between">
                  <span className="font-medium">{label}</span>
                  <Dots value={score} />
                </div>
                <p className="text-sm text-muted">{note}</p>
              </Card>
            ))}
          </div>
        </Section>
      )}

      {top.length > 0 && (
        <Section title="Don't miss">
          <div className="grid gap-3 md:grid-cols-3">
            {top.map((p) => (
              <PlaceCard key={p.id} p={p} s={sym(d)} />
            ))}
          </div>
          <Link href={guidePath(d, "things-to-do")} className="text-sm text-sea underline">
            All things to do
          </Link>
        </Section>
      )}

      <Itineraries d={d} />

      <CompareWith d={d} />
    </div>
  );
}

function CompareWith({ d }: { d: Destination }) {
  const others = comparablePlaces().filter((x) => x.slug !== d.slug).slice(0, 6);
  if (!others.length) return null;
  return (
    <Section title={`Compare ${d.name}`}>
      <ul className="flex flex-wrap gap-2 text-sm">
        {others.map((o) => (
          <li key={o.slug}>
            <Link href={placePairPath(d.slug, o.slug)} className="block rounded-full border border-line bg-card px-3 py-1.5 hover:border-sea">
              {d.name} vs {o.name}
            </Link>
          </li>
        ))}
      </ul>
    </Section>
  );
}

function WhenToGo({ d }: { d: Destination }) {
  if (!d.months) return null;
  const now = new Date().getMonth();
  return (
    <div className="space-y-6">
      <p className="text-muted">
        Ratings weigh weather, crowds and prices together. Temperatures are average daily highs and lows.
      </p>
      <ul className="space-y-2 sm:hidden">
        {d.months.map((m, i) => (
          <li key={i} className={`rounded-xl border border-line p-3 ${i === now ? "bg-sea-soft/50" : "bg-card"}`}>
            <div className="flex items-center justify-between gap-3">
              <span className="font-medium">{MONTH_LONG[i]}</span>
              <Dots value={m.rating} label={`Rated ${m.rating} of 5`} />
            </div>
            <div className="mt-1 flex flex-wrap gap-x-4 gap-y-1 text-sm text-muted">
              <span>
                {cToF(m.highC)}° / {cToF(m.lowC)}°F
              </span>
              <span>{m.rainDays} rain days</span>
              <span>Crowds {m.crowds}/5</span>
              <span>Prices {m.prices}/5</span>
            </div>
            {m.note && <p className="mt-1 text-sm">{m.note}</p>}
          </li>
        ))}
      </ul>
      <div className="hidden overflow-x-auto rounded-xl border border-line bg-card sm:block">
        <table className="w-full min-w-[640px] text-sm">
          <thead className="bg-paper text-left text-muted">
            <tr>
              <th className="px-3 py-2 font-medium">Month</th>
              <th className="px-3 py-2 font-medium">Rating</th>
              <th className="px-3 py-2 font-medium">High / low</th>
              <th className="px-3 py-2 font-medium">Rain days</th>
              <th className="px-3 py-2 font-medium">Crowds</th>
              <th className="px-3 py-2 font-medium">Prices</th>
              <th className="px-3 py-2 font-medium">Note</th>
            </tr>
          </thead>
          <tbody>
            {d.months.map((m, i) => (
              <tr key={i} className={`border-t border-line ${i === now ? "bg-sea-soft/50" : ""}`}>
                <td className="px-3 py-2 font-medium">{MONTH_LONG[i]}</td>
                <td className="px-3 py-2">
                  <Dots value={m.rating} label={`Rated ${m.rating} of 5`} />
                </td>
                <td className="px-3 py-2 whitespace-nowrap">
                  {cToF(m.highC)}° / {cToF(m.lowC)}°F <span className="text-muted">({m.highC}° / {m.lowC}°C)</span>
                </td>
                <td className="px-3 py-2">{m.rainDays}</td>
                <td className="px-3 py-2">
                  <Dots value={m.crowds} label={`Crowds ${m.crowds} of 5`} />
                </td>
                <td className="px-3 py-2">
                  <Dots value={m.prices} label={`Prices ${m.prices} of 5`} />
                </td>
                <td className="px-3 py-2 text-muted">{m.note}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div aria-hidden className="flex h-24 items-end gap-1 rounded-xl border border-line bg-card p-3">
        {d.months.map((m, i) => (
          <div key={i} className="flex flex-1 flex-col items-center gap-1">
            <div className="w-full rounded-t bg-sun/70" style={{ height: `${Math.max(8, (m.highC / 35) * 56)}px` }} />
            <span className="text-[10px] text-muted">{MONTH_NAMES[i][0]}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

function ThingsToDo({ d }: { d: Destination }) {
  const all = placesFor(d.slug);
  const groups = [
    ["must-see", "Must see"],
    ["worth-it", "Worth it"],
    ["interest", "If you're interested"],
  ] as const;
  return (
    <div className="space-y-10">
      {groups.map(([tier, title]) => {
        const list = all.filter((p) => p.tier === tier);
        if (!list.length) return null;
        return (
          <Section key={tier} title={title}>
            <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-3">
              {list.map((p) => (
                <PlaceCard key={p.id} p={p} s={sym(d)} />
              ))}
            </div>
          </Section>
        );
      })}
      <Itineraries d={d} />
      {d.dayTrips?.length ? (
        <Section title="Day trips">
          <div className="grid gap-3 md:grid-cols-3">
            {d.dayTrips.map((t) => {
              const linked = getDestination(t.destination);
              return (
                <Card key={t.destination} className="space-y-1">
                  <h3 className="text-lg">
                    {linked ? (
                      <Link href={guidePath(linked)} className="hover:text-sea">
                        {linked.name}
                      </Link>
                    ) : (
                      t.destination
                    )}
                  </h3>
                  <p className="text-sm">{t.travelTime}</p>
                  <p className="text-sm text-muted">{t.how}</p>
                </Card>
              );
            })}
          </div>
        </Section>
      ) : null}
    </div>
  );
}

function Events({ d }: { d: Destination }) {
  const events = [...(d.events ?? [])].sort((a, b) => a.month - b.month);
  return (
    <div className="space-y-4">
      <p className="text-muted">Recurring festivals and seasonal moments. Dated listings for your trip come next.</p>
      <ol className="space-y-3">
        {events.map((e) => (
          <li key={e.name}>
            <Card className="flex gap-4">
              <div className="w-14 shrink-0 text-center">
                <div className="font-serif text-xl font-semibold text-sea">{MONTH_NAMES[e.month - 1]}</div>
              </div>
              <div>
                <h3 className="text-lg">{e.name}</h3>
                <p className="text-sm text-muted">{e.description}</p>
              </div>
            </Card>
          </li>
        ))}
      </ol>
    </div>
  );
}

function Stay({ d }: { d: Destination }) {
  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-baseline justify-between gap-3">
        <p className="text-muted">Where you sleep shapes the trip. Here is where each kind of traveler tends to be happiest.</p>
        {(d.neighborhoods?.length ?? 0) > 1 && (
          <Link
            href={hoodPairPath(`${d.slug}-${slugify(d.neighborhoods![0].name)}`, `${d.slug}-${slugify(d.neighborhoods![1].name)}`)}
            className="text-sm text-sea underline"
          >
            Compare neighborhoods side by side
          </Link>
        )}
      </div>
      <div className="grid gap-3 md:grid-cols-2">
        {d.neighborhoods?.map((n) => (
          <Card key={n.name} className="space-y-2">
            <div className="flex items-start justify-between gap-3">
              <h3 className="text-lg">{n.name}</h3>
              <span className="text-sm text-muted">{sym(d).repeat(n.priceLevel)}</span>
            </div>
            <p className="text-sm">{n.vibe}</p>
            <div className="flex flex-wrap gap-1.5">
              {n.bestFor.map((t) => (
                <Pill key={t}>{TRAVELER_TYPE_LABELS[t]}</Pill>
              ))}
            </div>
            <p className="text-sm">
              <span className="font-medium text-sea">Good:</span> {n.pros}
            </p>
            <p className="text-sm">
              <span className="font-medium text-sun">Watch for:</span> {n.cons}
            </p>
          </Card>
        ))}
      </div>
    </div>
  );
}

function Food({ d }: { d: Destination }) {
  if (!d.food) return null;
  return (
    <div className="space-y-6">
      <Section title="What to eat">
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {d.food.dishes.map((x) => (
            <Card key={x.name}>
              <h3 className="text-lg">{x.name}</h3>
              <p className="text-sm text-muted">{x.note}</p>
            </Card>
          ))}
        </div>
      </Section>
      <Card className="bg-sea-soft">
        <h3 className="mb-1 text-base">Good to know</h3>
        <p className="text-sm">{d.food.tips}</p>
      </Card>
    </div>
  );
}

function GettingAround({ d }: { d: Destination }) {
  const g = d.gettingThere;
  return (
    <div className="space-y-10">
      {g && (
        <Section title="Getting there">
          <Card className="space-y-1">
            <h3 className="text-base">Entry rules for US travelers</h3>
            <p className="text-sm">{g.entryRules.summary}</p>
            <p className="text-sm text-muted">
              <a className="text-sea underline" href={g.entryRules.url} target="_blank" rel="noreferrer">
                Official page
              </a>{" "}
              · checked {g.entryRules.asOf}
            </p>
          </Card>
          <p className="text-sm text-muted">Airports: {g.airports.map((a) => `${a.name} (${a.code})`).join(", ")}</p>
          <ul className="space-y-2 sm:hidden">
            {g.transfers.map((t) => (
              <li key={t.option} className="rounded-xl border border-line bg-card p-3 text-sm">
                <div className="font-medium">{t.option}</div>
                <div className="text-muted">
                  {t.minutes} min · {t.cost}
                </div>
                {t.notes && <div className="text-muted">{t.notes}</div>}
              </li>
            ))}
          </ul>
          <div className="hidden overflow-x-auto rounded-xl border border-line bg-card sm:block">
            <table className="w-full min-w-[520px] text-sm">
              <thead className="bg-paper text-left text-muted">
                <tr>
                  <th className="px-3 py-2 font-medium">From the airport</th>
                  <th className="px-3 py-2 font-medium">Time</th>
                  <th className="px-3 py-2 font-medium">Cost</th>
                  <th className="px-3 py-2 font-medium">Notes</th>
                </tr>
              </thead>
              <tbody>
                {g.transfers.map((t) => (
                  <tr key={t.option} className="border-t border-line">
                    <td className="px-3 py-2 font-medium">{t.option}</td>
                    <td className="px-3 py-2">{t.minutes} min</td>
                    <td className="px-3 py-2">{t.cost}</td>
                    <td className="px-3 py-2 text-muted">{t.notes}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Section>
      )}
      {d.gettingAround && (
        <Section title="Getting around">
          <div className="grid gap-3 md:grid-cols-3">
            <Card className="space-y-1 md:col-span-2">
              <div className="flex items-center gap-2">
                <span className="font-medium">Walkability</span>
                <Dots value={d.gettingAround.walkability} />
              </div>
              <p className="text-sm">{d.gettingAround.summary}</p>
              {d.gettingAround.passes && <p className="text-sm text-muted">{d.gettingAround.passes}</p>}
            </Card>
            <Card className="space-y-1">
              <h3 className="text-base">Driving</h3>
              <p className="text-sm">{d.gettingAround.car}</p>
            </Card>
          </div>
        </Section>
      )}
    </div>
  );
}

function Costs({ d }: { d: Destination }) {
  const cur = d.currency ?? "USD";
  return (
    <div className="space-y-8">
      <p className="text-muted">Per person, per day, sharing a double room. Change the currency at the top of the page.</p>
      <ul className="space-y-2 sm:hidden">
        {d.budget?.map((b) => (
          <li key={b.tier} className={`rounded-xl border border-line p-3 text-sm ${b.tier === "Mid" ? "bg-sea-soft/40" : "bg-card"}`}>
            <div className="flex items-baseline justify-between gap-3">
              <span className="font-medium">{b.tier}</span>
              <span className="text-base font-semibold">
                <Money amount={b.stay + b.food + b.transport + b.activities} currency={cur} />
                <span className="text-xs font-normal text-muted"> a day</span>
              </span>
            </div>
            <div className="mt-1 grid grid-cols-2 gap-x-4 gap-y-0.5 text-muted">
              <span>Stay <Money amount={b.stay} currency={cur} /></span>
              <span>Food <Money amount={b.food} currency={cur} /></span>
              <span>Transport <Money amount={b.transport} currency={cur} /></span>
              <span>Activities <Money amount={b.activities} currency={cur} /></span>
            </div>
          </li>
        ))}
      </ul>
      <div className="hidden overflow-x-auto rounded-xl border border-line bg-card sm:block">
        <table className="w-full min-w-[560px] text-sm">
          <thead className="bg-paper text-left text-muted">
            <tr>
              <th className="px-3 py-2 font-medium">Style</th>
              <th className="px-3 py-2 font-medium">Stay</th>
              <th className="px-3 py-2 font-medium">Food</th>
              <th className="px-3 py-2 font-medium">Transport</th>
              <th className="px-3 py-2 font-medium">Activities</th>
              <th className="px-3 py-2 font-medium">Daily total</th>
            </tr>
          </thead>
          <tbody>
            {d.budget?.map((b) => (
              <tr key={b.tier} className={`border-t border-line ${b.tier === "Mid" ? "bg-sea-soft/40" : ""}`}>
                <td className="px-3 py-2 font-medium">{b.tier}</td>
                <td className="px-3 py-2"><Money amount={b.stay} currency={cur} /></td>
                <td className="px-3 py-2"><Money amount={b.food} currency={cur} /></td>
                <td className="px-3 py-2"><Money amount={b.transport} currency={cur} /></td>
                <td className="px-3 py-2"><Money amount={b.activities} currency={cur} /></td>
                <td className="px-3 py-2 font-semibold">
                  <Money amount={b.stay + b.food + b.transport + b.activities} currency={cur} />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {d.everydayPrices && (
        <Section title="Everyday prices">
          <ul className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
            {d.everydayPrices.map((p) => (
              <li key={p.item} className="flex justify-between gap-3 rounded-lg border border-line bg-card px-3 py-2 text-sm">
                <span>{p.item}</span>
                <span className="font-medium"><Money amount={p.price} currency={cur} /></span>
              </li>
            ))}
          </ul>
        </Section>
      )}
    </div>
  );
}

function Safety({ d }: { d: Destination }) {
  const p = d.practical;
  return (
    <div className="space-y-8">
      <Advisory d={d} full />
      {p && (
        <div className="grid gap-3 md:grid-cols-2">
          <Card>
            <h3 className="text-base">Staying safe</h3>
            <p className="text-sm">{p.safetyNotes}</p>
          </Card>
          <Card>
            <h3 className="text-base">Common scams</h3>
            <p className="text-sm">{p.scams}</p>
          </Card>
          <Card>
            <h3 className="text-base">Emergency number</h3>
            <p className="text-sm">{p.emergency}</p>
          </Card>
          <Card>
            <h3 className="text-base">Accessibility</h3>
            <p className="text-sm">{p.accessibility}</p>
          </Card>
        </div>
      )}
      {p && (
        <Section title="Practical basics">
          <dl className="grid gap-x-8 gap-y-3 rounded-xl border border-line bg-card p-4 text-sm sm:grid-cols-2">
            {(
              [
                ["Language", p.languages],
                ["Plugs", p.plugs],
                ["Tipping", p.tipping],
                ["Tap water", p.tapWater],
                ["Currency", d.currency ?? ""],
              ] as const
            ).map(([k, v]) => (
              <div key={k}>
                <dt className="text-muted">{k}</dt>
                <dd>{v}</dd>
              </div>
            ))}
          </dl>
        </Section>
      )}
    </div>
  );
}

function Reviews({ d, ratings }: { d: Destination; ratings: RatingSummary }) {
  return (
    <div className="space-y-10">
      <div className="grid gap-3 md:grid-cols-3">
        <Card className="space-y-1">
          <div className="text-xs font-medium uppercase tracking-wide text-muted">Overall</div>
          <div className="flex items-baseline gap-2">
            <span className="font-serif text-4xl font-semibold">{ratings.overall?.toFixed(1) ?? "n/a"}</span>
            {ratings.overall !== null && <Stars value={ratings.overall} size="text-xl" />}
          </div>
          <p className="text-sm text-muted">
            Experts {ratings.expertOverall?.toFixed(1) ?? "n/a"} · Travelers {ratings.travelerOverall?.toFixed(1) ?? "n/a"}
          </p>
        </Card>
        <Card className="md:col-span-2">
          <ul className="grid gap-x-8 gap-y-2 sm:grid-cols-2">
            {ratings.categories.map((c) => (
              <li key={c.key} className="flex items-center gap-3 text-sm">
                <span className="w-28 shrink-0 text-muted">{RATING_LABELS[c.key]}</span>
                <span className="h-2 flex-1 overflow-hidden rounded-full bg-sea-soft">
                  <span className="block h-full rounded-full bg-sea" style={{ width: `${(c.value / 5) * 100}%` }} />
                </span>
                <span className="w-8 text-right font-medium">{c.value.toFixed(1)}</span>
              </li>
            ))}
          </ul>
        </Card>
      </div>

      <Section title="Expert reviews">
        <p className="text-sm text-muted">
          Estimated scores are our reading of an expert&apos;s published review, not scores they gave. Experts can claim
          their profile and leave their own.
        </p>
        <div className="grid gap-3 md:grid-cols-2">
          {d.expertReviews?.map((r) => (
            <Card key={r.expert} className="space-y-2">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <h3 className="text-lg leading-snug">{r.expert}</h3>
                  <p className="text-sm text-muted">{r.role}</p>
                </div>
                <div className="text-right">
                  <div className="font-serif text-2xl font-semibold">{r.scores.overall.toFixed(1)}</div>
                  <Pill tone={r.kind === "claimed" ? "sea" : "plain"}>
                    {r.kind === "claimed" ? "Their own score" : "Estimated by us"}
                  </Pill>
                </div>
              </div>
              <p className="text-sm">{r.summary}</p>
              <p className="text-xs text-muted">
                {Object.entries(r.scores)
                  .filter(([k]) => k !== "overall")
                  .map(([k, v]) => `${RATING_LABELS[k as keyof typeof RATING_LABELS]} ${v}`)
                  .join(" · ")}
              </p>
            </Card>
          ))}
        </div>
      </Section>

      <Section title="Traveler reviews">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <p className="text-sm text-muted">Every review is shown, good or bad. Verified means we confirmed the trip.</p>
          <Link href="/signup?next=review" className="rounded-full bg-sea px-4 py-2 text-sm font-medium text-white">
            Review your trip
          </Link>
        </div>
        <div className="space-y-3">
          {d.travelerReviews?.map((r, i) => (
            <Card key={i} className="space-y-2">
              <div className="flex flex-wrap items-center gap-2">
                <Stars value={r.scores.overall} />
                <span className="text-sm font-medium">{TRAVELER_TYPE_LABELS[r.travelerType]}</span>
                <span className="text-sm text-muted">
                  · {r.tripDays} days · {MONTH_LONG[Number(r.month.slice(5)) - 1]} {r.month.slice(0, 4)}
                </span>
                {r.verified && <Pill>Verified trip</Pill>}
                {!r.wouldReturn && <Pill tone="sun">Wouldn&apos;t return</Pill>}
              </div>
              <p>{r.text}</p>
              <p className="text-xs text-muted">
                {Object.entries(r.scores)
                  .filter(([k]) => k !== "overall")
                  .map(([k, v]) => `${RATING_LABELS[k as keyof typeof RATING_LABELS]} ${v}`)
                  .join(" · ")}
              </p>
            </Card>
          ))}
        </div>
      </Section>
    </div>
  );
}

export function TabContent({ tab, d, ratings }: { tab: TabKey; d: Destination; ratings: RatingSummary }) {
  switch (tab) {
    case "":
      return <Overview d={d} />;
    case "when-to-go":
      return <WhenToGo d={d} />;
    case "things-to-do":
      return <ThingsToDo d={d} />;
    case "events":
      return <Events d={d} />;
    case "where-to-stay":
      return <Stay d={d} />;
    case "food":
      return <Food d={d} />;
    case "getting-around":
      return <GettingAround d={d} />;
    case "costs":
      return <Costs d={d} />;
    case "safety":
      return <Safety d={d} />;
    case "reviews":
      return <Reviews d={d} ratings={ratings} />;
  }
}
