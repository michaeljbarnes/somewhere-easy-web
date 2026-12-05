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
import { C1Photo } from "./C1Photo";

function priceText(level: Place["priceLevel"], sym: string) {
  return level === 0 ? "Free" : sym.repeat(level);
}

function SectionHeading({ title, moreHref, moreLabel }: { title: string; moreHref?: string; moreLabel?: string }) {
  return (
    <div className="mb-8 flex flex-wrap items-baseline justify-between gap-4 border-t border-[var(--c1-rule)] pt-8">
      <h2 className="c1-serif text-2xl font-semibold text-[var(--c1-ink)] sm:text-3xl">{title}</h2>
      {moreHref && moreLabel && (
        <Link
          href={moreHref}
          className="c1-ui inline-flex min-h-[44px] items-center text-sm font-medium text-[var(--c1-accent)] underline underline-offset-4 hover:opacity-80"
        >
          {moreLabel} →
        </Link>
      )}
    </div>
  );
}

export function C1GuideTabBody({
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
        {/* Why go — serene single-column reading prose */}
        <section className="max-w-3xl space-y-5">
          <SectionHeading title={`Why ${d.name} is worth the flight`} />
          <ul className="space-y-4 text-base leading-relaxed text-[var(--c1-body)]">
            {editorialWhyGo(d).map((reason) => (
              <li key={reason} className="flex gap-3">
                <span className="text-[var(--c1-accent)]" aria-hidden>—</span>
                <span>{reason}</span>
              </li>
            ))}
          </ul>
          {d.notForNote && (
            <p className="pt-2 text-base leading-relaxed text-[var(--c1-muted)]">
              <strong className="font-semibold text-[var(--c1-ink)]">Worth planning around:</strong> {d.notForNote}
            </p>
          )}
        </section>

        {/* Book ahead — simple scannable list (no busy sidebar cards) */}
        {bookAhead.length > 0 && (
          <section className="max-w-3xl">
            <SectionHeading title="What to book before you fly" />
            <p className="mb-6 text-base leading-relaxed text-[var(--c1-muted)]">
              Timed tickets for these places sell out weeks ahead. Lock them in early — or ask us to arrange them with
              your hotel.
            </p>
            <ul className="divide-y divide-[var(--c1-rule)] border-y border-[var(--c1-rule)]">
              {bookAhead.map((p) => (
                <li key={p.id} className="flex flex-col gap-1 py-4 sm:flex-row sm:items-baseline sm:justify-between">
                  <span className="c1-serif text-base font-semibold text-[var(--c1-ink)]">{p.name}</span>
                  <span className="c1-ui text-sm text-[var(--c1-accent)]">{p.bookAhead}</span>
                </li>
              ))}
            </ul>
          </section>
        )}

        {/* Where to stay — calm 2-up gallery */}
        {d.neighborhoods && d.neighborhoods.length > 0 && (
          <section>
            <SectionHeading
              title="Where to stay"
              moreHref={conceptGuidePath(1, d, "where-to-stay")}
              moreLabel={`All ${d.neighborhoods.length} neighborhoods`}
            />
            <div className="grid gap-10 md:grid-cols-2">
              {d.neighborhoods.slice(0, 4).map((n) => {
                const pKey = neighborhoodPhotoKey(d.slug, n.name);
                return (
                  <article key={n.name} className="space-y-3">
                    <div className="aspect-[16/10] w-full overflow-hidden bg-[var(--c1-surface)]">
                      <img
                        src={photoSrc(pKey, 800)}
                        alt={`${n.name} — ${PHOTOS[pKey].alt}`}
                        loading="lazy"
                        className="h-full w-full object-cover"
                      />
                    </div>
                    <h3 className="c1-serif text-xl font-semibold text-[var(--c1-ink)]">{n.name}</h3>
                    <p className="text-base leading-relaxed text-[var(--c1-body)]">{n.vibe}</p>
                    <p className="c1-ui text-sm text-[var(--c1-muted)]">
                      Best for {n.bestFor.slice(0, 2).map((t) => TRAVELER_TYPE_LABELS[t].toLowerCase()).join(" and ")}.
                    </p>
                  </article>
                );
              })}
            </div>
          </section>
        )}

        {/* Top sights — spacious editorial picks */}
        {sights.length > 0 && (
          <section>
            <SectionHeading
              title="What to do first"
              moreHref={conceptGuidePath(1, d, "things-to-do")}
              moreLabel={`All ${sights.length} sights`}
            />
            <div className="grid gap-10 md:grid-cols-2">
              {sights.slice(0, 4).map((p) => {
                const pKey = placePhotoKey(p.id) ?? fallbackPhoto;
                return (
                  <article key={p.id} className="space-y-3">
                    <div className="aspect-[16/10] w-full overflow-hidden bg-[var(--c1-surface)]">
                      <img
                        src={photoSrc(pKey, 800)}
                        alt={PHOTOS[pKey].alt}
                        loading="lazy"
                        className="h-full w-full object-cover"
                      />
                    </div>
                    <p className="c1-ui text-sm text-[var(--c1-muted)]">
                      {p.neighborhood} · {p.timeNeeded} · {priceText(p.priceLevel, sym)}
                    </p>
                    <h3 className="c1-serif text-xl font-semibold text-[var(--c1-ink)]">{p.name}</h3>
                    <p className="text-base leading-relaxed text-[var(--c1-body)]">{editorialPlaceWhy(p.why)}</p>
                  </article>
                );
              })}
            </div>
          </section>
        )}

        {/* Eat & drink — single focal photograph + readable list */}
        {(d.food || foods.length > 0) && (
          <section className="max-w-3xl space-y-6">
            <SectionHeading
              title="Food and drink"
              moreHref={conceptGuidePath(1, d, "food")}
              moreLabel="Full food guide"
            />
            <C1Photo
              photoKey={d.slug === "rome" ? "rome-pasta" : "london-street"}
              aspect="aspect-[16/9]"
              width={1100}
            />
            {d.food?.tips && <p className="text-base leading-relaxed text-[var(--c1-body)]">{d.food.tips}</p>}
            {foods.length > 0 && (
              <ul className="divide-y divide-[var(--c1-rule)] border-y border-[var(--c1-rule)]">
                {foods.slice(0, 3).map((p) => (
                  <li key={p.id} className="space-y-1 py-4">
                    <div className="flex flex-wrap items-baseline justify-between gap-2">
                      <span className="c1-serif text-lg font-semibold text-[var(--c1-ink)]">{p.name}</span>
                      <span className="c1-ui text-sm text-[var(--c1-muted)]">{p.neighborhood}</span>
                    </div>
                    <p className="text-base leading-relaxed text-[var(--c1-muted)]">{editorialPlaceWhy(p.why)}</p>
                  </li>
                ))}
              </ul>
            )}
          </section>
        )}

        {/* Practical info — clean readable definitions */}
        <section className="max-w-3xl">
          <SectionHeading
            title="Practical information"
            moreHref={conceptGuidePath(1, d, "getting-around")}
            moreLabel="Flights & transit"
          />
          <dl className="divide-y divide-[var(--c1-rule)] border-y border-[var(--c1-rule)]">
            {factualPracticals(d).map((row) => (
              <div key={row.key} className="grid gap-1 py-4 sm:grid-cols-3 sm:gap-6">
                <dt className="c1-ui text-sm font-semibold text-[var(--c1-ink)]">{row.label}</dt>
                <dd className="text-base leading-relaxed text-[var(--c1-body)] sm:col-span-2">{row.note}</dd>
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
      <div className="max-w-3xl space-y-14">
        {seasons.map((s) =>
          s.items.length > 0 ? (
            <section key={s.title}>
              <SectionHeading title={s.title} />
              <div className="divide-y divide-[var(--c1-rule)] border-y border-[var(--c1-rule)]">
                {s.items.map((m) => (
                  <div key={m.name} className="space-y-1.5 py-5">
                    <div className="flex flex-wrap items-baseline justify-between gap-2">
                      <h3 className="c1-serif text-xl font-semibold text-[var(--c1-ink)]">{m.name}</h3>
                      <span className="c1-ui text-sm font-medium text-[var(--c1-accent)]">
                        {cToF(m.highC)}°F high / {cToF(m.lowC)}°F low · {m.rainDays} rain days
                      </span>
                    </div>
                    {m.note && <p className="text-base leading-relaxed text-[var(--c1-body)]">{m.note}</p>}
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
      <div className="space-y-16">
        {d.neighborhoods && (
          <section className="space-y-12">
            {d.neighborhoods.map((n) => {
              const pKey = neighborhoodPhotoKey(d.slug, n.name);
              return (
                <article key={n.name} className="grid gap-8 border-t border-[var(--c1-rule)] pt-10 md:grid-cols-12 md:items-start">
                  <div className="aspect-[16/10] w-full overflow-hidden bg-[var(--c1-surface)] md:col-span-5">
                    <img
                      src={photoSrc(pKey, 820)}
                      alt={`${n.name} — ${PHOTOS[pKey].alt}`}
                      loading="lazy"
                      className="h-full w-full object-cover"
                    />
                  </div>
                  <div className="space-y-3 md:col-span-7">
                    <p className="c1-ui text-sm font-medium text-[var(--c1-accent)]">
                      Best for {n.bestFor.map((t) => TRAVELER_TYPE_LABELS[t].toLowerCase()).join(", ")} · {sym.repeat(n.priceLevel)}
                    </p>
                    <h2 className="c1-serif text-2xl font-semibold text-[var(--c1-ink)]">{n.name}</h2>
                    <p className="text-base leading-relaxed text-[var(--c1-body)]">{n.vibe}</p>
                    <p className="text-base leading-relaxed text-[var(--c1-body)]">
                      <strong className="font-semibold text-[var(--c1-ink)]">Why stay here:</strong> {n.pros}
                    </p>
                    <p className="text-base leading-relaxed text-[var(--c1-muted)]">
                      <strong className="font-semibold text-[var(--c1-ink)]">Good to know:</strong> {n.cons}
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
            <ul className="divide-y divide-[var(--c1-rule)] border-y border-[var(--c1-rule)]">
              {stays.map((s) => (
                <li key={s.id} className="space-y-1.5 py-5">
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <h3 className="c1-serif text-xl font-semibold text-[var(--c1-ink)]">{s.name}</h3>
                    <span className="c1-ui text-sm text-[var(--c1-muted)]">
                      {s.neighborhood} · {priceText(s.priceLevel, sym)}
                    </span>
                  </div>
                  <p className="text-base leading-relaxed text-[var(--c1-body)]">{editorialPlaceWhy(s.why)}</p>
                </li>
              ))}
            </ul>
          </section>
        )}
      </div>
    );
  }

  if (tab === "things-to-do") {
    return (
      <div className="space-y-14">
        <div className="space-y-12">
          {sights.map((p) => {
            const pKey = placePhotoKey(p.id) ?? fallbackPhoto;
            return (
              <article key={p.id} className="grid gap-8 border-t border-[var(--c1-rule)] pt-10 md:grid-cols-12 md:items-start">
                <div className="aspect-[16/10] w-full overflow-hidden bg-[var(--c1-surface)] md:col-span-5">
                  <img
                    src={photoSrc(pKey, 820)}
                    alt={PHOTOS[pKey].alt}
                    loading="lazy"
                    className="h-full w-full object-cover"
                  />
                </div>
                <div className="space-y-3 md:col-span-7">
                  <p className="c1-ui text-sm text-[var(--c1-muted)]">
                    {p.neighborhood} · {p.timeNeeded} · {priceText(p.priceLevel, sym)}
                  </p>
                  <h2 className="c1-serif text-2xl font-semibold text-[var(--c1-ink)]">{p.name}</h2>
                  <p className="text-base leading-relaxed text-[var(--c1-body)]">{p.description}</p>
                  <p className="text-base leading-relaxed text-[var(--c1-body)]">{editorialPlaceWhy(p.why)}</p>
                  {p.bookAhead && (
                    <p className="c1-ui text-sm font-medium text-[var(--c1-accent)]">Book ahead: {p.bookAhead}</p>
                  )}
                </div>
              </article>
            );
          })}
        </div>

        {d.itineraries && d.itineraries.length > 0 && (
          <section className="max-w-3xl">
            <SectionHeading title={`How ${d.itineraries[0].days} days flow well`} />
            <ol className="divide-y divide-[var(--c1-rule)] border-y border-[var(--c1-rule)]">
              {d.itineraries[0].plan.map((day, idx) => (
                <li key={day.title} className="space-y-1.5 py-5">
                  <p className="c1-ui text-sm font-medium text-[var(--c1-accent)]">Day {idx + 1}</p>
                  <h3 className="c1-serif text-xl font-semibold text-[var(--c1-ink)]">{day.title}</h3>
                  {day.notes && <p className="text-base leading-relaxed text-[var(--c1-body)]">{day.notes}</p>}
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
        <div className="divide-y divide-[var(--c1-rule)] border-y border-[var(--c1-rule)]">
          {(d.events ?? []).map((ev) => (
            <article key={ev.name} className="space-y-1.5 py-5">
              <p className="c1-ui text-sm font-medium text-[var(--c1-accent)]">{MONTH_LONG[ev.month - 1]}</p>
              <h2 className="c1-serif text-xl font-semibold text-[var(--c1-ink)]">{ev.name}</h2>
              <p className="text-base leading-relaxed text-[var(--c1-body)]">{ev.description}</p>
            </article>
          ))}
        </div>
      </section>
    );
  }

  if (tab === "food") {
    return (
      <div className="max-w-3xl space-y-14">
        <C1Photo photoKey={d.slug === "rome" ? "rome-pasta" : "london-street"} aspect="aspect-[16/9]" width={1100} />
        {d.food?.tips && <p className="text-base leading-relaxed text-[var(--c1-body)]">{d.food.tips}</p>}

        {d.food?.dishes && (
          <section>
            <SectionHeading title="Dishes to look for" />
            <ul className="divide-y divide-[var(--c1-rule)] border-y border-[var(--c1-rule)]">
              {d.food.dishes.map((dish) => (
                <li key={dish.name} className="space-y-1 py-4">
                  <h3 className="c1-serif text-xl font-semibold text-[var(--c1-ink)]">{dish.name}</h3>
                  <p className="text-base leading-relaxed text-[var(--c1-body)]">{dish.note}</p>
                </li>
              ))}
            </ul>
          </section>
        )}

        {foods.length > 0 && (
          <section>
            <SectionHeading title="Sample places to eat" />
            <ul className="divide-y divide-[var(--c1-rule)] border-y border-[var(--c1-rule)]">
              {foods.map((p) => (
                <li key={p.id} className="space-y-1.5 py-5">
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <h3 className="c1-serif text-xl font-semibold text-[var(--c1-ink)]">{p.name}</h3>
                    <span className="c1-ui text-sm text-[var(--c1-muted)]">
                      {p.neighborhood} · {priceText(p.priceLevel, sym)}
                    </span>
                  </div>
                  <p className="text-base leading-relaxed text-[var(--c1-body)]">{editorialPlaceWhy(p.why)}</p>
                </li>
              ))}
            </ul>
          </section>
        )}
      </div>
    );
  }

  if (tab === "getting-around") {
    return (
      <div className="max-w-3xl space-y-14">
        {d.gettingThere && (
          <section>
            <SectionHeading title="Flights and airport transfers" />
            <p className="mb-6 text-base leading-relaxed text-[var(--c1-body)]">
              Nonstop US flights:{" "}
              {Object.entries(d.gettingThere.directFrom)
                .map(([hub, hrs]) => `${hub} (${hrs}h)`)
                .join(", ")}
              .
            </p>
            <ul className="divide-y divide-[var(--c1-rule)] border-y border-[var(--c1-rule)]">
              {d.gettingThere.transfers.map((tr) => (
                <li key={tr.option} className="space-y-1 py-4">
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <span className="c1-serif text-lg font-semibold text-[var(--c1-ink)]">{tr.option}</span>
                    <span className="c1-ui text-sm font-medium text-[var(--c1-accent)]">
                      {tr.minutes} min · {tr.cost}
                    </span>
                  </div>
                  {tr.notes && <p className="text-base text-[var(--c1-muted)]">{tr.notes}</p>}
                </li>
              ))}
            </ul>
          </section>
        )}

        {d.gettingAround && (
          <section className="space-y-4">
            <SectionHeading title={`Moving around ${d.name}`} />
            <p className="text-base leading-relaxed text-[var(--c1-body)]">{d.gettingAround.summary}</p>
            <p className="text-base leading-relaxed text-[var(--c1-muted)]">
              <strong className="font-semibold text-[var(--c1-ink)]">Driving:</strong> {d.gettingAround.car}
            </p>
            {d.gettingAround.passes && (
              <p className="text-base leading-relaxed text-[var(--c1-muted)]">
                <strong className="font-semibold text-[var(--c1-ink)]">Transit passes:</strong> {d.gettingAround.passes}
              </p>
            )}
          </section>
        )}

        {d.dayTrips && d.dayTrips.length > 0 && (
          <section>
            <SectionHeading title={`Day trips from ${d.name}`} />
            <ul className="divide-y divide-[var(--c1-rule)] border-y border-[var(--c1-rule)]">
              {d.dayTrips.map((t) => (
                <li key={t.destination} className="space-y-1 py-4">
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <h3 className="c1-serif text-lg font-semibold text-[var(--c1-ink)]">{t.destination}</h3>
                    <span className="c1-ui text-sm text-[var(--c1-accent)]">{t.travelTime}</span>
                  </div>
                  <p className="text-base text-[var(--c1-body)]">{t.how}</p>
                </li>
              ))}
            </ul>
          </section>
        )}
      </div>
    );
  }

  if (tab === "costs") {
    return (
      <div className="max-w-3xl space-y-14">
        <section>
          <SectionHeading title="Sample daily budget per person" />
          <p className="mb-6 text-base leading-relaxed text-[var(--c1-muted)]">
            Illustrative sample estimates in {d.currency ?? "local currency"}, excluding flights.
          </p>
          {d.budget && (
            <ul className="divide-y divide-[var(--c1-rule)] border-y border-[var(--c1-rule)]">
              {d.budget.map((b) => {
                const total = b.stay + b.food + b.transport + b.activities;
                return (
                  <li key={b.tier} className="space-y-1.5 py-5">
                    <div className="flex items-baseline justify-between gap-4">
                      <h3 className="c1-serif text-xl font-semibold text-[var(--c1-ink)]">{b.tier}</h3>
                      <span className="c1-ui text-lg font-semibold text-[var(--c1-accent)]">
                        {sym}{total} / day
                      </span>
                    </div>
                    <p className="c1-ui text-sm text-[var(--c1-muted)]">
                      Stay {sym}{b.stay} · Food {sym}{b.food} · Transit {sym}{b.transport} · Sights {sym}{b.activities}
                    </p>
                  </li>
                );
              })}
            </ul>
          )}
        </section>

        {d.everydayPrices && (
          <section>
            <SectionHeading title="Everyday sample prices" />
            <dl className="divide-y divide-[var(--c1-rule)] border-y border-[var(--c1-rule)]">
              {d.everydayPrices.map((e) => (
                <div key={e.item} className="flex items-baseline justify-between gap-4 py-3.5 text-base">
                  <dt className="text-[var(--c1-body)]">{e.item}</dt>
                  <dd className="c1-ui font-medium text-[var(--c1-ink)]">{sym}{e.price}</dd>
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
          <section className="space-y-2 border-l-2 border-[var(--c1-accent)] pl-5">
            <p className="c1-ui text-sm font-semibold text-[var(--c1-accent)]">
              US Travel Advisory · Level {d.advisory.level}
            </p>
            <p className="text-base leading-relaxed text-[var(--c1-body)]">{d.advisory.summary}</p>
            <a
              href={d.advisory.url}
              target="_blank"
              rel="noreferrer"
              className="c1-ui inline-flex min-h-[44px] items-center text-sm font-medium text-[var(--c1-accent)] underline underline-offset-4"
            >
              Read State Department advisory →
            </a>
          </section>
        )}
        {d.practical && (
          <dl className="divide-y divide-[var(--c1-rule)] border-y border-[var(--c1-rule)]">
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
                <dt className="c1-ui text-sm font-semibold text-[var(--c1-ink)]">{label}</dt>
                <dd className="text-base leading-relaxed text-[var(--c1-body)] sm:col-span-2">{val}</dd>
              </div>
            ))}
          </dl>
        )}
      </div>
    );
  }

  return (
    <div className="max-w-3xl space-y-14">
      <section>
        <SectionHeading title="Sample rating summary" />
        <p className="mb-6 text-base leading-relaxed text-[var(--c1-muted)]">
          Sample blended rating: <strong className="text-[var(--c1-ink)]">{ratings.overall?.toFixed(1) ?? "—"}/5</strong>.
          Expert ratings marked estimated are our own summary of each publication&apos;s published guide with a link to
          their source.
        </p>
        <dl className="divide-y divide-[var(--c1-rule)] border-y border-[var(--c1-rule)]">
          {displayCategories(ratings).map((cat) => (
            <div key={cat.key} className="flex items-baseline justify-between py-3.5 text-base">
              <dt className="text-[var(--c1-body)]">{RATING_LABELS[cat.key]}</dt>
              <dd className="c1-ui font-semibold text-[var(--c1-ink)]">{cat.value.toFixed(1)} / 5</dd>
            </div>
          ))}
        </dl>
      </section>

      {d.expertReviews && (
        <section>
          <SectionHeading title="Critic views (sample)" />
          <div className="divide-y divide-[var(--c1-rule)] border-y border-[var(--c1-rule)]">
            {d.expertReviews.map((r) => (
              <article key={r.expert} className="space-y-2 py-6">
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <h3 className="c1-serif text-xl font-semibold text-[var(--c1-ink)]">
                    {r.sourceUrl ? (
                      <a href={r.sourceUrl} target="_blank" rel="noreferrer" className="text-[var(--c1-accent)] underline underline-offset-4">
                        {r.expert}
                      </a>
                    ) : (
                      r.expert
                    )}
                  </h3>
                  <span className="c1-ui text-sm font-semibold text-[var(--c1-ink)]">{r.scores.overall.toFixed(1)}/5</span>
                </div>
                <p className="c1-ui text-sm text-[var(--c1-muted)]">
                  {r.kind === "claimed" ? "Claimed score" : "Estimated by Somewhere Easy"} · {r.role}
                </p>
                <p className="text-base leading-relaxed text-[var(--c1-body)]">{editorialExpertSummary(r.summary)}</p>
                <p className="c1-ui text-sm text-[var(--c1-muted)]">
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
          <div className="divide-y divide-[var(--c1-rule)] border-y border-[var(--c1-rule)]">
            {d.travelerReviews.map((r, i) => (
              <blockquote key={i} className="space-y-2 py-6">
                <p className="text-base leading-relaxed text-[var(--c1-body)]">&ldquo;{r.text}&rdquo;</p>
                <footer className="c1-ui text-sm text-[var(--c1-muted)]">
                  <strong className="text-[var(--c1-ink)]">{r.scores.overall}/5</strong> · {TRAVELER_TYPE_LABELS[r.travelerType]} ·{" "}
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
