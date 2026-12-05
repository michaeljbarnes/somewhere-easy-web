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

function priceText(level: Place["priceLevel"], sym: string) {
  return level === 0 ? "Free" : sym.repeat(level);
}

function SectionHeading({ title, moreHref, moreLabel }: { title: string; moreHref?: string; moreLabel?: string }) {
  return (
    <div className="mb-7 flex flex-wrap items-baseline justify-between gap-4 border-b border-[var(--c3-border)] pb-3">
      <h2 className="text-2xl font-semibold tracking-tight text-[var(--c3-ink)] sm:text-3xl">{title}</h2>
      {moreHref && moreLabel && (
        <Link
          href={moreHref}
          className="inline-flex min-h-[44px] items-center text-sm font-medium text-[var(--c3-accent)] underline underline-offset-4 hover:opacity-80"
        >
          {moreLabel} →
        </Link>
      )}
    </div>
  );
}

export function C3GuideTabBody({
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
        {/* Why go — crisp gallery prose */}
        <section className="max-w-3xl space-y-5">
          <SectionHeading title={`Why ${d.name} is worth the trip`} />
          <ul className="space-y-3.5 text-base leading-relaxed text-[var(--c3-body)]">
            {editorialWhyGo(d).map((reason) => (
              <li key={reason} className="flex gap-3">
                <span className="mt-2.5 inline-block h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--c3-accent)]" />
                <span>{reason}</span>
              </li>
            ))}
          </ul>
          {d.notForNote && (
            <p className="border-t border-[var(--c3-border)] pt-4 text-base leading-relaxed text-[var(--c3-muted)]">
              <strong className="font-semibold text-[var(--c3-ink)]">Worth knowing first:</strong> {d.notForNote}
            </p>
          )}
        </section>

        {/* Book ahead — clean quiet list */}
        {bookAhead.length > 0 && (
          <section className="max-w-3xl">
            <SectionHeading title="Reserve ahead" />
            <ul className="divide-y divide-[var(--c3-border)]">
              {bookAhead.map((p) => (
                <li key={p.id} className="flex flex-col gap-1 py-4 first:pt-0 sm:flex-row sm:items-baseline sm:justify-between">
                  <span className="text-base font-semibold text-[var(--c3-ink)]">{p.name}</span>
                  <span className="text-sm font-medium text-[var(--c3-accent)]">{p.bookAhead}</span>
                </li>
              ))}
            </ul>
          </section>
        )}

        {/* Top sights — unobstructed 2-up postcard gallery */}
        {sights.length > 0 && (
          <section>
            <SectionHeading
              title="Don't miss"
              moreHref={conceptGuidePath(3, d, "things-to-do")}
              moreLabel={`All ${sights.length} sights`}
            />
            <div className="grid gap-10 md:grid-cols-2">
              {sights.slice(0, 4).map((p) => {
                const pKey = placePhotoKey(p.id) ?? fallbackPhoto;
                return (
                  <article key={p.id} className="space-y-3">
                    <div className="aspect-[16/10] w-full overflow-hidden rounded-lg bg-[var(--c3-tint)]">
                      <img
                        src={photoSrc(pKey, 860)}
                        alt={PHOTOS[pKey].alt}
                        loading="lazy"
                        className="h-full w-full object-cover"
                      />
                    </div>
                    <p className="text-sm font-medium text-[var(--c3-accent)]">
                      {p.neighborhood} · {p.timeNeeded} · {priceText(p.priceLevel, sym)}
                    </p>
                    <h3 className="text-xl font-semibold text-[var(--c3-ink)]">{p.name}</h3>
                    <p className="text-base leading-relaxed text-[var(--c3-body)]">{editorialPlaceWhy(p.why)}</p>
                  </article>
                );
              })}
            </div>
          </section>
        )}

        {/* Neighborhoods — spacious 2-up gallery */}
        {d.neighborhoods && d.neighborhoods.length > 0 && (
          <section>
            <SectionHeading
              title="Where to stay"
              moreHref={conceptGuidePath(3, d, "where-to-stay")}
              moreLabel="All neighborhoods"
            />
            <div className="grid gap-10 md:grid-cols-2">
              {d.neighborhoods.slice(0, 4).map((n) => {
                const pKey = neighborhoodPhotoKey(d.slug, n.name);
                return (
                  <article key={n.name} className="space-y-3">
                    <div className="aspect-[16/10] w-full overflow-hidden rounded-lg bg-[var(--c3-tint)]">
                      <img
                        src={photoSrc(pKey, 860)}
                        alt={`${n.name} — ${PHOTOS[pKey].alt}`}
                        loading="lazy"
                        className="h-full w-full object-cover"
                      />
                    </div>
                    <p className="text-sm font-medium text-[var(--c3-accent)]">
                      Best for {n.bestFor.slice(0, 2).map((t) => TRAVELER_TYPE_LABELS[t].toLowerCase()).join(" and ")}
                    </p>
                    <h3 className="text-xl font-semibold text-[var(--c3-ink)]">{n.name}</h3>
                    <p className="text-base leading-relaxed text-[var(--c3-body)]">{n.vibe}</p>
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
              title="Food and drink"
              moreHref={conceptGuidePath(3, d, "food")}
              moreLabel="Full food guide"
            />
            <div className="aspect-[16/9] w-full overflow-hidden rounded-lg bg-[var(--c3-tint)]">
              <img
                src={photoSrc(d.slug === "rome" ? "rome-pasta" : "london-street", 1100)}
                alt={PHOTOS[d.slug === "rome" ? "rome-pasta" : "london-street"].alt}
                loading="lazy"
                className="h-full w-full object-cover"
              />
            </div>
            {d.food?.tips && <p className="text-base leading-relaxed text-[var(--c3-body)]">{d.food.tips}</p>}
            {foods.length > 0 && (
              <ul className="divide-y divide-[var(--c3-border)]">
                {foods.slice(0, 3).map((p) => (
                  <li key={p.id} className="space-y-1 py-4">
                    <div className="flex flex-wrap items-baseline justify-between gap-2">
                      <h3 className="text-base font-semibold text-[var(--c3-ink)]">{p.name}</h3>
                      <span className="text-sm text-[var(--c3-muted)]">{p.neighborhood}</span>
                    </div>
                    <p className="text-base leading-relaxed text-[var(--c3-body)]">{editorialPlaceWhy(p.why)}</p>
                  </li>
                ))}
              </ul>
            )}
          </section>
        )}

        {/* Practical facts */}
        <section className="max-w-3xl">
          <SectionHeading
            title="Good to know"
            moreHref={conceptGuidePath(3, d, "getting-around")}
            moreLabel="Flights & transit"
          />
          <dl className="divide-y divide-[var(--c3-border)]">
            {factualPracticals(d).map((row) => (
              <div key={row.key} className="grid gap-1 py-4 first:pt-0 sm:grid-cols-3 sm:gap-6">
                <dt className="text-sm font-medium text-[var(--c3-accent)]">{row.label}</dt>
                <dd className="text-base leading-relaxed text-[var(--c3-body)] sm:col-span-2">{row.note}</dd>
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
      { title: "Shoulder months", items: months.filter((m) => m.rating === 3) },
      { title: "Peak heat or winter", items: months.filter((m) => m.rating <= 2) },
    ];
    return (
      <div className="max-w-3xl space-y-12">
        {seasons.map((s) =>
          s.items.length > 0 ? (
            <section key={s.title}>
              <SectionHeading title={s.title} />
              <ul className="divide-y divide-[var(--c3-border)]">
                {s.items.map((m) => (
                  <li key={m.name} className="space-y-1.5 py-5 first:pt-0">
                    <div className="flex flex-wrap items-baseline justify-between gap-2">
                      <h3 className="text-xl font-semibold text-[var(--c3-ink)]">{m.name}</h3>
                      <span className="text-sm font-medium text-[var(--c3-accent)]">
                        {cToF(m.highC)}°F / {cToF(m.lowC)}°F · {m.rainDays} rain days
                      </span>
                    </div>
                    {m.note && <p className="text-base leading-relaxed text-[var(--c3-body)]">{m.note}</p>}
                  </li>
                ))}
              </ul>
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
          <section className="space-y-10">
            {d.neighborhoods.map((n) => {
              const pKey = neighborhoodPhotoKey(d.slug, n.name);
              return (
                <article key={n.name} className="grid gap-7 border-b border-[var(--c3-border)] pb-10 last:border-b-0 md:grid-cols-12 md:items-center">
                  <div className="aspect-[16/10] w-full overflow-hidden rounded-lg bg-[var(--c3-tint)] md:col-span-5">
                    <img
                      src={photoSrc(pKey, 860)}
                      alt={`${n.name} — ${PHOTOS[pKey].alt}`}
                      loading="lazy"
                      className="h-full w-full object-cover"
                    />
                  </div>
                  <div className="space-y-2.5 md:col-span-7">
                    <p className="text-sm font-medium text-[var(--c3-accent)]">
                      Best for {n.bestFor.map((t) => TRAVELER_TYPE_LABELS[t].toLowerCase()).join(", ")} · {sym.repeat(n.priceLevel)}
                    </p>
                    <h2 className="text-2xl font-semibold text-[var(--c3-ink)]">{n.name}</h2>
                    <p className="text-base leading-relaxed text-[var(--c3-body)]">{n.vibe}</p>
                    <p className="text-base leading-relaxed text-[var(--c3-body)]">
                      <strong className="font-semibold text-[var(--c3-ink)]">Why stay here:</strong> {n.pros}
                    </p>
                    <p className="text-base leading-relaxed text-[var(--c3-muted)]">
                      <strong className="font-semibold text-[var(--c3-ink)]">Trade-off:</strong> {n.cons}
                    </p>
                  </div>
                </article>
              );
            })}
          </section>
        )}

        {stays.length > 0 && (
          <section className="max-w-3xl">
            <SectionHeading title="Sample hotels" />
            <ul className="divide-y divide-[var(--c3-border)]">
              {stays.map((s) => (
                <li key={s.id} className="space-y-1.5 py-5 first:pt-0">
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <h3 className="text-xl font-semibold text-[var(--c3-ink)]">{s.name}</h3>
                    <span className="text-sm text-[var(--c3-muted)]">
                      {s.neighborhood} · {priceText(s.priceLevel, sym)}
                    </span>
                  </div>
                  <p className="text-base leading-relaxed text-[var(--c3-body)]">{editorialPlaceWhy(s.why)}</p>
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
        <div className="space-y-10">
          {sights.map((p) => {
            const pKey = placePhotoKey(p.id) ?? fallbackPhoto;
            return (
              <article key={p.id} className="grid gap-7 border-b border-[var(--c3-border)] pb-10 last:border-b-0 md:grid-cols-12 md:items-center">
                <div className="aspect-[16/10] w-full overflow-hidden rounded-lg bg-[var(--c3-tint)] md:col-span-5">
                  <img
                    src={photoSrc(pKey, 860)}
                    alt={PHOTOS[pKey].alt}
                    loading="lazy"
                    className="h-full w-full object-cover"
                  />
                </div>
                <div className="space-y-2.5 md:col-span-7">
                  <p className="text-sm font-medium text-[var(--c3-accent)]">
                    {p.neighborhood} · {p.timeNeeded} · {priceText(p.priceLevel, sym)}
                  </p>
                  <h2 className="text-2xl font-semibold text-[var(--c3-ink)]">{p.name}</h2>
                  <p className="text-base leading-relaxed text-[var(--c3-body)]">{p.description}</p>
                  <p className="text-base leading-relaxed text-[var(--c3-body)]">{editorialPlaceWhy(p.why)}</p>
                  {p.bookAhead && (
                    <p className="text-sm font-medium text-[var(--c3-accent)]">Reserve ahead: {p.bookAhead}</p>
                  )}
                </div>
              </article>
            );
          })}
        </div>

        {d.itineraries && d.itineraries.length > 0 && (
          <section className="max-w-3xl">
            <SectionHeading title={`A ${d.itineraries[0].days}-day rhythm`} />
            <ol className="divide-y divide-[var(--c3-border)]">
              {d.itineraries[0].plan.map((day, idx) => (
                <li key={day.title} className="space-y-1.5 py-5 first:pt-0">
                  <p className="text-sm font-medium text-[var(--c3-accent)]">Day {idx + 1}</p>
                  <h3 className="text-xl font-semibold text-[var(--c3-ink)]">{day.title}</h3>
                  {day.notes && <p className="text-base leading-relaxed text-[var(--c3-body)]">{day.notes}</p>}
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
        <ul className="divide-y divide-[var(--c3-border)]">
          {(d.events ?? []).map((ev) => (
            <li key={ev.name} className="space-y-1.5 py-5 first:pt-0">
              <p className="text-sm font-medium text-[var(--c3-accent)]">{MONTH_LONG[ev.month - 1]}</p>
              <h2 className="text-xl font-semibold text-[var(--c3-ink)]">{ev.name}</h2>
              <p className="text-base leading-relaxed text-[var(--c3-body)]">{ev.description}</p>
            </li>
          ))}
        </ul>
      </section>
    );
  }

  if (tab === "food") {
    return (
      <div className="max-w-3xl space-y-12">
        <div className="aspect-[16/9] w-full overflow-hidden rounded-lg bg-[var(--c3-tint)]">
          <img
            src={photoSrc(d.slug === "rome" ? "rome-pasta" : "london-street", 1100)}
            alt={PHOTOS[d.slug === "rome" ? "rome-pasta" : "london-street"].alt}
            loading="lazy"
            className="h-full w-full object-cover"
          />
        </div>
        {d.food?.tips && <p className="text-base leading-relaxed text-[var(--c3-body)]">{d.food.tips}</p>}

        {d.food?.dishes && (
          <section>
            <SectionHeading title="Dishes to order" />
            <ul className="divide-y divide-[var(--c3-border)]">
              {d.food.dishes.map((dish) => (
                <li key={dish.name} className="space-y-1 py-4 first:pt-0">
                  <h3 className="text-xl font-semibold text-[var(--c3-ink)]">{dish.name}</h3>
                  <p className="text-base leading-relaxed text-[var(--c3-body)]">{dish.note}</p>
                </li>
              ))}
            </ul>
          </section>
        )}

        {foods.length > 0 && (
          <section>
            <SectionHeading title="Sample places to eat" />
            <ul className="divide-y divide-[var(--c3-border)]">
              {foods.map((p) => (
                <li key={p.id} className="space-y-1.5 py-5 first:pt-0">
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <h3 className="text-xl font-semibold text-[var(--c3-ink)]">{p.name}</h3>
                    <span className="text-sm text-[var(--c3-muted)]">
                      {p.neighborhood} · {priceText(p.priceLevel, sym)}
                    </span>
                  </div>
                  <p className="text-base leading-relaxed text-[var(--c3-body)]">{editorialPlaceWhy(p.why)}</p>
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
      <div className="max-w-3xl space-y-12">
        {d.gettingThere && (
          <section>
            <SectionHeading title="Flights and airport transfers" />
            <p className="mb-5 text-base leading-relaxed text-[var(--c3-body)]">
              Nonstop US flights:{" "}
              {Object.entries(d.gettingThere.directFrom)
                .map(([hub, hrs]) => `${hub} (${hrs}h)`)
                .join(", ")}
              .
            </p>
            <ul className="divide-y divide-[var(--c3-border)]">
              {d.gettingThere.transfers.map((tr) => (
                <li key={tr.option} className="space-y-1 py-4 first:pt-0">
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <span className="text-base font-semibold text-[var(--c3-ink)]">{tr.option}</span>
                    <span className="text-sm font-medium text-[var(--c3-accent)]">
                      {tr.minutes} min · {tr.cost}
                    </span>
                  </div>
                  {tr.notes && <p className="text-base text-[var(--c3-muted)]">{tr.notes}</p>}
                </li>
              ))}
            </ul>
          </section>
        )}

        {d.gettingAround && (
          <section className="space-y-4">
            <SectionHeading title={`Getting around ${d.name}`} />
            <p className="text-base leading-relaxed text-[var(--c3-body)]">{d.gettingAround.summary}</p>
            <p className="text-base leading-relaxed text-[var(--c3-muted)]">
              <strong className="font-semibold text-[var(--c3-ink)]">Driving:</strong> {d.gettingAround.car}
            </p>
            {d.gettingAround.passes && (
              <p className="text-base leading-relaxed text-[var(--c3-muted)]">
                <strong className="font-semibold text-[var(--c3-ink)]">Transit passes:</strong> {d.gettingAround.passes}
              </p>
            )}
          </section>
        )}

        {d.dayTrips && d.dayTrips.length > 0 && (
          <section>
            <SectionHeading title={`Day trips by train from ${d.name}`} />
            <ul className="divide-y divide-[var(--c3-border)]">
              {d.dayTrips.map((t) => (
                <li key={t.destination} className="space-y-1 py-4 first:pt-0">
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <h3 className="text-lg font-semibold text-[var(--c3-ink)]">{t.destination}</h3>
                    <span className="text-sm font-medium text-[var(--c3-accent)]">{t.travelTime}</span>
                  </div>
                  <p className="text-base text-[var(--c3-body)]">{t.how}</p>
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
      <div className="max-w-3xl space-y-12">
        <section>
          <SectionHeading title="Sample daily budget per person" />
          <p className="mb-5 text-base leading-relaxed text-[var(--c3-muted)]">
            Illustrative sample estimates in {d.currency ?? "local currency"}, excluding flights.
          </p>
          {d.budget && (
            <ul className="divide-y divide-[var(--c3-border)]">
              {d.budget.map((b) => {
                const total = b.stay + b.food + b.transport + b.activities;
                return (
                  <li key={b.tier} className="space-y-1.5 py-5 first:pt-0">
                    <div className="flex items-baseline justify-between gap-4">
                      <h3 className="text-xl font-semibold text-[var(--c3-ink)]">{b.tier}</h3>
                      <span className="text-lg font-semibold text-[var(--c3-accent)]">
                        {sym}{total} / day
                      </span>
                    </div>
                    <p className="text-sm text-[var(--c3-muted)]">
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
            <dl className="divide-y divide-[var(--c3-border)]">
              {d.everydayPrices.map((e) => (
                <div key={e.item} className="flex items-baseline justify-between gap-4 py-3.5 text-base">
                  <dt className="text-[var(--c3-body)]">{e.item}</dt>
                  <dd className="font-semibold text-[var(--c3-ink)]">{sym}{e.price}</dd>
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
          <section className="space-y-2 rounded-lg border border-[var(--c3-border)] bg-[var(--c3-surface)] p-6">
            <p className="text-sm font-medium text-[var(--c3-accent)]">
              US Travel Advisory · Level {d.advisory.level}
            </p>
            <p className="text-base leading-relaxed text-[var(--c3-body)]">{d.advisory.summary}</p>
            <a
              href={d.advisory.url}
              target="_blank"
              rel="noreferrer"
              className="inline-flex min-h-[44px] items-center text-sm font-medium text-[var(--c3-accent)] underline underline-offset-4"
            >
              Read State Department advisory →
            </a>
          </section>
        )}
        {d.practical && (
          <dl className="divide-y divide-[var(--c3-border)]">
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
                <dt className="text-sm font-medium text-[var(--c3-accent)]">{label}</dt>
                <dd className="text-base leading-relaxed text-[var(--c3-body)] sm:col-span-2">{val}</dd>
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
        <p className="mb-5 text-base leading-relaxed text-[var(--c3-muted)]">
          Sample blended rating: <strong className="font-semibold text-[var(--c3-ink)]">{ratings.overall?.toFixed(1) ?? "—"}/5</strong>.
          Expert scores marked estimated are our own summary of each publication&apos;s guide with a link to their page.
        </p>
        <dl className="divide-y divide-[var(--c3-border)]">
          {displayCategories(ratings).map((cat) => (
            <div key={cat.key} className="flex items-baseline justify-between py-3.5 text-base">
              <dt className="text-[var(--c3-body)]">{RATING_LABELS[cat.key]}</dt>
              <dd className="font-semibold text-[var(--c3-ink)]">{cat.value.toFixed(1)} / 5</dd>
            </div>
          ))}
        </dl>
      </section>

      {d.expertReviews && (
        <section>
          <SectionHeading title="Critic views (sample)" />
          <ul className="divide-y divide-[var(--c3-border)]">
            {d.expertReviews.map((r) => (
              <li key={r.expert} className="space-y-2 py-5 first:pt-0">
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <h3 className="text-xl font-semibold text-[var(--c3-ink)]">
                    {r.sourceUrl ? (
                      <a href={r.sourceUrl} target="_blank" rel="noreferrer" className="text-[var(--c3-accent)] underline underline-offset-4">
                        {r.expert}
                      </a>
                    ) : (
                      r.expert
                    )}
                  </h3>
                  <span className="text-sm font-semibold text-[var(--c3-ink)]">{r.scores.overall.toFixed(1)}/5</span>
                </div>
                <p className="text-sm text-[var(--c3-muted)]">
                  {r.kind === "claimed" ? "Claimed score" : "Estimated by Somewhere Easy"} · {r.role}
                </p>
                <p className="text-base leading-relaxed text-[var(--c3-body)]">{editorialExpertSummary(r.summary)}</p>
                <p className="text-sm text-[var(--c3-muted)]">
                  {displayReviewScoreEntries(r.scores).map(([k, v]) => `${RATING_LABELS[k]} ${v}`).join(" · ")}
                </p>
              </li>
            ))}
          </ul>
        </section>
      )}

      {d.travelerReviews && (
        <section>
          <SectionHeading title="Traveler notes (sample)" />
          <ul className="divide-y divide-[var(--c3-border)]">
            {d.travelerReviews.map((r, i) => (
              <li key={i} className="space-y-2 py-5 first:pt-0">
                <p className="text-base leading-relaxed text-[var(--c3-body)]">&ldquo;{r.text}&rdquo;</p>
                <p className="text-sm text-[var(--c3-muted)]">
                  <strong className="font-semibold text-[var(--c3-ink)]">{r.scores.overall}/5</strong> · {TRAVELER_TYPE_LABELS[r.travelerType]} ·{" "}
                  {r.tripDays} days · {MONTH_LONG[Number(r.month.slice(5)) - 1]} {r.month.slice(0, 4)}
                </p>
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}
