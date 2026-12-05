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
  conceptComparePath,
  conceptGuidePath,
  cToF,
  currencySym,
  displayCategories,
  displayReviewScoreEntries,
  editorialExpertSummary,
  editorialPlaceWhy,
  editorialWhyGo,
  factualPracticals,
  midDailyTotal,
} from "../guideHelpers";
import { destinationPhotoKey, neighborhoodPhotoKey, placePhotoKey, PHOTOS, photoSrc } from "../photos";
import { C1Photo } from "./C1Photo";

function SectionRule({ num, title, href, hrefLabel }: { num: string; title: string; href?: string; hrefLabel?: string }) {
  return (
    <div className="mb-6 flex flex-wrap items-baseline justify-between gap-3 border-t border-[var(--c1-rule-strong)] pt-4">
      <div className="flex items-baseline gap-3">
        <span className="c1-ui text-[11px] font-semibold tracking-[0.14em] text-[var(--c1-accent)]">{num}</span>
        <h2 className="c1-display text-2xl font-semibold text-[var(--c1-ink)] sm:text-3xl">{title}</h2>
      </div>
      {href && hrefLabel && (
        <Link
          href={href}
          className="c1-ui text-xs font-medium uppercase tracking-[0.1em] text-[var(--c1-accent)] hover:underline underline-offset-4"
        >
          {hrefLabel} →
        </Link>
      )}
    </div>
  );
}

function C1Overview({ d }: { d: Destination }) {
  const s = currencySym(d);
  const sights = placesFor(d.slug).filter((p) => p.tier === "must-see").slice(0, 6);
  const hoods = (d.neighborhoods ?? []).slice(0, 4);
  const practicals = factualPracticals(d);
  const whyLines = editorialWhyGo(d);

  return (
    <div className="space-y-14">
      {/* 01 Why go + honest audience note */}
      <section aria-labelledby="c1-why">
        <SectionRule num="01" title={`Why ${d.name} earns the flight`} />
        <div className="grid gap-8 md:grid-cols-12">
          <div className="md:col-span-7">
            <ol className="divide-y divide-[var(--c1-rule)] border-b border-[var(--c1-rule)]">
              {whyLines.map((item, idx) => (
                <li key={item} className="flex gap-4 py-4 first:pt-0">
                  <span className="c1-display text-xl font-semibold text-[var(--c1-accent)]">
                    {String(idx + 1).padStart(2, "0")}
                  </span>
                  <p className="c1-serif text-base leading-relaxed text-[var(--c1-body)]">{item}</p>
                </li>
              ))}
            </ol>
          </div>

          <div className="border border-[var(--c1-rule)] bg-[var(--c1-surface)] p-5 md:col-span-5">
            <p className="c1-ui text-[11px] font-semibold uppercase tracking-[0.14em] text-[var(--c1-accent)]">
              Who loves it most
            </p>
            <p className="c1-serif mt-2 text-sm leading-relaxed text-[var(--c1-body)]">
              {d.goodFor.map((t) => TRAVELER_TYPE_LABELS[t]).join(" · ")}
            </p>
            {d.notFor.length > 0 && (
              <div className="mt-5 border-t border-[var(--c1-rule)] pt-4">
                <p className="c1-ui text-[11px] font-semibold uppercase tracking-[0.14em] text-[var(--c1-alert)]">
                  Worth planning around
                </p>
                <p className="c1-ui mt-1 text-xs font-medium text-[var(--c1-ink)]">
                  {d.notFor.map((t) => TRAVELER_TYPE_LABELS[t]).join(" · ")}
                </p>
                {d.notForNote && (
                  <p className="c1-serif mt-1.5 text-sm leading-relaxed text-[var(--c1-muted)]">{d.notForNote}</p>
                )}
              </div>
            )}
          </div>
        </div>
      </section>

      {/* 02 Stay — Condé Nast Traveler horizontal card rail */}
      {hoods.length > 0 && (
        <section>
          <SectionRule
            num="02"
            title="Where to stay"
            href={conceptGuidePath(1, d, "where-to-stay")}
            hrefLabel={`All ${d.neighborhoods?.length ?? 0} neighborhoods`}
          />
          <p className="c1-serif mb-6 max-w-2xl text-base leading-relaxed text-[var(--c1-muted)]">
            Where you sleep sets the rhythm of your mornings and evenings. Start with one of these four neighborhoods.
          </p>
          <div className="no-scrollbar -mx-4 flex snap-x snap-mandatory gap-5 overflow-x-auto px-4 pb-2 sm:mx-0 sm:grid sm:grid-cols-2 sm:overflow-visible sm:px-0">
            {hoods.map((n) => {
              const pKey = neighborhoodPhotoKey(d.slug, n.name);
              const photo = PHOTOS[pKey];
              return (
                <article key={n.name} className="w-[82vw] max-w-[300px] shrink-0 snap-start sm:w-auto sm:max-w-none">
                  <div className="aspect-[16/10] w-full overflow-hidden bg-[var(--c1-surface)]">
                    <img
                      src={photoSrc(pKey, 760)}
                      alt={photo.alt}
                      loading="lazy"
                      className="h-full w-full object-cover"
                    />
                  </div>
                  <div className="mt-3">
                    <p className="c1-ui text-[10px] font-medium uppercase tracking-[0.14em] text-[var(--c1-muted)]">
                      {n.bestFor.slice(0, 2).map((t) => TRAVELER_TYPE_LABELS[t]).join(" · ")} · {s.repeat(n.priceLevel)}
                    </p>
                    <h3 className="c1-display mt-1 text-2xl font-semibold text-[var(--c1-ink)]">{n.name}</h3>
                    <p className="c1-serif mt-1 text-sm leading-relaxed text-[var(--c1-body)]">{n.vibe}</p>
                    <p className="c1-ui mt-2 text-xs text-[var(--c1-muted)]">
                      <span className="font-semibold text-[var(--c1-ink)]">Why:</span> {n.pros}.{" "}
                      <span className="font-semibold text-[var(--c1-ink)]">Note:</span> {n.cons}.
                    </p>
                  </div>
                </article>
              );
            })}
          </div>
        </section>
      )}

      {/* 03 Do — CN Traveler photo rail + Monocle compact metadata lines */}
      {sights.length > 0 && (
        <section>
          <SectionRule
            num="03"
            title="What to see first"
            href={conceptGuidePath(1, d, "things-to-do")}
            hrefLabel="Full things to do list"
          />
          <div className="grid gap-7 sm:grid-cols-2">
            {sights.slice(0, 4).map((p) => {
              const pKey = placePhotoKey(p.id) ?? destinationPhotoKey(d.slug);
              return (
                <article key={p.id} className="flex flex-col border-b border-[var(--c1-rule)] pb-6">
                  <div className="aspect-[16/10] w-full overflow-hidden bg-[var(--c1-surface)]">
                    <img
                      src={photoSrc(pKey, 720)}
                      alt={PHOTOS[pKey].alt}
                      loading="lazy"
                      className="h-full w-full object-cover"
                    />
                  </div>
                  <p className="c1-ui mt-3 text-[10px] font-medium uppercase tracking-[0.14em] text-[var(--c1-muted)]">
                    {p.neighborhood} · {p.timeNeeded} · {p.priceLevel === 0 ? "Free" : s.repeat(p.priceLevel)}
                  </p>
                  <h3 className="c1-display mt-1 text-2xl font-semibold text-[var(--c1-ink)]">{p.name}</h3>
                  <p className="c1-serif mt-1.5 text-sm leading-relaxed text-[var(--c1-body)]">{p.description}</p>
                  <p className="c1-serif mt-1 text-sm italic text-[var(--c1-muted)]">{editorialPlaceWhy(p.why)}</p>
                  {p.bookAhead && (
                    <p className="c1-ui mt-3 inline-block self-start bg-[var(--c1-accent-soft)] px-2.5 py-1 text-[11px] font-medium text-[var(--c1-accent)]">
                      Book ahead: {p.bookAhead}
                    </p>
                  )}
                </article>
              );
            })}
          </div>
        </section>
      )}

      {/* 04 Eat & Drink */}
      {d.food && (
        <section>
          <SectionRule
            num="04"
            title="Eat & drink"
            href={conceptGuidePath(1, d, "food")}
            hrefLabel="Full food & dining guide"
          />
          <div className="grid gap-8 md:grid-cols-12 md:items-start">
            <div className="md:col-span-5">
              <C1Photo
                photoKey={d.slug === "rome" ? "rome-food" : "london-street"}
                aspect="aspect-[4/3]"
                width={800}
              />
            </div>
            <div className="md:col-span-7">
              <dl className="divide-y divide-[var(--c1-rule)] border-t border-[var(--c1-rule)]">
                {d.food.dishes.map((dish) => (
                  <div key={dish.name} className="grid gap-1 py-3.5 sm:grid-cols-12 sm:gap-4">
                    <dt className="c1-display text-lg font-semibold text-[var(--c1-ink)] sm:col-span-4">{dish.name}</dt>
                    <dd className="c1-serif text-sm leading-relaxed text-[var(--c1-muted)] sm:col-span-8">{dish.note}</dd>
                  </div>
                ))}
              </dl>
              <p className="c1-serif mt-4 border-l-2 border-[var(--c1-accent)] pl-4 text-sm leading-relaxed text-[var(--c1-body)]">
                {d.food.tips}
              </p>
            </div>
          </div>
        </section>
      )}

      {/* 05 Suggested 3-day pace */}
      {d.itineraries && d.itineraries.length > 0 && (
        <section>
          <SectionRule num="05" title={`How ${d.itineraries[0].days} unhurried days flow`} />
          <div className="grid gap-6 md:grid-cols-3">
            {d.itineraries[0].plan.map((day, idx) => (
              <div key={day.title} className="border-t border-[var(--c1-rule)] pt-4">
                <p className="c1-ui text-[11px] font-semibold uppercase tracking-[0.14em] text-[var(--c1-accent)]">
                  Day {idx + 1}
                </p>
                <h3 className="c1-display mt-1 text-2xl font-semibold text-[var(--c1-ink)]">{day.title}</h3>
                <ul className="c1-ui mt-3 space-y-1 text-xs font-medium text-[var(--c1-ink)]">
                  {day.placeIds.map((id) => (
                    <li key={id}>· {placeById(id)?.name ?? id}</li>
                  ))}
                </ul>
                {day.notes && (
                  <p className="c1-serif mt-3 text-sm leading-relaxed text-[var(--c1-muted)]">{day.notes}</p>
                )}
              </div>
            ))}
          </div>
        </section>
      )}

      {/* 06 Practical information (AFAR plain-language facts, zero ease scores) */}
      {practicals.length > 0 && (
        <section>
          <SectionRule
            num="06"
            title="Practical information"
            href={conceptGuidePath(1, d, "getting-around")}
            hrefLabel="Arrival & transit details"
          />
          <dl className="grid gap-x-8 gap-y-6 sm:grid-cols-2">
            {practicals.map((item) => (
              <div key={item.key} className="border-t border-[var(--c1-rule)] pt-3">
                <dt className="c1-ui text-xs font-semibold uppercase tracking-[0.12em] text-[var(--c1-ink)]">
                  {item.label}
                </dt>
                <dd className="c1-serif mt-1.5 text-sm leading-relaxed text-[var(--c1-muted)]">{item.note}</dd>
              </div>
            ))}
          </dl>
        </section>
      )}
    </div>
  );
}

function C1WhenToGo({ d }: { d: Destination }) {
  if (!d.months) return null;
  const seasons = [
    { name: "Spring (March – May)", indices: [2, 3, 4], lead: "Mild days, flowering terraces, and long twilight — April and May are the city's sweet spot." },
    { name: "Summer (June – August)", indices: [5, 6, 7], lead: "Long evenings and outdoor festivals, paired with peak hotel rates and intense afternoon heat." },
    { name: "Autumn (September – November)", indices: [8, 9, 10], lead: "Golden October warmth with calmer piazzas — the favorite window for returning travelers." },
    { name: "Winter (December – February)", indices: [11, 0, 1], lead: "Quiet museums, crisp skies, festive lights in December, and the gentlest hotel prices of the year." },
  ];

  return (
    <div className="space-y-12">
      {/* Season-by-season editorial reading blocks (Lonely Planet / AFAR) */}
      <section>
        <SectionRule num="01" title="Season by season" />
        <div className="grid gap-6 sm:grid-cols-2">
          {seasons.map((s) => {
            const highs = s.indices.map((i) => cToF(d.months![i].highC));
            const minH = Math.min(...highs);
            const maxH = Math.max(...highs);
            return (
              <article key={s.name} className="border-t border-[var(--c1-rule)] pt-4">
                <p className="c1-ui text-[11px] font-semibold uppercase tracking-[0.14em] text-[var(--c1-accent)]">
                  Highs {minH}°–{maxH}°F
                </p>
                <h3 className="c1-display mt-1 text-2xl font-semibold text-[var(--c1-ink)]">{s.name}</h3>
                <p className="c1-serif mt-2 text-sm leading-relaxed text-[var(--c1-body)]">{s.lead}</p>
              </article>
            );
          })}
        </div>
      </section>

      {/* Month-by-month ledger */}
      <section>
        <SectionRule num="02" title="Month-by-month weather & crowds" />
        <p className="c1-serif mb-5 text-sm text-[var(--c1-muted)]">
          Best overall windows: <strong className="text-[var(--c1-ink)]">{bestMonths(d)}</strong>. Temperatures shown in
          average daily highs and lows.
        </p>

        {/* Mobile stacked list (zero horizontal scroll at 320px) */}
        <ul className="divide-y divide-[var(--c1-rule)] border-y border-[var(--c1-rule)] sm:hidden">
          {d.months.map((m, i) => (
            <li key={MONTH_LONG[i]} className="py-3.5">
              <div className="flex items-baseline justify-between gap-2">
                <span className="c1-display text-xl font-semibold text-[var(--c1-ink)]">{MONTH_LONG[i]}</span>
                <span className="c1-ui text-xs font-medium text-[var(--c1-accent)]">
                  {cToF(m.highC)}° / {cToF(m.lowC)}°F
                </span>
              </div>
              <p className="c1-ui mt-1 text-xs text-[var(--c1-muted)]">
                {m.rainDays} rain days · Crowds {m.crowds}/5 · Hotel rates {m.prices}/5
              </p>
              {m.note && <p className="c1-serif mt-1.5 text-sm text-[var(--c1-body)]">{m.note}</p>}
            </li>
          ))}
        </ul>

        {/* Desktop crisp print table */}
        <div className="hidden overflow-x-auto sm:block">
          <table className="c1-ui w-full border-collapse text-left text-xs">
            <thead>
              <tr className="border-b border-[var(--c1-rule-strong)] text-[10px] uppercase tracking-[0.14em] text-[var(--c1-muted)]">
                <th className="py-2.5 pr-4 font-semibold">Month</th>
                <th className="py-2.5 pr-4 font-semibold">High / Low</th>
                <th className="py-2.5 pr-4 font-semibold">Rain days</th>
                <th className="py-2.5 pr-4 font-semibold">Crowds</th>
                <th className="py-2.5 pr-4 font-semibold">Prices</th>
                <th className="py-2.5 font-semibold">Editor&apos;s note</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--c1-rule)]">
              {d.months.map((m, i) => (
                <tr key={MONTH_LONG[i]} className={m.rating === 5 ? "bg-[var(--c1-accent-soft)]/50" : ""}>
                  <td className="py-3 pr-4 font-semibold text-[var(--c1-ink)]">
                    {MONTH_LONG[i]}
                    {m.rating === 5 && (
                      <span className="ml-2 text-[10px] font-medium uppercase tracking-wider text-[var(--c1-accent)]">
                        Peak pick
                      </span>
                    )}
                  </td>
                  <td className="py-3 pr-4 whitespace-nowrap text-[var(--c1-body)]">
                    {cToF(m.highC)}° / {cToF(m.lowC)}°F{" "}
                    <span className="text-[var(--c1-muted)]">({m.highC}°/{m.lowC}°C)</span>
                  </td>
                  <td className="py-3 pr-4 text-[var(--c1-muted)]">{m.rainDays}</td>
                  <td className="py-3 pr-4 text-[var(--c1-body)]">{m.crowds}/5</td>
                  <td className="py-3 pr-4 text-[var(--c1-body)]">{m.prices}/5</td>
                  <td className="c1-serif py-3 text-sm text-[var(--c1-muted)]">{m.note ?? "—"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}

function C1Stay({ d }: { d: Destination }) {
  const s = currencySym(d);
  return (
    <div className="space-y-10">
      <SectionRule num="01" title={`Neighborhoods of ${d.name}`} />
      <div className="space-y-10">
        {d.neighborhoods?.map((n, idx) => {
          const pKey = neighborhoodPhotoKey(d.slug, n.name);
          const photo = PHOTOS[pKey];
          return (
            <article
              key={n.name}
              className="grid gap-6 border-b border-[var(--c1-rule)] pb-10 md:grid-cols-12 md:items-center"
            >
              <div className="md:col-span-5">
                <div className="aspect-[16/10] w-full overflow-hidden bg-[var(--c1-surface)]">
                  <img
                    src={photoSrc(pKey, 760)}
                    alt={photo.alt}
                    loading="lazy"
                    className="h-full w-full object-cover"
                  />
                </div>
              </div>
              <div className="md:col-span-7">
                <p className="c1-ui text-[10px] font-semibold uppercase tracking-[0.16em] text-[var(--c1-accent)]">
                  {String(idx + 1).padStart(2, "0")} · {s.repeat(n.priceLevel)} ·{" "}
                  {n.bestFor.map((t) => TRAVELER_TYPE_LABELS[t]).join(" · ")}
                </p>
                <h3 className="c1-display mt-1.5 text-3xl font-semibold text-[var(--c1-ink)]">{n.name}</h3>
                <p className="c1-serif mt-2 text-base leading-relaxed text-[var(--c1-body)]">{n.vibe}</p>
                <div className="c1-ui mt-4 grid gap-3 border-t border-[var(--c1-rule)] pt-3 text-xs sm:grid-cols-2">
                  <div>
                    <span className="font-semibold uppercase tracking-wider text-[var(--c1-ink)]">Why stay here</span>
                    <p className="c1-serif mt-1 text-sm text-[var(--c1-muted)]">{n.pros}</p>
                  </div>
                  <div>
                    <span className="font-semibold uppercase tracking-wider text-[var(--c1-ink)]">Keep in mind</span>
                    <p className="c1-serif mt-1 text-sm text-[var(--c1-muted)]">{n.cons}</p>
                  </div>
                </div>
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
}

function C1ThingsToDo({ d }: { d: Destination }) {
  const s = currencySym(d);
  const all = placesFor(d.slug);
  const groups = [
    ["must-see", "01", "Headline sights"],
    ["worth-it", "02", "Worth weaving in"],
    ["interest", "03", "If you have extra time"],
  ] as const;

  return (
    <div className="space-y-12">
      {groups.map(([tier, num, title]) => {
        const list = all.filter((p) => p.tier === tier);
        if (!list.length) return null;
        return (
          <section key={tier}>
            <SectionRule num={num} title={title} />
            <div className="divide-y divide-[var(--c1-rule)] border-b border-[var(--c1-rule)]">
              {list.map((p) => {
                const pKey = placePhotoKey(p.id);
                return (
                  <article key={p.id} className="grid gap-5 py-6 md:grid-cols-12 md:items-start">
                    {pKey && (
                      <div className="md:col-span-4">
                        <div className="aspect-[16/10] w-full overflow-hidden bg-[var(--c1-surface)]">
                          <img
                            src={photoSrc(pKey, 640)}
                            alt={PHOTOS[pKey].alt}
                            loading="lazy"
                            className="h-full w-full object-cover"
                          />
                        </div>
                      </div>
                    )}
                    <div className={pKey ? "md:col-span-8" : "md:col-span-12"}>
                      <p className="c1-ui text-[10px] font-medium uppercase tracking-[0.14em] text-[var(--c1-muted)]">
                        {p.neighborhood} · {p.timeNeeded} · {p.priceLevel === 0 ? "Free" : s.repeat(p.priceLevel)}
                      </p>
                      <h3 className="c1-display mt-1 text-2xl font-semibold text-[var(--c1-ink)]">{p.name}</h3>
                      <p className="c1-serif mt-1.5 text-sm leading-relaxed text-[var(--c1-body)]">{p.description}</p>
                      <p className="c1-serif mt-1 text-sm italic text-[var(--c1-muted)]">{editorialPlaceWhy(p.why)}</p>
                      <div className="c1-ui mt-3 flex flex-wrap gap-2 text-[11px]">
                        {p.bookAhead && (
                          <span className="bg-[var(--c1-accent-soft)] px-2.5 py-0.5 font-medium text-[var(--c1-accent)]">
                            Book ahead: {p.bookAhead}
                          </span>
                        )}
                        {p.kidFriendly && (
                          <span className="border border-[var(--c1-rule)] px-2 py-0.5 text-[var(--c1-muted)]">Good with kids</span>
                        )}
                        {p.rainyDay && (
                          <span className="border border-[var(--c1-rule)] px-2 py-0.5 text-[var(--c1-muted)]">Rainy day</span>
                        )}
                        {p.stepFree && (
                          <span className="border border-[var(--c1-rule)] px-2 py-0.5 text-[var(--c1-muted)]">Step-free</span>
                        )}
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          </section>
        );
      })}

      {d.dayTrips && d.dayTrips.length > 0 && (
        <section>
          <SectionRule num="04" title={`Day trips from ${d.name}`} />
          <div className="grid gap-6 sm:grid-cols-3">
            {d.dayTrips.map((t) => {
              const linked = getDestination(t.destination);
              return (
                <div key={t.destination} className="border-t border-[var(--c1-rule)] pt-4">
                  <p className="c1-ui text-[11px] font-semibold uppercase tracking-[0.14em] text-[var(--c1-accent)]">
                    {t.travelTime}
                  </p>
                  <h3 className="c1-display mt-1 text-2xl font-semibold text-[var(--c1-ink)]">
                    {linked ? (
                      <Link href={conceptGuidePath(1, linked)} className="hover:text-[var(--c1-accent)]">
                        {linked.name}
                      </Link>
                    ) : (
                      t.destination
                    )}
                  </h3>
                  <p className="c1-serif mt-1.5 text-sm text-[var(--c1-muted)]">{t.how}</p>
                </div>
              );
            })}
          </div>
        </section>
      )}
    </div>
  );
}

function C1Food({ d }: { d: Destination }) {
  if (!d.food) return null;
  return (
    <div className="space-y-10">
      <C1Photo photoKey={d.slug === "rome" ? "rome-pasta" : "london-street"} aspect="aspect-[16/9]" width={1100} />
      <section>
        <SectionRule num="01" title="What to order" />
        <dl className="divide-y divide-[var(--c1-rule)] border-b border-[var(--c1-rule)]">
          {d.food.dishes.map((dish) => (
            <div key={dish.name} className="grid gap-1 py-4 sm:grid-cols-12 sm:gap-6">
              <dt className="c1-display text-2xl font-semibold text-[var(--c1-ink)] sm:col-span-4">{dish.name}</dt>
              <dd className="c1-serif text-base leading-relaxed text-[var(--c1-body)] sm:col-span-8">{dish.note}</dd>
            </div>
          ))}
        </dl>
      </section>
      <section className="border-l-2 border-[var(--c1-accent)] bg-[var(--c1-surface)] p-6">
        <p className="c1-ui text-[11px] font-semibold uppercase tracking-[0.14em] text-[var(--c1-accent)]">
          Table manners &amp; timing
        </p>
        <p className="c1-serif mt-2 text-base leading-relaxed text-[var(--c1-body)]">{d.food.tips}</p>
      </section>
    </div>
  );
}

function C1Costs({ d }: { d: Destination }) {
  const s = currencySym(d);
  const mid = midDailyTotal(d);
  return (
    <div className="space-y-12">
      <section>
        <SectionRule num="01" title="Daily budget by travel style" />
        <p className="c1-serif mb-6 text-sm text-[var(--c1-muted)]">
          Estimated per person, per day (sharing a double room). Sample figures in local currency ({d.currency}).
          {mid ? ` Mid-range averages ${s}${mid}/day.` : ""}
        </p>
        <div className="grid gap-4 sm:grid-cols-2">
          {d.budget?.map((b) => {
            const total = b.stay + b.food + b.transport + b.activities;
            return (
              <div
                key={b.tier}
                className={`border p-5 ${
                  b.tier === "Mid"
                    ? "border-[var(--c1-accent)] bg-[var(--c1-accent-soft)]/50"
                    : "border-[var(--c1-rule)] bg-[var(--c1-bg)]"
                }`}
              >
                <div className="flex items-baseline justify-between gap-2">
                  <h3 className="c1-display text-2xl font-semibold text-[var(--c1-ink)]">{b.tier}</h3>
                  <span className="c1-ui text-lg font-semibold text-[var(--c1-ink)]">
                    {s}{total}
                    <span className="text-xs font-normal text-[var(--c1-muted)]"> / day</span>
                  </span>
                </div>
                <dl className="c1-ui mt-4 grid grid-cols-2 gap-y-2 border-t border-[var(--c1-rule)] pt-3 text-xs text-[var(--c1-muted)]">
                  <div>Stay: <strong className="text-[var(--c1-ink)]">{s}{b.stay}</strong></div>
                  <div>Food: <strong className="text-[var(--c1-ink)]">{s}{b.food}</strong></div>
                  <div>Transit: <strong className="text-[var(--c1-ink)]">{s}{b.transport}</strong></div>
                  <div>Sights: <strong className="text-[var(--c1-ink)]">{s}{b.activities}</strong></div>
                </dl>
              </div>
            );
          })}
        </div>
      </section>

      {d.everydayPrices && (
        <section>
          <SectionRule num="02" title="Everyday prices on the ground" />
          <dl className="grid gap-x-8 divide-y divide-[var(--c1-rule)] border-y border-[var(--c1-rule)] sm:grid-cols-2 sm:divide-y-0">
            {d.everydayPrices.map((p) => (
              <div key={p.item} className="flex items-baseline justify-between gap-3 py-3 sm:border-b sm:border-[var(--c1-rule)]">
                <dt className="c1-serif text-sm text-[var(--c1-body)]">{p.item}</dt>
                <dd className="c1-ui shrink-0 text-sm font-semibold text-[var(--c1-ink)]">
                  {s}{p.price}
                </dd>
              </div>
            ))}
          </dl>
        </section>
      )}
    </div>
  );
}

function C1GettingAround({ d }: { d: Destination }) {
  const g = d.gettingThere;
  return (
    <div className="space-y-12">
      {g && (
        <section>
          <SectionRule num="01" title="Arriving & entry rules" />
          <div className="border-l-2 border-[var(--c1-accent)] bg-[var(--c1-surface)] p-5">
            <p className="c1-ui text-[11px] font-semibold uppercase tracking-[0.14em] text-[var(--c1-accent)]">
              For US travelers · checked {g.entryRules.asOf}
            </p>
            <p className="c1-serif mt-2 text-sm leading-relaxed text-[var(--c1-body)]">{g.entryRules.summary}</p>
            <a
              href={g.entryRules.url}
              target="_blank"
              rel="noreferrer"
              className="c1-ui mt-2 inline-block text-xs font-medium text-[var(--c1-accent)] underline underline-offset-4"
            >
              Read the official entry page →
            </a>
          </div>

          <h3 className="c1-display mt-8 text-2xl font-semibold text-[var(--c1-ink)]">From the airport</h3>
          <p className="c1-ui mt-1 text-xs text-[var(--c1-muted)]">
            Main airports: {g.airports.map((a) => `${a.name} (${a.code})`).join(" · ")}
          </p>
          <div className="mt-4 divide-y divide-[var(--c1-rule)] border-y border-[var(--c1-rule)]">
            {g.transfers.map((t) => (
              <div key={t.option} className="grid gap-1 py-4 sm:grid-cols-12 sm:items-baseline">
                <div className="c1-serif font-medium text-[var(--c1-ink)] sm:col-span-5">{t.option}</div>
                <div className="c1-ui text-xs text-[var(--c1-accent)] sm:col-span-3">
                  {t.minutes} min · {t.cost}
                </div>
                <div className="c1-serif text-sm text-[var(--c1-muted)] sm:col-span-4">{t.notes ?? "—"}</div>
              </div>
            ))}
          </div>
        </section>
      )}

      {d.gettingAround && (
        <section>
          <SectionRule num="02" title={`Getting around ${d.name}`} />
          <div className="grid gap-6 md:grid-cols-2">
            <div className="border-t border-[var(--c1-rule)] pt-4">
              <h3 className="c1-ui text-xs font-semibold uppercase tracking-[0.14em] text-[var(--c1-ink)]">
                On foot &amp; transit
              </h3>
              <p className="c1-serif mt-2 text-sm leading-relaxed text-[var(--c1-body)]">{d.gettingAround.summary}</p>
              {d.gettingAround.passes && (
                <p className="c1-serif mt-2 text-sm text-[var(--c1-muted)]">{d.gettingAround.passes}</p>
              )}
            </div>
            <div className="border-t border-[var(--c1-rule)] pt-4">
              <h3 className="c1-ui text-xs font-semibold uppercase tracking-[0.14em] text-[var(--c1-ink)]">
                Driving
              </h3>
              <p className="c1-serif mt-2 text-sm leading-relaxed text-[var(--c1-body)]">{d.gettingAround.car}</p>
            </div>
          </div>
        </section>
      )}
    </div>
  );
}

function C1Events({ d }: { d: Destination }) {
  const events = [...(d.events ?? [])].sort((a, b) => a.month - b.month);
  return (
    <section>
      <SectionRule num="01" title="Annual calendar" />
      <ol className="divide-y divide-[var(--c1-rule)] border-b border-[var(--c1-rule)]">
        {events.map((e) => (
          <li key={e.name} className="grid gap-2 py-5 sm:grid-cols-12 sm:items-baseline">
            <span className="c1-ui text-xs font-semibold uppercase tracking-[0.16em] text-[var(--c1-accent)] sm:col-span-2">
              {MONTH_NAMES[e.month - 1]}
            </span>
            <div className="sm:col-span-10">
              <h3 className="c1-display text-2xl font-semibold text-[var(--c1-ink)]">{e.name}</h3>
              <p className="c1-serif mt-1 text-sm leading-relaxed text-[var(--c1-muted)]">{e.description}</p>
            </div>
          </li>
        ))}
      </ol>
    </section>
  );
}

function C1Safety({ d }: { d: Destination }) {
  const p = d.practical;
  return (
    <div className="space-y-10">
      {d.advisory && (
        <div className="border-l-2 border-[var(--c1-accent)] bg-[var(--c1-surface)] p-5">
          <p className="c1-ui text-xs font-semibold uppercase tracking-[0.12em] text-[var(--c1-accent)]">
            US State Department Advisory · Level {d.advisory.level}
          </p>
          <p className="c1-serif mt-1.5 text-base text-[var(--c1-ink)]">{d.advisory.summary}</p>
          <p className="c1-ui mt-2 text-xs text-[var(--c1-muted)]">
            <a href={d.advisory.url} target="_blank" rel="noreferrer" className="text-[var(--c1-accent)] underline underline-offset-4">
              Official advisory page
            </a>{" "}
            · checked {d.advisory.asOf}
          </p>
        </div>
      )}
      {p && (
        <section>
          <SectionRule num="01" title="Practical details to know before landing" />
          <dl className="grid gap-x-8 gap-y-6 sm:grid-cols-2">
            {(
              [
                ["Staying safe", p.safetyNotes],
                ["Common scams", p.scams],
                ["Accessibility", p.accessibility],
                ["Emergency number", p.emergency],
                ["Language", p.languages],
                ["Tipping", p.tipping],
                ["Plugs & voltage", p.plugs],
                ["Tap water", p.tapWater],
              ] as const
            ).map(([label, val]) => (
              <div key={label} className="border-t border-[var(--c1-rule)] pt-3">
                <dt className="c1-ui text-xs font-semibold uppercase tracking-[0.12em] text-[var(--c1-ink)]">{label}</dt>
                <dd className="c1-serif mt-1.5 text-sm leading-relaxed text-[var(--c1-muted)]">{val}</dd>
              </div>
            ))}
          </dl>
        </section>
      )}
    </div>
  );
}

function C1Reviews({ d, ratings }: { d: Destination; ratings: RatingSummary }) {
  const cats = displayCategories(ratings);
  return (
    <div className="space-y-12">
      <section>
        <SectionRule num="01" title="Scorecard" />
        <div className="grid gap-8 md:grid-cols-12">
          <div className="border border-[var(--c1-rule)] bg-[var(--c1-surface)] p-6 md:col-span-4">
            <p className="c1-ui text-[11px] font-semibold uppercase tracking-[0.14em] text-[var(--c1-muted)]">
              Sample Overall
            </p>
            <p className="c1-display mt-1 text-5xl font-semibold text-[var(--c1-ink)]">
              {ratings.overall?.toFixed(1) ?? "—"}
              <span className="text-xl text-[var(--c1-muted)]"> / 5</span>
            </p>
            <p className="c1-ui mt-2 text-xs text-[var(--c1-muted)]">
              Experts {ratings.expertOverall?.toFixed(1) ?? "—"} · Travelers {ratings.travelerOverall?.toFixed(1) ?? "—"}
            </p>
          </div>
          <ul className="space-y-3 md:col-span-8">
            {cats.map((c) => (
              <li key={c.key} className="c1-ui flex items-center gap-4 text-xs">
                <span className="w-28 shrink-0 font-medium text-[var(--c1-ink)]">{RATING_LABELS[c.key]}</span>
                <span className="h-1.5 flex-1 bg-[var(--c1-rule)]">
                  <span className="block h-full bg-[var(--c1-accent)]" style={{ width: `${(c.value / 5) * 100}%` }} />
                </span>
                <span className="w-8 text-right font-semibold text-[var(--c1-ink)]">{c.value.toFixed(1)}</span>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section>
        <SectionRule num="02" title="Expert & advisor perspectives" />
        <p className="c1-ui mb-5 text-xs text-[var(--c1-muted)]">
          Scores labeled &ldquo;Estimated by Somewhere Easy&rdquo; reflect our reading of published reviews — never the
          expert&apos;s own rating.
        </p>
        <div className="grid gap-6 md:grid-cols-2">
          {d.expertReviews?.map((r) => (
            <article key={r.expert} className="border border-[var(--c1-rule)] p-5">
              <div className="flex items-baseline justify-between gap-3">
                <div>
                  <h3 className="c1-display text-2xl font-semibold text-[var(--c1-ink)]">{r.expert}</h3>
                  <p className="c1-ui text-xs text-[var(--c1-muted)]">{r.role}</p>
                </div>
                <span className="c1-display text-2xl font-semibold text-[var(--c1-accent)]">
                  {r.scores.overall.toFixed(1)}
                </span>
              </div>
              <p className="c1-ui mt-2 text-[10px] font-semibold uppercase tracking-[0.12em] text-[var(--c1-muted)]">
                {r.kind === "claimed" ? "Claimed advisor score" : "Estimated by Somewhere Easy"}
              </p>
              <p className="c1-serif mt-3 text-sm leading-relaxed text-[var(--c1-body)]">
                {editorialExpertSummary(r.summary)}
              </p>
              <p className="c1-ui mt-3 text-[11px] text-[var(--c1-muted)]">
                {displayReviewScoreEntries(r.scores)
                  .map(([k, v]) => `${RATING_LABELS[k]} ${v}`)
                  .join(" · ")}
              </p>
            </article>
          ))}
        </div>
      </section>

      <section>
        <SectionRule num="03" title="Traveler notes" />
        <div className="divide-y divide-[var(--c1-rule)] border-b border-[var(--c1-rule)]">
          {d.travelerReviews?.map((r, i) => (
            <blockquote key={i} className="py-5">
              <p className="c1-serif text-base leading-relaxed text-[var(--c1-ink)]">&ldquo;{r.text}&rdquo;</p>
              <footer className="c1-ui mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-[var(--c1-muted)]">
                <strong className="text-[var(--c1-ink)]">{r.scores.overall}/5</strong>
                <span>{TRAVELER_TYPE_LABELS[r.travelerType]}</span>
                <span>{r.tripDays} days · {MONTH_LONG[Number(r.month.slice(5)) - 1]} {r.month.slice(0, 4)}</span>
                {r.verified && <span className="text-[var(--c1-accent)]">Verified trip</span>}
              </footer>
            </blockquote>
          ))}
        </div>
      </section>
    </div>
  );
}

export function C1GuideTabBody({ tab, d, ratings }: { tab: TabKey; d: Destination; ratings: RatingSummary }) {
  switch (tab) {
    case "":
      return <C1Overview d={d} />;
    case "when-to-go":
      return <C1WhenToGo d={d} />;
    case "where-to-stay":
      return <C1Stay d={d} />;
    case "things-to-do":
      return <C1ThingsToDo d={d} />;
    case "food":
      return <C1Food d={d} />;
    case "costs":
      return <C1Costs d={d} />;
    case "getting-around":
      return <C1GettingAround d={d} />;
    case "events":
      return <C1Events d={d} />;
    case "safety":
      return <C1Safety d={d} />;
    case "reviews":
      return <C1Reviews d={d} ratings={ratings} />;
  }
}

export function C1BookAheadSidebarList({ d }: { d: Destination }) {
  const list = bookAheadPlaces(d);
  if (!list.length) return null;
  return (
    <div className="border-t border-[var(--c1-rule)] pt-5">
      <p className="c1-ui text-[10px] font-semibold uppercase tracking-[0.16em] text-[var(--c1-muted)]">
        Book ahead first
      </p>
      <ul className="mt-3 space-y-2.5">
        {list.map((p) => (
          <li key={p.id} className="c1-ui text-xs">
            <span className="font-medium text-[var(--c1-ink)]">{p.name}</span>
            <span className="block text-[11px] text-[var(--c1-muted)]">{p.bookAhead}</span>
          </li>
        ))}
      </ul>
      <div className="mt-4 pt-3 border-t border-[var(--c1-rule)]">
        <Link
          href={conceptComparePath(1, d.slug, d.slug === "rome" ? "london" : "rome")}
          className="c1-ui text-xs font-medium text-[var(--c1-accent)] hover:underline underline-offset-4"
        >
          Compare {d.name} vs. {d.slug === "rome" ? "London" : "Rome"} →
        </Link>
      </div>
    </div>
  );
}
