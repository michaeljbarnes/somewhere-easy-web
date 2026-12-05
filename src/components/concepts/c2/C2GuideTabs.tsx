import Link from "next/link";
import { MONTH_LONG, placesFor } from "@/lib/content";
import type { RatingSummary } from "@/lib/ratings";
import { RATING_LABELS, TRAVELER_TYPE_LABELS, type Destination, type Place, type TabKey } from "@/lib/types";
import {
  bookAheadPlaces,
  conceptGuidePath,
  cToF,
  currencySym,
  displayCategories,
  displayReviewScoreEntries,
  editorialExpertSummary,
  editorialPlaceWhy,
  editorialWhyGo,
  factualPracticals,
} from "../guideHelpers";
import { destinationPhotoKey, neighborhoodPhotoKey, PHOTOS, photoSrc, placePhotoKey } from "../photos";
import { C2PhotoFrame } from "./C2Illustration";

function priceText(level: Place["priceLevel"], sym: string) {
  return level === 0 ? "Free" : sym.repeat(level);
}

function SectionHeading({ title, moreHref, moreLabel }: { title: string; moreHref?: string; moreLabel?: string }) {
  return (
    <div className="mb-7 flex flex-wrap items-baseline justify-between gap-4">
      <h2 className="c2-display text-2xl font-bold text-[var(--c2-ink)] sm:text-3xl">{title}</h2>
      {moreHref && moreLabel && (
        <Link
          href={moreHref}
          className="inline-flex min-h-[44px] items-center text-sm font-semibold text-[var(--c2-forest)] underline underline-offset-4 hover:opacity-80"
        >
          {moreLabel} →
        </Link>
      )}
    </div>
  );
}

export function C2GuideTabBody({
  tab,
  d,
  ratings,
}: {
  tab: TabKey;
  d: Destination;
  ratings: RatingSummary;
}) {
  const sym = currencySym(d);
  const allPlaces = placesFor(d.slug);
  const sights = allPlaces.filter((p) =>
    ["attraction", "museum", "park", "tour", "show", "neighborhood-walk"].includes(p.category),
  );
  const foods = allPlaces.filter((p) => ["restaurant", "cafe", "market"].includes(p.category));
  const stays = allPlaces.filter((p) => p.category === "hotel");
  const bookAhead = bookAheadPlaces(d);
  const fallbackPhoto = destinationPhotoKey(d.slug);

  if (tab === "") {
    return (
      <div className="space-y-16">
        {/* Warm field notes — why travelers fall for the city */}
        <section className="max-w-3xl rounded-3xl bg-[var(--c2-surface)] p-6 sm:p-8">
          <h2 className="c2-display text-2xl font-bold text-[var(--c2-ink)]">Why travelers love {d.name}</h2>
          <ul className="mt-5 space-y-3.5 text-base leading-relaxed text-[var(--c2-body)]">
            {editorialWhyGo(d).map((reason) => (
              <li key={reason} className="flex gap-3">
                <span className="mt-2 inline-block h-2 w-2 shrink-0 rounded-full bg-[var(--c2-forest)]" />
                <span>{reason}</span>
              </li>
            ))}
          </ul>
          {d.notForNote && (
            <p className="mt-5 border-t border-[var(--c2-border)] pt-4 text-base leading-relaxed text-[var(--c2-muted)]">
              <strong className="font-semibold text-[var(--c2-ink)]">Good to plan around:</strong> {d.notForNote}
            </p>
          )}
        </section>

        {/* Book ahead checklist — simple warm list */}
        {bookAhead.length > 0 && (
          <section className="max-w-3xl space-y-4">
            <SectionHeading title="Reserve these before you go" />
            <div className="divide-y divide-[var(--c2-border)] rounded-3xl bg-[var(--c2-surface)] px-6">
              {bookAhead.map((p) => (
                <div key={p.id} className="flex flex-col gap-1 py-4 sm:flex-row sm:items-baseline sm:justify-between">
                  <span className="text-base font-semibold text-[var(--c2-ink)]">{p.name}</span>
                  <span className="text-sm font-medium text-[var(--c2-forest)]">{p.bookAhead}</span>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Top sights — spacious unobstructed 2-up cards */}
        {sights.length > 0 && (
          <section>
            <SectionHeading
              title="The big sights"
              moreHref={conceptGuidePath(2, d, "things-to-do")}
              moreLabel={`All ${sights.length} places`}
            />
            <div className="grid gap-8 md:grid-cols-2">
              {sights.slice(0, 4).map((p) => {
                const pKey = placePhotoKey(p.id) ?? fallbackPhoto;
                return (
                  <article key={p.id} className="overflow-hidden rounded-3xl bg-[var(--c2-surface)]">
                    <div className="aspect-[16/10] w-full overflow-hidden">
                      <img
                        src={photoSrc(pKey, 800)}
                        alt={PHOTOS[pKey].alt}
                        loading="lazy"
                        className="h-full w-full object-cover"
                      />
                    </div>
                    <div className="space-y-2 p-6">
                      <p className="text-sm font-medium text-[var(--c2-forest)]">
                        {p.neighborhood} · {p.timeNeeded} · {priceText(p.priceLevel, sym)}
                      </p>
                      <h3 className="c2-display text-xl font-bold text-[var(--c2-ink)]">{p.name}</h3>
                      <p className="text-base leading-relaxed text-[var(--c2-body)]">{editorialPlaceWhy(p.why)}</p>
                    </div>
                  </article>
                );
              })}
            </div>
          </section>
        )}

        {/* Neighborhoods — spacious 2-up */}
        {d.neighborhoods && d.neighborhoods.length > 0 && (
          <section>
            <SectionHeading
              title="Where to stay"
              moreHref={conceptGuidePath(2, d, "where-to-stay")}
              moreLabel="See all neighborhoods"
            />
            <div className="grid gap-8 md:grid-cols-2">
              {d.neighborhoods.slice(0, 4).map((n) => {
                const pKey = neighborhoodPhotoKey(d.slug, n.name);
                return (
                  <article key={n.name} className="overflow-hidden rounded-3xl bg-[var(--c2-surface)]">
                    <div className="aspect-[16/10] w-full overflow-hidden">
                      <img
                        src={photoSrc(pKey, 800)}
                        alt={`${n.name} — ${PHOTOS[pKey].alt}`}
                        loading="lazy"
                        className="h-full w-full object-cover"
                      />
                    </div>
                    <div className="space-y-2 p-6">
                      <p className="text-sm font-medium text-[var(--c2-forest)]">
                        Best for {n.bestFor.slice(0, 2).map((t) => TRAVELER_TYPE_LABELS[t].toLowerCase()).join(" and ")}
                      </p>
                      <h3 className="c2-display text-xl font-bold text-[var(--c2-ink)]">{n.name}</h3>
                      <p className="text-base leading-relaxed text-[var(--c2-body)]">{n.vibe}</p>
                    </div>
                  </article>
                );
              })}
            </div>
          </section>
        )}

        {/* Food & Drink */}
        {(d.food || foods.length > 0) && (
          <section className="max-w-3xl space-y-6">
            <SectionHeading
              title="Local food and drink"
              moreHref={conceptGuidePath(2, d, "food")}
              moreLabel="Full food guide"
            />
            <C2PhotoFrame photoKey={d.slug === "rome" ? "rome-pasta" : "london-street"} aspect="aspect-[16/9]" width={1100} />
            {d.food?.tips && <p className="text-base leading-relaxed text-[var(--c2-body)]">{d.food.tips}</p>}
            {foods.length > 0 && (
              <div className="divide-y divide-[var(--c2-border)] rounded-3xl bg-[var(--c2-surface)] px-6">
                {foods.slice(0, 3).map((p) => (
                  <div key={p.id} className="space-y-1 py-4">
                    <div className="flex flex-wrap items-baseline justify-between gap-2">
                      <h3 className="text-base font-bold text-[var(--c2-ink)]">{p.name}</h3>
                      <span className="text-sm text-[var(--c2-muted)]">{p.neighborhood}</span>
                    </div>
                    <p className="text-base leading-relaxed text-[var(--c2-body)]">{editorialPlaceWhy(p.why)}</p>
                  </div>
                ))}
              </div>
            )}
          </section>
        )}

        {/* Practical facts */}
        <section className="max-w-3xl">
          <SectionHeading
            title="Helpful details"
            moreHref={conceptGuidePath(2, d, "getting-around")}
            moreLabel="Flights & transit"
          />
          <dl className="divide-y divide-[var(--c2-border)] rounded-3xl bg-[var(--c2-surface)] px-6">
            {factualPracticals(d).map((row) => (
              <div key={row.key} className="grid gap-1 py-4 sm:grid-cols-3 sm:gap-6">
                <dt className="text-sm font-semibold text-[var(--c2-forest)]">{row.label}</dt>
                <dd className="text-base leading-relaxed text-[var(--c2-body)] sm:col-span-2">{row.note}</dd>
              </div>
            ))}
          </dl>
        </section>
      </div>
    );
  }

  if (tab === "when-to-go") {
    const months = (d.months ?? []).map((m, idx) => ({ ...m, name: MONTH_LONG[idx] }));
    const seasons = [
      { title: "Best months to visit", items: months.filter((m) => m.rating >= 4) },
      { title: "Quieter shoulder months", items: months.filter((m) => m.rating === 3) },
      { title: "Hottest or chilliest months", items: months.filter((m) => m.rating <= 2) },
    ];
    return (
      <div className="max-w-3xl space-y-12">
        {seasons.map((s) =>
          s.items.length > 0 ? (
            <section key={s.title}>
              <SectionHeading title={s.title} />
              <div className="divide-y divide-[var(--c2-border)] rounded-3xl bg-[var(--c2-surface)] px-6">
                {s.items.map((m) => (
                  <div key={m.name} className="space-y-1.5 py-5">
                    <div className="flex flex-wrap items-baseline justify-between gap-2">
                      <h3 className="c2-display text-xl font-bold text-[var(--c2-ink)]">{m.name}</h3>
                      <span className="text-sm font-semibold text-[var(--c2-forest)]">
                        {cToF(m.highC)}°F / {cToF(m.lowC)}°F · {m.rainDays} rain days
                      </span>
                    </div>
                    {m.note && <p className="text-base leading-relaxed text-[var(--c2-body)]">{m.note}</p>}
                  </div>
                ))}
              </div>
            </section>
          ) : null,
        )}
      </div>
    );
  }

  if (tab === "where-to-stay") {
    return (
      <div className="space-y-14">
        {d.neighborhoods && (
          <section className="space-y-8">
            {d.neighborhoods.map((n) => {
              const pKey = neighborhoodPhotoKey(d.slug, n.name);
              return (
                <article key={n.name} className="grid gap-6 overflow-hidden rounded-3xl bg-[var(--c2-surface)] p-6 md:grid-cols-12 md:items-center sm:p-7">
                  <div className="aspect-[16/10] w-full overflow-hidden rounded-2xl md:col-span-5">
                    <img
                      src={photoSrc(pKey, 800)}
                      alt={`${n.name} — ${PHOTOS[pKey].alt}`}
                      loading="lazy"
                      className="h-full w-full object-cover"
                    />
                  </div>
                  <div className="space-y-2.5 md:col-span-7">
                    <p className="text-sm font-semibold text-[var(--c2-forest)]">
                      Best for {n.bestFor.map((t) => TRAVELER_TYPE_LABELS[t].toLowerCase()).join(", ")} · {sym.repeat(n.priceLevel)}
                    </p>
                    <h2 className="c2-display text-2xl font-bold text-[var(--c2-ink)]">{n.name}</h2>
                    <p className="text-base leading-relaxed text-[var(--c2-body)]">{n.vibe}</p>
                    <p className="text-base leading-relaxed text-[var(--c2-body)]">
                      <strong className="text-[var(--c2-ink)]">Why stay here:</strong> {n.pros}
                    </p>
                    <p className="text-base leading-relaxed text-[var(--c2-muted)]">
                      <strong className="text-[var(--c2-ink)]">Good to know:</strong> {n.cons}
                    </p>
                  </div>
                </article>
              );
            })}
          </section>
        )}

        {stays.length > 0 && (
          <section className="max-w-3xl">
            <SectionHeading title="Sample hotels to consider" />
            <div className="divide-y divide-[var(--c2-border)] rounded-3xl bg-[var(--c2-surface)] px-6">
              {stays.map((s) => (
                <div key={s.id} className="space-y-1.5 py-5">
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <h3 className="c2-display text-xl font-bold text-[var(--c2-ink)]">{s.name}</h3>
                    <span className="text-sm text-[var(--c2-muted)]">
                      {s.neighborhood} · {priceText(s.priceLevel, sym)}
                    </span>
                  </div>
                  <p className="text-base leading-relaxed text-[var(--c2-body)]">{editorialPlaceWhy(s.why)}</p>
                </div>
              ))}
            </div>
          </section>
        )}
      </div>
    );
  }

  if (tab === "things-to-do") {
    return (
      <div className="space-y-14">
        <div className="space-y-8">
          {sights.map((p) => {
            const pKey = placePhotoKey(p.id) ?? fallbackPhoto;
            return (
              <article key={p.id} className="grid gap-6 overflow-hidden rounded-3xl bg-[var(--c2-surface)] p-6 md:grid-cols-12 md:items-center sm:p-7">
                <div className="aspect-[16/10] w-full overflow-hidden rounded-2xl md:col-span-5">
                  <img
                    src={photoSrc(pKey, 800)}
                    alt={PHOTOS[pKey].alt}
                    loading="lazy"
                    className="h-full w-full object-cover"
                  />
                </div>
                <div className="space-y-2.5 md:col-span-7">
                  <p className="text-sm font-semibold text-[var(--c2-forest)]">
                    {p.neighborhood} · {p.timeNeeded} · {priceText(p.priceLevel, sym)}
                  </p>
                  <h2 className="c2-display text-2xl font-bold text-[var(--c2-ink)]">{p.name}</h2>
                  <p className="text-base leading-relaxed text-[var(--c2-body)]">{p.description}</p>
                  <p className="text-base leading-relaxed text-[var(--c2-body)]">{editorialPlaceWhy(p.why)}</p>
                  {p.bookAhead && (
                    <p className="text-sm font-semibold text-[var(--c2-forest)]">Book ahead: {p.bookAhead}</p>
                  )}
                </div>
              </article>
            );
          })}
        </div>

        {d.itineraries && d.itineraries.length > 0 && (
          <section className="max-w-3xl">
            <SectionHeading title={`A relaxed ${d.itineraries[0].days}-day pace`} />
            <ol className="divide-y divide-[var(--c2-border)] rounded-3xl bg-[var(--c2-surface)] px-6">
              {d.itineraries[0].plan.map((day, idx) => (
                <li key={day.title} className="space-y-1.5 py-5">
                  <p className="text-sm font-semibold text-[var(--c2-forest)]">Day {idx + 1}</p>
                  <h3 className="c2-display text-xl font-bold text-[var(--c2-ink)]">{day.title}</h3>
                  {day.notes && <p className="text-base leading-relaxed text-[var(--c2-body)]">{day.notes}</p>}
                </li>
              ))}
            </ol>
          </section>
        )}
      </div>
    );
  }

  if (tab === "events") {
    return (
      <section className="max-w-3xl">
        <SectionHeading title={`Annual events in ${d.name}`} />
        <div className="divide-y divide-[var(--c2-border)] rounded-3xl bg-[var(--c2-surface)] px-6">
          {(d.events ?? []).map((ev) => (
            <article key={ev.name} className="space-y-1.5 py-5">
              <p className="text-sm font-semibold text-[var(--c2-forest)]">{MONTH_LONG[ev.month - 1]}</p>
              <h2 className="c2-display text-xl font-bold text-[var(--c2-ink)]">{ev.name}</h2>
              <p className="text-base leading-relaxed text-[var(--c2-body)]">{ev.description}</p>
            </article>
          ))}
        </div>
      </section>
    );
  }

  if (tab === "food") {
    return (
      <div className="max-w-3xl space-y-12">
        <C2PhotoFrame photoKey={d.slug === "rome" ? "rome-pasta" : "london-street"} aspect="aspect-[16/9]" width={1100} />
        {d.food?.tips && <p className="text-base leading-relaxed text-[var(--c2-body)]">{d.food.tips}</p>}

        {d.food?.dishes && (
          <section>
            <SectionHeading title="Dishes worth seeking out" />
            <div className="divide-y divide-[var(--c2-border)] rounded-3xl bg-[var(--c2-surface)] px-6">
              {d.food.dishes.map((dish) => (
                <div key={dish.name} className="space-y-1 py-4">
                  <h3 className="c2-display text-xl font-bold text-[var(--c2-ink)]">{dish.name}</h3>
                  <p className="text-base leading-relaxed text-[var(--c2-body)]">{dish.note}</p>
                </div>
              ))}
            </div>
          </section>
        )}

        {foods.length > 0 && (
          <section>
            <SectionHeading title="Sample places to eat" />
            <div className="divide-y divide-[var(--c2-border)] rounded-3xl bg-[var(--c2-surface)] px-6">
              {foods.map((p) => (
                <div key={p.id} className="space-y-1.5 py-5">
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <h3 className="c2-display text-xl font-bold text-[var(--c2-ink)]">{p.name}</h3>
                    <span className="text-sm text-[var(--c2-muted)]">
                      {p.neighborhood} · {priceText(p.priceLevel, sym)}
                    </span>
                  </div>
                  <p className="text-base leading-relaxed text-[var(--c2-body)]">{editorialPlaceWhy(p.why)}</p>
                </div>
              ))}
            </div>
          </section>
        )}
      </div>
    );
  }

  if (tab === "getting-around") {
    return (
      <div className="max-w-3xl space-y-12">
        {d.gettingThere && (
          <section>
            <SectionHeading title="Flights and airport transfers" />
            <p className="mb-5 text-base leading-relaxed text-[var(--c2-body)]">
              Nonstop US flights:{" "}
              {Object.entries(d.gettingThere.directFrom)
                .map(([hub, hrs]) => `${hub} (${hrs}h)`)
                .join(", ")}
              .
            </p>
            <div className="divide-y divide-[var(--c2-border)] rounded-3xl bg-[var(--c2-surface)] px-6">
              {d.gettingThere.transfers.map((tr) => (
                <div key={tr.option} className="space-y-1 py-4">
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <span className="text-base font-bold text-[var(--c2-ink)]">{tr.option}</span>
                    <span className="text-sm font-semibold text-[var(--c2-forest)]">
                      {tr.minutes} min · {tr.cost}
                    </span>
                  </div>
                  {tr.notes && <p className="text-base text-[var(--c2-muted)]">{tr.notes}</p>}
                </div>
              ))}
            </div>
          </section>
        )}

        {d.gettingAround && (
          <section className="space-y-4 rounded-3xl bg-[var(--c2-surface)] p-6 sm:p-8">
            <h2 className="c2-display text-2xl font-bold text-[var(--c2-ink)]">Moving around {d.name}</h2>
            <p className="text-base leading-relaxed text-[var(--c2-body)]">{d.gettingAround.summary}</p>
            <p className="text-base leading-relaxed text-[var(--c2-muted)]">
              <strong className="text-[var(--c2-ink)]">Driving:</strong> {d.gettingAround.car}
            </p>
            {d.gettingAround.passes && (
              <p className="text-base leading-relaxed text-[var(--c2-muted)]">
                <strong className="text-[var(--c2-ink)]">Transit passes:</strong> {d.gettingAround.passes}
              </p>
            )}
          </section>
        )}

        {d.dayTrips && d.dayTrips.length > 0 && (
          <section>
            <SectionHeading title={`Day trips by train from ${d.name}`} />
            <div className="divide-y divide-[var(--c2-border)] rounded-3xl bg-[var(--c2-surface)] px-6">
              {d.dayTrips.map((t) => (
                <div key={t.destination} className="space-y-1 py-4">
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <h3 className="c2-display text-lg font-bold text-[var(--c2-ink)]">{t.destination}</h3>
                    <span className="text-sm font-semibold text-[var(--c2-forest)]">{t.travelTime}</span>
                  </div>
                  <p className="text-base text-[var(--c2-body)]">{t.how}</p>
                </div>
              ))}
            </div>
          </section>
        )}
      </div>
    );
  }

  if (tab === "costs") {
    return (
      <div className="max-w-3xl space-y-12">
        <section>
          <SectionHeading title="Sample daily budget per person" />
          <p className="mb-5 text-base leading-relaxed text-[var(--c2-muted)]">
            Illustrative sample estimates in {d.currency ?? "local currency"}, excluding flights.
          </p>
          {d.budget && (
            <div className="divide-y divide-[var(--c2-border)] rounded-3xl bg-[var(--c2-surface)] px-6">
              {d.budget.map((b) => {
                const total = b.stay + b.food + b.transport + b.activities;
                return (
                  <div key={b.tier} className="space-y-1.5 py-5">
                    <div className="flex items-baseline justify-between gap-4">
                      <h3 className="c2-display text-xl font-bold text-[var(--c2-ink)]">{b.tier}</h3>
                      <span className="text-lg font-bold text-[var(--c2-forest)]">
                        {sym}{total} / day
                      </span>
                    </div>
                    <p className="text-sm text-[var(--c2-muted)]">
                      Stay {sym}{b.stay} · Food {sym}{b.food} · Transit {sym}{b.transport} · Sights {sym}{b.activities}
                    </p>
                  </div>
                );
              })}
            </div>
          )}
        </section>

        {d.everydayPrices && (
          <section>
            <SectionHeading title="Everyday sample prices" />
            <dl className="divide-y divide-[var(--c2-border)] rounded-3xl bg-[var(--c2-surface)] px-6">
              {d.everydayPrices.map((e) => (
                <div key={e.item} className="flex items-baseline justify-between gap-4 py-3.5 text-base">
                  <dt className="text-[var(--c2-body)]">{e.item}</dt>
                  <dd className="font-semibold text-[var(--c2-ink)]">{sym}{e.price}</dd>
                </div>
              ))}
            </dl>
          </section>
        )}
      </div>
    );
  }

  if (tab === "safety") {
    return (
      <div className="max-w-3xl space-y-10">
        {d.advisory && (
          <section className="space-y-2 rounded-3xl bg-[var(--c2-surface)] p-6">
            <p className="text-sm font-semibold text-[var(--c2-forest)]">
              US Travel Advisory · Level {d.advisory.level}
            </p>
            <p className="text-base leading-relaxed text-[var(--c2-body)]">{d.advisory.summary}</p>
            <a
              href={d.advisory.url}
              target="_blank"
              rel="noreferrer"
              className="inline-flex min-h-[44px] items-center text-sm font-semibold text-[var(--c2-forest)] underline underline-offset-4"
            >
              Read State Department advisory →
            </a>
          </section>
        )}
        {d.practical && (
          <dl className="divide-y divide-[var(--c2-border)] rounded-3xl bg-[var(--c2-surface)] px-6">
            {[
              ["Safety notes", d.practical.safetyNotes],
              ["Common scams", d.practical.scams],
              ["Emergency number", d.practical.emergency],
              ["Tap water", d.practical.tapWater],
              ["Languages", d.practical.languages],
              ["Tipping", d.practical.tipping],
              ["Plugs", d.practical.plugs],
              ["Accessibility", d.practical.accessibility],
            ].map(([label, val]) => (
              <div key={label} className="grid gap-1 py-4 sm:grid-cols-3 sm:gap-6">
                <dt className="text-sm font-semibold text-[var(--c2-forest)]">{label}</dt>
                <dd className="text-base leading-relaxed text-[var(--c2-body)] sm:col-span-2">{val}</dd>
              </div>
            ))}
          </dl>
        )}
      </div>
    );
  }

  return (
    <div className="max-w-3xl space-y-12">
      <section>
        <SectionHeading title="Sample rating summary" />
        <p className="mb-5 text-base leading-relaxed text-[var(--c2-muted)]">
          Sample blended rating: <strong className="text-[var(--c2-ink)]">{ratings.overall?.toFixed(1) ?? "—"}/5</strong>.
          Expert scores marked estimated are our own summary of each publication&apos;s guide with a link to their page.
        </p>
        <dl className="divide-y divide-[var(--c2-border)] rounded-3xl bg-[var(--c2-surface)] px-6">
          {displayCategories(ratings).map((cat) => (
            <div key={cat.key} className="flex items-baseline justify-between py-3.5 text-base">
              <dt className="text-[var(--c2-body)]">{RATING_LABELS[cat.key]}</dt>
              <dd className="font-semibold text-[var(--c2-ink)]">{cat.value.toFixed(1)} / 5</dd>
            </div>
          ))}
        </dl>
      </section>

      {d.expertReviews && (
        <section>
          <SectionHeading title="Critic views (sample)" />
          <div className="space-y-4">
            {d.expertReviews.map((r) => (
              <article key={r.expert} className="space-y-2 rounded-3xl bg-[var(--c2-surface)] p-6">
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <h3 className="c2-display text-xl font-bold text-[var(--c2-ink)]">
                    {r.sourceUrl ? (
                      <a href={r.sourceUrl} target="_blank" rel="noreferrer" className="text-[var(--c2-forest)] underline underline-offset-4">
                        {r.expert}
                      </a>
                    ) : (
                      r.expert
                    )}
                  </h3>
                  <span className="text-sm font-bold text-[var(--c2-ink)]">{r.scores.overall.toFixed(1)}/5</span>
                </div>
                <p className="text-sm text-[var(--c2-muted)]">
                  {r.kind === "claimed" ? "Claimed score" : "Estimated by Somewhere Easy"} · {r.role}
                </p>
                <p className="text-base leading-relaxed text-[var(--c2-body)]">{editorialExpertSummary(r.summary)}</p>
                <p className="text-sm text-[var(--c2-muted)]">
                  {displayReviewScoreEntries(r.scores).map(([k, v]) => `${RATING_LABELS[k]} ${v}`).join(" · ")}
                </p>
              </article>
            ))}
          </div>
        </section>
      )}

      {d.travelerReviews && (
        <section>
          <SectionHeading title="Traveler notes (sample)" />
          <div className="space-y-4">
            {d.travelerReviews.map((r, i) => (
              <blockquote key={i} className="space-y-2 rounded-3xl bg-[var(--c2-surface)] p-6">
                <p className="text-base leading-relaxed text-[var(--c2-body)]">&ldquo;{r.text}&rdquo;</p>
                <footer className="text-sm text-[var(--c2-muted)]">
                  <strong className="text-[var(--c2-ink)]">{r.scores.overall}/5</strong> · {TRAVELER_TYPE_LABELS[r.travelerType]} ·{" "}
                  {r.tripDays} days · {MONTH_LONG[Number(r.month.slice(5)) - 1]} {r.month.slice(0, 4)}
                </footer>
              </blockquote>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
