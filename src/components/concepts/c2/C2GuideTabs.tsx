import Link from "next/link";
import {
  bestMonths,
  getDestination,
  MONTH_LONG,
  MONTH_NAMES,
  placeById,
  placesFor,
} from "@/lib/content";
import type { RatingSummary } from "@/lib/ratings";
import { RATING_LABELS, TRAVELER_TYPE_LABELS, type Destination, type TabKey } from "@/lib/types";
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
import { destinationPhotoKey, neighborhoodPhotoKey, placePhotoKey, PHOTOS, photoSrc } from "../photos";
import { C2PhotoFrame } from "./C2Illustration";

function FieldHeader({ tag, title, moreHref, moreLabel }: { tag: string; title: string; moreHref?: string; moreLabel?: string }) {
  return (
    <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
      <div>
        <span className="c2-mono inline-block rounded-md bg-[var(--c2-forest-soft)] px-2.5 py-0.5 text-[11px] font-medium uppercase tracking-wider text-[var(--c2-forest)]">
          {tag}
        </span>
        <h2 className="c2-display mt-2 text-2xl font-bold text-[var(--c2-ink)] sm:text-3xl">{title}</h2>
      </div>
      {moreHref && moreLabel && (
        <Link href={moreHref} className="text-sm font-semibold text-[var(--c2-forest)] hover:underline underline-offset-4">
          {moreLabel} →
        </Link>
      )}
    </div>
  );
}

function C2Overview({ d }: { d: Destination }) {
  const s = currencySym(d);
  const sights = placesFor(d.slug);
  const featuredSights = sights.filter((p) => p.tier === "must-see").slice(0, 4);
  const curiousSights = sights.filter((p) => p.tier !== "must-see").slice(0, 3);
  const hoods = (d.neighborhoods ?? []).slice(0, 4);
  const practicals = factualPracticals(d);

  return (
    <div className="space-y-12">
      {/* Story highlights + Honest friend notes */}
      <section className="grid gap-5 lg:grid-cols-12">
        <div className="rounded-2xl border border-[var(--c2-border)] bg-[var(--c2-surface)] p-6 lg:col-span-7">
          <span className="c2-mono text-[11px] font-semibold uppercase tracking-wider text-[var(--c2-forest)]">
            Why travelers fall for {d.name}
          </span>
          <ul className="mt-4 space-y-3.5">
            {editorialWhyGo(d).map((item, idx) => (
              <li key={item} className="flex items-start gap-3">
                <span className="c2-mono flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[var(--c2-sun)] text-xs font-bold text-[var(--c2-ink)]">
                  {idx + 1}
                </span>
                <span className="text-sm leading-relaxed text-[var(--c2-ink)] sm:text-base">{item}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="flex flex-col justify-between gap-4 rounded-2xl border border-[var(--c2-border)] bg-[var(--c2-sky)] p-6 lg:col-span-5">
          <div>
            <span className="c2-mono text-[11px] font-semibold uppercase tracking-wider text-[var(--c2-sky-ink)]">
              Great match for
            </span>
            <div className="mt-2.5 flex flex-wrap gap-1.5">
              {d.goodFor.map((t) => (
                <span
                  key={t}
                  className="rounded-full bg-[var(--c2-surface)] px-3 py-1 text-xs font-semibold text-[var(--c2-ink)]"
                >
                  {TRAVELER_TYPE_LABELS[t]}
                </span>
              ))}
            </div>
          </div>
          {d.notFor.length > 0 && (
            <div className="rounded-xl bg-[var(--c2-surface)]/85 p-4">
              <span className="c2-mono text-[10px] font-semibold uppercase tracking-wider text-[var(--c2-sun-deep)]">
                Heads up before booking
              </span>
              <p className="mt-1 text-xs font-semibold text-[var(--c2-ink)]">
                {d.notFor.map((t) => TRAVELER_TYPE_LABELS[t]).join(" · ")}
              </p>
              {d.notForNote && <p className="mt-1 text-xs leading-relaxed text-[var(--c2-muted)]">{d.notForNote}</p>}
            </div>
          )}
        </div>
      </section>

      {/* Atlas Obscura-style curiosity & headline places */}
      {featuredSights.length > 0 && (
        <section>
          <FieldHeader
            tag="Explore"
            title={`The big sights — and how to enjoy them`}
            moreHref={conceptGuidePath(2, d, "things-to-do")}
            moreLabel={`All ${sights.length} spots in ${d.name}`}
          />
          <div className="grid gap-5 sm:grid-cols-2">
            {featuredSights.map((p) => {
              const pKey = placePhotoKey(p.id) ?? destinationPhotoKey(d.slug);
              return (
                <article
                  key={p.id}
                  className="flex flex-col overflow-hidden rounded-2xl border border-[var(--c2-border)] bg-[var(--c2-surface)]"
                >
                  <div className="relative aspect-[16/10] w-full overflow-hidden">
                    <img
                      src={photoSrc(pKey, 720)}
                      alt={PHOTOS[pKey].alt}
                      loading="lazy"
                      className="h-full w-full object-cover"
                    />
                    <span className="c2-mono absolute bottom-2.5 left-2.5 rounded-full bg-[var(--c2-bg)]/95 px-2.5 py-0.5 text-[10px] font-medium uppercase tracking-wider text-[var(--c2-ink)]">
                      {p.neighborhood}
                    </span>
                  </div>
                  <div className="flex flex-1 flex-col p-5">
                    <div className="flex items-baseline justify-between gap-2">
                      <h3 className="c2-display text-xl font-bold text-[var(--c2-ink)]">{p.name}</h3>
                      <span className="c2-mono shrink-0 text-xs text-[var(--c2-muted)]">
                        {p.priceLevel === 0 ? "Free" : s.repeat(p.priceLevel)}
                      </span>
                    </div>
                    <p className="mt-1.5 text-sm leading-relaxed text-[var(--c2-muted)]">{p.description}</p>
                    <p className="mt-2 text-sm font-medium text-[var(--c2-ink)]">{editorialPlaceWhy(p.why)}</p>
                    <div className="mt-auto flex flex-wrap gap-1.5 pt-4">
                      <span className="rounded-full bg-[var(--c2-tint)] px-2.5 py-1 text-[11px] font-medium text-[var(--c2-ink)]">
                        {p.timeNeeded}
                      </span>
                      {p.bookAhead && (
                        <span className="rounded-full bg-[var(--c2-sun-soft)] px-2.5 py-1 text-[11px] font-semibold text-[var(--c2-sun-deep)]">
                          Book ahead: {p.bookAhead}
                        </span>
                      )}
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        </section>
      )}

      {/* Wildsam "Hidden Corners" discovery strip */}
      {curiousSights.length > 0 && (
        <section className="rounded-2xl border border-[var(--c2-border)] bg-[var(--c2-tint)] p-6">
          <FieldHeader
            tag="Local corners"
            title="Beyond the headline tickets"
            moreHref={conceptGuidePath(2, d, "things-to-do")}
            moreLabel="See all discoveries"
          />
          <div className="grid gap-4 md:grid-cols-3">
            {curiousSights.map((p) => (
              <div key={p.id} className="rounded-xl border border-[var(--c2-border)] bg-[var(--c2-surface)] p-4">
                <p className="c2-mono text-[10px] font-semibold uppercase tracking-wider text-[var(--c2-forest)]">
                  {p.neighborhood} · {p.timeNeeded}
                </p>
                <h3 className="c2-display mt-1 text-lg font-bold text-[var(--c2-ink)]">{p.name}</h3>
                <p className="mt-1.5 text-sm leading-relaxed text-[var(--c2-muted)]">{editorialPlaceWhy(p.why)}</p>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Where to stay postcards */}
      {hoods.length > 0 && (
        <section>
          <FieldHeader
            tag="Sleep"
            title="Pick your neighborhood vibe"
            moreHref={conceptGuidePath(2, d, "where-to-stay")}
            moreLabel="All neighborhoods"
          />
          <div className="grid gap-5 sm:grid-cols-2">
            {hoods.map((n) => {
              const pKey = neighborhoodPhotoKey(d.slug, n.name);
              return (
                <article
                  key={n.name}
                  className="overflow-hidden rounded-2xl border border-[var(--c2-border)] bg-[var(--c2-surface)]"
                >
                  <div className="aspect-[16/9] w-full overflow-hidden">
                    <img
                      src={photoSrc(pKey, 700)}
                      alt={PHOTOS[pKey].alt}
                      loading="lazy"
                      className="h-full w-full object-cover"
                    />
                  </div>
                  <div className="p-5">
                    <div className="flex items-baseline justify-between gap-2">
                      <h3 className="c2-display text-xl font-bold text-[var(--c2-ink)]">{n.name}</h3>
                      <span className="c2-mono text-xs text-[var(--c2-muted)]">{s.repeat(n.priceLevel)}</span>
                    </div>
                    <p className="mt-1 text-sm text-[var(--c2-ink)]">{n.vibe}</p>
                    <p className="mt-2.5 text-xs leading-relaxed text-[var(--c2-muted)]">
                      <strong className="text-[var(--c2-forest)]">Love:</strong> {n.pros} ·{" "}
                      <strong className="text-[var(--c2-sun-deep)]">Watch:</strong> {n.cons}
                    </p>
                  </div>
                </article>
              );
            })}
          </div>
        </section>
      )}

      {/* Wildsam "Local Flavors" food band */}
      {d.food && (
        <section className="overflow-hidden rounded-2xl border border-[var(--c2-border)] bg-[var(--c2-surface)]">
          <div className="grid md:grid-cols-12">
            <div className="aspect-[16/10] md:col-span-5 md:aspect-auto">
              <img
                src={photoSrc(d.slug === "rome" ? "rome-pasta" : "london-street", 800)}
                alt={PHOTOS[d.slug === "rome" ? "rome-pasta" : "london-street"].alt}
                loading="lazy"
                className="h-full w-full object-cover"
              />
            </div>
            <div className="p-6 md:col-span-7">
              <span className="c2-mono inline-block rounded-md bg-[var(--c2-sun-soft)] px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-wider text-[var(--c2-sun-deep)]">
                Local flavors
              </span>
              <h2 className="c2-display mt-2 text-2xl font-bold text-[var(--c2-ink)]">
                What to eat in {d.name}
              </h2>
              <ul className="mt-4 grid gap-3 sm:grid-cols-2">
                {d.food.dishes.slice(0, 4).map((dish) => (
                  <li key={dish.name} className="rounded-xl bg-[var(--c2-bg)] p-3">
                    <p className="font-bold text-[var(--c2-ink)]">{dish.name}</p>
                    <p className="mt-0.5 text-xs leading-relaxed text-[var(--c2-muted)]">{dish.note}</p>
                  </li>
                ))}
              </ul>
              <p className="mt-4 text-xs leading-relaxed text-[var(--c2-muted)]">{d.food.tips}</p>
              <Link
                href={conceptGuidePath(2, d, "food")}
                className="mt-3 inline-block text-sm font-semibold text-[var(--c2-forest)] hover:underline underline-offset-4"
              >
                Read the full food guide →
              </Link>
            </div>
          </div>
        </section>
      )}

      {/* Practical field notes (factual only — zero ease scores) */}
      {practicals.length > 0 && (
        <section>
          <FieldHeader
            tag="Field notes"
            title="Good to know before you go"
            moreHref={conceptGuidePath(2, d, "getting-around")}
            moreLabel="Transit & arrival guide"
          />
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {practicals.map((item) => (
              <div key={item.key} className="rounded-2xl border border-[var(--c2-border)] bg-[var(--c2-surface)] p-4">
                <p className="c2-mono text-[11px] font-semibold uppercase tracking-wider text-[var(--c2-forest)]">
                  {item.label}
                </p>
                <p className="mt-1.5 text-sm leading-relaxed text-[var(--c2-muted)]">{item.note}</p>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}

function C2WhenToGo({ d }: { d: Destination }) {
  if (!d.months) return null;
  return (
    <div className="space-y-8">
      <div className="rounded-2xl border border-[var(--c2-border)] bg-[var(--c2-forest-soft)] p-5">
        <p className="c2-mono text-[11px] font-semibold uppercase tracking-wider text-[var(--c2-forest)]">
          Sweet spot months
        </p>
        <p className="c2-display mt-1 text-2xl font-bold text-[var(--c2-ink)]">{bestMonths(d)}</p>
        <p className="mt-1 text-sm text-[var(--c2-muted)]">
          Temperatures below show typical daily highs and lows alongside crowds and hotel demand.
        </p>
      </div>

      {/* Friendly 12-month grid (responsive from 320px up, zero horizontal scroll!) */}
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {d.months.map((m, i) => {
          const isBest = m.rating === 5;
          return (
            <article
              key={MONTH_LONG[i]}
              className={`rounded-2xl border p-4 ${
                isBest
                  ? "border-[var(--c2-forest)] bg-[var(--c2-surface)]"
                  : "border-[var(--c2-border)] bg-[var(--c2-surface)]"
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <h3 className="c2-display text-lg font-bold text-[var(--c2-ink)]">{MONTH_LONG[i]}</h3>
                {isBest ? (
                  <span className="rounded-full bg-[var(--c2-sun)] px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-[var(--c2-ink)]">
                    Favorite
                  </span>
                ) : (
                  <span className="c2-mono text-xs text-[var(--c2-muted)]">
                    {cToF(m.highC)}° / {cToF(m.lowC)}°F
                  </span>
                )}
              </div>
              <p className="c2-mono mt-2 text-xs text-[var(--c2-forest)]">
                High {cToF(m.highC)}°F ({m.highC}°C) · Low {cToF(m.lowC)}°F
              </p>
              <p className="mt-1 text-xs text-[var(--c2-muted)]">
                {m.rainDays} rain days · Crowds {m.crowds}/5 · Prices {m.prices}/5
              </p>
              {m.note && <p className="mt-2 text-sm text-[var(--c2-ink)]">{m.note}</p>}
            </article>
          );
        })}
      </div>
    </div>
  );
}

function C2Stay({ d }: { d: Destination }) {
  const s = currencySym(d);
  return (
    <div className="space-y-6">
      <FieldHeader tag="Where to sleep" title={`Best neighborhoods in ${d.name}`} />
      <div className="grid gap-6 md:grid-cols-2">
        {d.neighborhoods?.map((n) => {
          const pKey = neighborhoodPhotoKey(d.slug, n.name);
          return (
            <article
              key={n.name}
              className="overflow-hidden rounded-2xl border border-[var(--c2-border)] bg-[var(--c2-surface)]"
            >
              <div className="relative aspect-[16/9] w-full overflow-hidden">
                <img
                  src={photoSrc(pKey, 760)}
                  alt={PHOTOS[pKey].alt}
                  loading="lazy"
                  className="h-full w-full object-cover"
                />
                <span className="c2-mono absolute top-3 right-3 rounded-full bg-[var(--c2-bg)]/95 px-2.5 py-1 text-xs font-semibold text-[var(--c2-ink)]">
                  {s.repeat(n.priceLevel)}
                </span>
              </div>
              <div className="p-5">
                <h3 className="c2-display text-2xl font-bold text-[var(--c2-ink)]">{n.name}</h3>
                <p className="mt-1 text-sm text-[var(--c2-ink)]">{n.vibe}</p>
                <div className="mt-3 flex flex-wrap gap-1.5">
                  {n.bestFor.map((t) => (
                    <span key={t} className="rounded-full bg-[var(--c2-forest-soft)] px-2.5 py-0.5 text-[11px] font-medium text-[var(--c2-forest)]">
                      {TRAVELER_TYPE_LABELS[t]}
                    </span>
                  ))}
                </div>
                <div className="mt-4 grid gap-2 rounded-xl bg-[var(--c2-bg)] p-3.5 text-xs">
                  <p><strong className="text-[var(--c2-forest)]">Good:</strong> {n.pros}</p>
                  <p><strong className="text-[var(--c2-sun-deep)]">Watch for:</strong> {n.cons}</p>
                </div>
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
}

function C2ThingsToDo({ d }: { d: Destination }) {
  const s = currencySym(d);
  const all = placesFor(d.slug);
  const tiers = [
    ["must-see", "Don't miss", "Headline stops worth building your mornings around"],
    ["worth-it", "Worth weaving in", "Neighborhood walks, piazzas, and local favorites"],
    ["interest", "Hidden corners", "If you have an extra afternoon"],
  ] as const;

  return (
    <div className="space-y-10">
      {tiers.map(([tier, tag, title]) => {
        const list = all.filter((p) => p.tier === tier);
        if (!list.length) return null;
        return (
          <section key={tier}>
            <FieldHeader tag={tag} title={title} />
            <div className="grid gap-5 sm:grid-cols-2">
              {list.map((p) => {
                const pKey = placePhotoKey(p.id);
                return (
                  <article
                    key={p.id}
                    className="overflow-hidden rounded-2xl border border-[var(--c2-border)] bg-[var(--c2-surface)]"
                  >
                    {pKey && (
                      <div className="aspect-[16/9] w-full overflow-hidden">
                        <img
                          src={photoSrc(pKey, 680)}
                          alt={PHOTOS[pKey].alt}
                          loading="lazy"
                          className="h-full w-full object-cover"
                        />
                      </div>
                    )}
                    <div className="p-5">
                      <div className="flex items-baseline justify-between gap-2">
                        <span className="c2-mono text-[10px] font-semibold uppercase tracking-wider text-[var(--c2-forest)]">
                          {p.neighborhood} · {p.timeNeeded}
                        </span>
                        <span className="c2-mono text-xs text-[var(--c2-muted)]">
                          {p.priceLevel === 0 ? "Free" : s.repeat(p.priceLevel)}
                        </span>
                      </div>
                      <h3 className="c2-display mt-1 text-xl font-bold text-[var(--c2-ink)]">{p.name}</h3>
                      <p className="mt-1.5 text-sm text-[var(--c2-muted)]">{p.description}</p>
                      <p className="mt-1.5 text-sm font-medium text-[var(--c2-ink)]">{editorialPlaceWhy(p.why)}</p>
                      {p.bookAhead && (
                        <p className="mt-3 inline-block rounded-full bg-[var(--c2-sun-soft)] px-3 py-1 text-xs font-semibold text-[var(--c2-sun-deep)]">
                          Book ahead: {p.bookAhead}
                        </p>
                      )}
                    </div>
                  </article>
                );
              })}
            </div>
          </section>
        );
      })}

      {d.itineraries && d.itineraries.length > 0 && (
        <section className="rounded-2xl border border-[var(--c2-border)] bg-[var(--c2-sky)] p-6">
          <FieldHeader tag="Sample rhythm" title={`${d.name} in ${d.itineraries[0].days} unhurried days`} />
          <ol className="grid gap-4 md:grid-cols-3">
            {d.itineraries[0].plan.map((day, idx) => (
              <li key={day.title} className="rounded-xl bg-[var(--c2-surface)] p-4">
                <span className="c2-mono text-[11px] font-semibold uppercase tracking-wider text-[var(--c2-forest)]">
                  Day {idx + 1}
                </span>
                <h3 className="c2-display mt-1 text-lg font-bold text-[var(--c2-ink)]">{day.title}</h3>
                <ul className="mt-2 space-y-1 text-xs font-medium text-[var(--c2-ink)]">
                  {day.placeIds.map((id) => (
                    <li key={id}>• {placeById(id)?.name ?? id}</li>
                  ))}
                </ul>
                {day.notes && <p className="mt-2 text-xs leading-relaxed text-[var(--c2-muted)]">{day.notes}</p>}
              </li>
            ))}
          </ol>
        </section>
      )}

      {d.dayTrips && d.dayTrips.length > 0 && (
        <section>
          <FieldHeader tag="Day trips" title={`Day trips by train from ${d.name}`} />
          <div className="grid gap-4 sm:grid-cols-3">
            {d.dayTrips.map((t) => {
              const linked = getDestination(t.destination);
              return (
                <div key={t.destination} className="rounded-2xl border border-[var(--c2-border)] bg-[var(--c2-surface)] p-5">
                  <span className="c2-mono text-xs font-semibold text-[var(--c2-forest)]">{t.travelTime}</span>
                  <h3 className="c2-display mt-1 text-xl font-bold text-[var(--c2-ink)]">
                    {linked ? (
                      <Link href={conceptGuidePath(2, linked)} className="hover:text-[var(--c2-forest)]">
                        {linked.name}
                      </Link>
                    ) : (
                      t.destination
                    )}
                  </h3>
                  <p className="mt-1 text-sm text-[var(--c2-muted)]">{t.how}</p>
                </div>
              );
            })}
          </div>
        </section>
      )}
    </div>
  );
}

function C2Food({ d }: { d: Destination }) {
  if (!d.food) return null;
  return (
    <div className="space-y-8">
      <C2PhotoFrame
        photoKey={d.slug === "rome" ? "rome-food" : "london-street"}
        aspect="aspect-[16/9]"
        stampLabel="Local table"
      />
      <section>
        <FieldHeader tag="Eat & drink" title={`Signature dishes of ${d.name}`} />
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {d.food.dishes.map((dish) => (
            <div key={dish.name} className="rounded-2xl border border-[var(--c2-border)] bg-[var(--c2-surface)] p-5">
              <h3 className="c2-display text-xl font-bold text-[var(--c2-ink)]">{dish.name}</h3>
              <p className="mt-1.5 text-sm leading-relaxed text-[var(--c2-muted)]">{dish.note}</p>
            </div>
          ))}
        </div>
      </section>
      <div className="rounded-2xl border border-[var(--c2-border)] bg-[var(--c2-sun-soft)] p-5">
        <p className="c2-mono text-[11px] font-semibold uppercase tracking-wider text-[var(--c2-sun-deep)]">
          Local dining tips
        </p>
        <p className="mt-1.5 text-sm leading-relaxed text-[var(--c2-ink)]">{d.food.tips}</p>
      </div>
    </div>
  );
}

function C2Costs({ d }: { d: Destination }) {
  const s = currencySym(d);
  return (
    <div className="space-y-10">
      <section>
        <FieldHeader tag="Daily budget" title={`What ${d.name} costs per day`} />
        <p className="mb-5 text-sm text-[var(--c2-muted)]">
          Sample daily estimates per person (sharing a double room), in local currency ({d.currency}).
        </p>
        <div className="grid gap-4 sm:grid-cols-2">
          {d.budget?.map((b) => {
            const total = b.stay + b.food + b.transport + b.activities;
            return (
              <div
                key={b.tier}
                className={`rounded-2xl border p-5 ${
                  b.tier === "Mid"
                    ? "border-[var(--c2-forest)] bg-[var(--c2-forest-soft)]"
                    : "border-[var(--c2-border)] bg-[var(--c2-surface)]"
                }`}
              >
                <div className="flex items-baseline justify-between gap-2">
                  <h3 className="c2-display text-xl font-bold text-[var(--c2-ink)]">{b.tier}</h3>
                  <span className="c2-display text-2xl font-bold text-[var(--c2-forest)]">
                    {s}{total}<span className="text-xs font-normal text-[var(--c2-muted)]">/day</span>
                  </span>
                </div>
                <dl className="mt-3 grid grid-cols-2 gap-2 border-t border-[var(--c2-border)] pt-3 text-xs text-[var(--c2-muted)]">
                  <div>Stay: <strong className="text-[var(--c2-ink)]">{s}{b.stay}</strong></div>
                  <div>Food: <strong className="text-[var(--c2-ink)]">{s}{b.food}</strong></div>
                  <div>Transit: <strong className="text-[var(--c2-ink)]">{s}{b.transport}</strong></div>
                  <div>Sights: <strong className="text-[var(--c2-ink)]">{s}{b.activities}</strong></div>
                </dl>
              </div>
            );
          })}
        </div>
      </section>

      {d.everydayPrices && (
        <section>
          <FieldHeader tag="Pocket prices" title="Everyday costs" />
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {d.everydayPrices.map((p) => (
              <div key={p.item} className="flex items-baseline justify-between gap-3 rounded-xl border border-[var(--c2-border)] bg-[var(--c2-surface)] px-4 py-3 text-sm">
                <span className="text-[var(--c2-ink)]">{p.item}</span>
                <span className="c2-mono shrink-0 font-semibold text-[var(--c2-forest)]">{s}{p.price}</span>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}

function C2GettingAround({ d }: { d: Destination }) {
  const g = d.gettingThere;
  return (
    <div className="space-y-10">
      {g && (
        <section className="space-y-5">
          <FieldHeader tag="Landing" title={`Getting to ${d.name}`} />
          <div className="rounded-2xl border border-[var(--c2-border)] bg-[var(--c2-sky)] p-5">
            <p className="c2-mono text-[11px] font-semibold uppercase tracking-wider text-[var(--c2-sky-ink)]">
              US Entry Rules · checked {g.entryRules.asOf}
            </p>
            <p className="mt-2 text-sm leading-relaxed text-[var(--c2-ink)]">{g.entryRules.summary}</p>
            <a href={g.entryRules.url} target="_blank" rel="noreferrer" className="mt-2 inline-block text-xs font-semibold text-[var(--c2-forest)] underline underline-offset-4">
              Official entry guidance →
            </a>
          </div>
          <div className="grid gap-4 md:grid-cols-3">
            {g.transfers.map((t) => (
              <div key={t.option} className="rounded-2xl border border-[var(--c2-border)] bg-[var(--c2-surface)] p-5">
                <span className="c2-mono text-xs font-semibold text-[var(--c2-forest)]">{t.minutes} min · {t.cost}</span>
                <h3 className="c2-display mt-1 text-lg font-bold text-[var(--c2-ink)]">{t.option}</h3>
                {t.notes && <p className="mt-1.5 text-sm text-[var(--c2-muted)]">{t.notes}</p>}
              </div>
            ))}
          </div>
        </section>
      )}
      {d.gettingAround && (
        <section className="grid gap-4 md:grid-cols-2">
          <div className="rounded-2xl border border-[var(--c2-border)] bg-[var(--c2-surface)] p-5">
            <p className="c2-mono text-[11px] font-semibold uppercase tracking-wider text-[var(--c2-forest)]">Walking &amp; Transit</p>
            <p className="mt-2 text-sm leading-relaxed text-[var(--c2-ink)]">{d.gettingAround.summary}</p>
            {d.gettingAround.passes && <p className="mt-2 text-xs text-[var(--c2-muted)]">{d.gettingAround.passes}</p>}
          </div>
          <div className="rounded-2xl border border-[var(--c2-border)] bg-[var(--c2-surface)] p-5">
            <p className="c2-mono text-[11px] font-semibold uppercase tracking-wider text-[var(--c2-sun-deep)]">About driving</p>
            <p className="mt-2 text-sm leading-relaxed text-[var(--c2-ink)]">{d.gettingAround.car}</p>
          </div>
        </section>
      )}
    </div>
  );
}

function C2Events({ d }: { d: Destination }) {
  const events = [...(d.events ?? [])].sort((a, b) => a.month - b.month);
  return (
    <section>
      <FieldHeader tag="Calendar" title={`Festivals & seasons in ${d.name}`} />
      <div className="grid gap-4 sm:grid-cols-2">
        {events.map((e) => (
          <div key={e.name} className="flex gap-4 rounded-2xl border border-[var(--c2-border)] bg-[var(--c2-surface)] p-5">
            <div className="c2-mono flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[var(--c2-sun-soft)] text-xs font-bold uppercase text-[var(--c2-sun-deep)]">
              {MONTH_NAMES[e.month - 1]}
            </div>
            <div>
              <h3 className="c2-display text-lg font-bold text-[var(--c2-ink)]">{e.name}</h3>
              <p className="mt-1 text-sm text-[var(--c2-muted)]">{e.description}</p>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}

function C2Safety({ d }: { d: Destination }) {
  const p = d.practical;
  return (
    <div className="space-y-8">
      {d.advisory && (
        <div className="rounded-2xl border border-[var(--c2-border)] bg-[var(--c2-sky)] p-5">
          <p className="c2-mono text-xs font-semibold uppercase tracking-wider text-[var(--c2-sky-ink)]">
            US State Department Advisory · Level {d.advisory.level}
          </p>
          <p className="mt-1.5 text-sm font-medium text-[var(--c2-ink)]">{d.advisory.summary}</p>
          <a href={d.advisory.url} target="_blank" rel="noreferrer" className="mt-2 inline-block text-xs font-semibold text-[var(--c2-forest)] underline underline-offset-4">
            Official advisory ({d.advisory.asOf}) →
          </a>
        </div>
      )}
      {p && (
        <div className="grid gap-4 sm:grid-cols-2">
          {(
            [
              ["Street awareness", p.safetyNotes],
              ["Watch out for", p.scams],
              ["Accessibility", p.accessibility],
              ["Emergency number", p.emergency],
              ["Language", p.languages],
              ["Tipping", p.tipping],
              ["Plugs", p.plugs],
              ["Tap water", p.tapWater],
            ] as const
          ).map(([label, val]) => (
            <div key={label} className="rounded-2xl border border-[var(--c2-border)] bg-[var(--c2-surface)] p-5">
              <p className="c2-mono text-[11px] font-semibold uppercase tracking-wider text-[var(--c2-forest)]">{label}</p>
              <p className="mt-1.5 text-sm leading-relaxed text-[var(--c2-ink)]">{val}</p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

function C2Reviews({ d, ratings }: { d: Destination; ratings: RatingSummary }) {
  const cats = displayCategories(ratings);
  return (
    <div className="space-y-10">
      <div className="grid gap-5 md:grid-cols-12">
        <div className="rounded-2xl border border-[var(--c2-border)] bg-[var(--c2-forest)] p-6 text-white md:col-span-4">
          <p className="c2-mono text-[11px] uppercase tracking-wider text-[var(--c2-sun)]">Overall sample rating</p>
          <p className="c2-display mt-2 text-5xl font-bold">{ratings.overall?.toFixed(1) ?? "—"}<span className="text-xl text-white/70">/5</span></p>
          <p className="mt-2 text-xs text-white/80">
            Experts {ratings.expertOverall?.toFixed(1) ?? "—"} · Travelers {ratings.travelerOverall?.toFixed(1) ?? "—"}
          </p>
        </div>
        <div className="rounded-2xl border border-[var(--c2-border)] bg-[var(--c2-surface)] p-6 md:col-span-8">
          <ul className="space-y-3">
            {cats.map((c) => (
              <li key={c.key} className="flex items-center gap-3 text-sm">
                <span className="w-28 shrink-0 font-medium text-[var(--c2-ink)]">{RATING_LABELS[c.key]}</span>
                <span className="h-2.5 flex-1 overflow-hidden rounded-full bg-[var(--c2-tint)]">
                  <span className="block h-full rounded-full bg-[var(--c2-forest)]" style={{ width: `${(c.value / 5) * 100}%` }} />
                </span>
                <span className="c2-mono w-8 text-right text-xs font-semibold text-[var(--c2-ink)]">{c.value.toFixed(1)}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>

      <section>
        <FieldHeader tag="Advisors & guides" title="What experts say" />
        <p className="mb-4 text-xs text-[var(--c2-muted)]">
          Scores marked &ldquo;Estimated by Somewhere Easy&rdquo; are our estimate from published reviews, never presented as the expert&apos;s own score.
        </p>
        <div className="grid gap-4 md:grid-cols-2">
          {d.expertReviews?.map((r) => (
            <article key={r.expert} className="rounded-2xl border border-[var(--c2-border)] bg-[var(--c2-surface)] p-5">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <h3 className="c2-display text-lg font-bold text-[var(--c2-ink)]">{r.expert}</h3>
                  <p className="text-xs text-[var(--c2-muted)]">{r.role}</p>
                </div>
                <span className="rounded-full bg-[var(--c2-forest-soft)] px-3 py-1 text-sm font-bold text-[var(--c2-forest)]">
                  {r.scores.overall.toFixed(1)}
                </span>
              </div>
              <p className="c2-mono mt-2 text-[10px] uppercase tracking-wider text-[var(--c2-muted)]">
                {r.kind === "claimed" ? "Their own score" : "Estimated by Somewhere Easy"}
              </p>
              <p className="mt-2.5 text-sm leading-relaxed text-[var(--c2-ink)]">{editorialExpertSummary(r.summary)}</p>
              <p className="c2-mono mt-3 text-[11px] text-[var(--c2-muted)]">
                {displayReviewScoreEntries(r.scores).map(([k, v]) => `${RATING_LABELS[k]} ${v}`).join(" · ")}
              </p>
            </article>
          ))}
        </div>
      </section>

      <section>
        <FieldHeader tag="Travelers" title="Recent trip notes" />
        <div className="space-y-3">
          {d.travelerReviews?.map((r, i) => (
            <blockquote key={i} className="rounded-2xl border border-[var(--c2-border)] bg-[var(--c2-surface)] p-5">
              <p className="text-sm leading-relaxed text-[var(--c2-ink)] sm:text-base">&ldquo;{r.text}&rdquo;</p>
              <footer className="mt-2.5 flex flex-wrap items-center gap-2 text-xs text-[var(--c2-muted)]">
                <strong className="rounded-full bg-[var(--c2-sun-soft)] px-2.5 py-0.5 text-[var(--c2-sun-deep)]">
                  {r.scores.overall}/5
                </strong>
                <span>{TRAVELER_TYPE_LABELS[r.travelerType]}</span>
                <span>· {r.tripDays} days · {MONTH_LONG[Number(r.month.slice(5)) - 1]} {r.month.slice(0, 4)}</span>
              </footer>
            </blockquote>
          ))}
        </div>
      </section>
    </div>
  );
}

export function C2GuideTabBody({ tab, d, ratings }: { tab: TabKey; d: Destination; ratings: RatingSummary }) {
  switch (tab) {
    case "":
      return <C2Overview d={d} />;
    case "when-to-go":
      return <C2WhenToGo d={d} />;
    case "where-to-stay":
      return <C2Stay d={d} />;
    case "things-to-do":
      return <C2ThingsToDo d={d} />;
    case "food":
      return <C2Food d={d} />;
    case "costs":
      return <C2Costs d={d} />;
    case "getting-around":
      return <C2GettingAround d={d} />;
    case "events":
      return <C2Events d={d} />;
    case "safety":
      return <C2Safety d={d} />;
    case "reviews":
      return <C2Reviews d={d} ratings={ratings} />;
  }
}

export function C2BookAheadBanner({ d }: { d: Destination }) {
  const list = bookAheadPlaces(d);
  if (!list.length) return null;
  return (
    <div className="rounded-2xl border border-[var(--c2-border)] bg-[var(--c2-surface)] p-5">
      <span className="c2-mono text-[11px] font-semibold uppercase tracking-wider text-[var(--c2-sun-deep)]">
        Reserve before you fly
      </span>
      <div className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {list.map((p) => (
          <div key={p.id} className="rounded-xl bg-[var(--c2-bg)] p-3">
            <p className="text-sm font-bold text-[var(--c2-ink)]">{p.name}</p>
            <p className="mt-0.5 text-xs text-[var(--c2-muted)]">{p.bookAhead}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
