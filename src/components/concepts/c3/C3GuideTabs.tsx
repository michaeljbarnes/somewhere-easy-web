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
} from "@/components/concepts/guideHelpers";
import {
  destinationPhotoKey,
  neighborhoodPhotoKey,
  PHOTOS,
  photoSrc,
  placePhotoKey,
} from "@/components/concepts/photos";

function SectionTitle({ num, kicker, title }: { num: string; kicker: string; title: string }) {
  return (
    <div className="mb-6 flex flex-wrap items-baseline justify-between gap-2 border-b border-[var(--c3-border)] pb-3">
      <div>
        <span className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[var(--c3-accent)]">
          {num} · {kicker}
        </span>
        <h2 className="mt-1 text-2xl font-bold tracking-tight text-[var(--c3-ink)] sm:text-3xl">{title}</h2>
      </div>
    </div>
  );
}

function OurTake({ label = "Our take", text }: { label?: string; text: string }) {
  return (
    <aside className="border-l-2 border-[var(--c3-accent)] bg-[var(--c3-tint)] px-5 py-4 sm:px-6">
      <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[var(--c3-accent)]">{label}</p>
      <p className="c3-quote mt-1.5 text-base leading-relaxed text-[var(--c3-ink)] sm:text-lg">{text}</p>
    </aside>
  );
}

function priceBadge(level: Place["priceLevel"], sym: string) {
  return level === 0 ? "Free" : sym.repeat(level);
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
      <div className="space-y-14">
        {/* Fora-style Curator's Note + Reserve First */}
        <section className="grid gap-8 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <SectionTitle num="01" kicker="Curator's Note" title={`Why ${d.name} still steals the show`} />
            <p className="c3-quote text-xl leading-relaxed text-[var(--c3-ink)] sm:text-2xl">
              “{editorialWhyGo(d)[0]}”
            </p>
            <ul className="mt-5 space-y-3 border-t border-[var(--c3-border)] pt-5">
              {editorialWhyGo(d).slice(1).map((line, i) => (
                <li key={line} className="flex items-baseline gap-3 text-sm leading-relaxed text-[var(--c3-ink)] sm:text-base">
                  <span className="text-xs font-semibold text-[var(--c3-accent)]">0{i + 2}</span>
                  <span>{line}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="lg:col-span-5">
            <div className="bg-[var(--c3-dark)] p-6 text-[var(--c3-dark-ink)]">
              <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-white/60">
                Before you fly
              </p>
              <h3 className="mt-2 text-lg font-bold text-white">Reserve these first</h3>
              <p className="mt-2 text-xs leading-relaxed text-white/75">
                Timed entry fills weeks ahead. As your travel partner, we can lock these in alongside your hotel so
                you spend mornings exploring instead of queueing.
              </p>
              <ul className="mt-4 divide-y divide-white/10 text-sm">
                {bookAhead.map((p) => (
                  <li key={p.id} className="flex items-baseline justify-between gap-2 py-2.5">
                    <span className="font-medium text-white">{p.name}</span>
                    <span className="text-xs text-white/65">{p.bookAhead ?? "Book early"}</span>
                  </li>
                ))}
              </ul>
              <Link
                href={conceptGuidePath(3, d, "things-to-do")}
                className="mt-4 inline-block text-xs font-semibold uppercase tracking-[0.16em] text-white underline underline-offset-4 hover:text-white/80"
              >
                See all {sights.length} picks →
              </Link>
            </div>
          </div>
        </section>

        {/* Full-bleed dark cinematic Mr & Mrs Smith photo showcase */}
        {sights.length > 0 && (
          <section className="-mx-4 bg-[var(--c3-dark)] px-4 py-12 text-white sm:-mx-6 sm:px-6 lg:mx-0 lg:px-8">
            <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
              <div>
                <span className="text-[11px] font-semibold uppercase tracking-[0.2em] text-white/55">
                  02 · The Shortlist
                </span>
                <h2 className="mt-1 text-2xl font-bold tracking-tight text-white sm:text-3xl">
                  The places worth building days around
                </h2>
              </div>
              <Link
                href={conceptGuidePath(3, d, "things-to-do")}
                className="text-xs font-semibold uppercase tracking-[0.16em] text-white/80 underline underline-offset-4 hover:text-white"
              >
                Full list →
              </Link>
            </div>

            <div className="grid gap-6 md:grid-cols-3">
              {sights.slice(0, 3).map((p, idx) => {
                const pKey = placePhotoKey(p.id) ?? fallbackPhoto;
                return (
                  <article key={p.id} className="flex flex-col">
                    <div className="relative aspect-[4/3] w-full overflow-hidden">
                      <img
                        src={photoSrc(pKey, 760)}
                        alt={PHOTOS[pKey].alt}
                        loading="lazy"
                        className="h-full w-full object-cover"
                      />
                      <span className="absolute top-3 left-3 bg-[var(--c3-dark)]/85 px-2 py-0.5 text-[11px] font-semibold tracking-wider text-white">
                        0{idx + 1}
                      </span>
                    </div>
                    <p className="mt-3 text-[11px] uppercase tracking-[0.16em] text-white/55">
                      {p.neighborhood} · {p.timeNeeded} · {priceBadge(p.priceLevel, sym)}
                    </p>
                    <h3 className="mt-1 text-lg font-bold text-white">{p.name}</h3>
                    <p className="mt-1.5 text-sm leading-relaxed text-white/75">{editorialPlaceWhy(p.why)}</p>
                  </article>
                );
              })}
            </div>
          </section>
        )}

        {/* Neighborhood snapshot (Infatuation / Fora candid tone) */}
        {d.neighborhoods && d.neighborhoods.length > 0 && (
          <section>
            <div className="mb-6 flex flex-wrap items-end justify-between gap-3 border-b border-[var(--c3-border)] pb-3">
              <div>
                <span className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[var(--c3-accent)]">
                  03 · Base Yourself Well
                </span>
                <h2 className="mt-1 text-2xl font-bold tracking-tight text-[var(--c3-ink)] sm:text-3xl">
                  Four neighborhoods, four different trips
                </h2>
              </div>
              <Link
                href={conceptGuidePath(3, d, "where-to-stay")}
                className="text-xs font-semibold uppercase tracking-[0.16em] text-[var(--c3-accent)] hover:underline underline-offset-4"
              >
                Full stay guide →
              </Link>
            </div>
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {d.neighborhoods.map((n) => {
                const pKey = neighborhoodPhotoKey(d.slug, n.name);
                return (
                  <article key={n.name} className="group flex flex-col">
                    <div className="aspect-[3/4] w-full overflow-hidden bg-[var(--c3-tint)]">
                      <img
                        src={photoSrc(pKey, 640)}
                        alt={`${n.name} in ${d.name} — ${PHOTOS[pKey].alt}`}
                        loading="lazy"
                        className="h-full w-full object-cover transition duration-500 group-hover:scale-[1.03]"
                      />
                    </div>
                    <p className="mt-3 text-[11px] font-semibold uppercase tracking-[0.16em] text-[var(--c3-accent)]">
                      {n.bestFor.slice(0, 2).map((t) => TRAVELER_TYPE_LABELS[t]).join(" · ")}
                    </p>
                    <h3 className="mt-0.5 text-lg font-bold text-[var(--c3-ink)]">{n.name}</h3>
                    <p className="mt-1 text-xs leading-relaxed text-[var(--c3-muted)]">{n.vibe}</p>
                    <p className="mt-2 text-xs text-[var(--c3-ink)]">
                      <strong>Watch out:</strong> {n.cons}
                    </p>
                  </article>
                );
              })}
            </div>
          </section>
        )}

        {/* Food & Drinks snapshot (The Infatuation candid list) */}
        {(foods.length > 0 || d.food) && (
          <section className="grid gap-8 border-t border-[var(--c3-border)] pt-10 lg:grid-cols-12 lg:items-center">
            <div className="lg:col-span-5">
              <div className="aspect-[4/3] w-full overflow-hidden">
                <img
                  src={photoSrc(d.slug === "rome" ? "rome-pasta" : "london-street", 860)}
                  alt={PHOTOS[d.slug === "rome" ? "rome-pasta" : "london-street"].alt}
                  loading="lazy"
                  className="h-full w-full object-cover"
                />
              </div>
              <p className="mt-2 text-[11px] text-[var(--c3-muted)]">
                Photo by {PHOTOS[d.slug === "rome" ? "rome-pasta" : "london-street"].author} on Unsplash
              </p>
            </div>
            <div className="lg:col-span-7">
              <span className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[var(--c3-accent)]">
                04 · Where to Eat
              </span>
              <h2 className="mt-1 text-2xl font-bold tracking-tight text-[var(--c3-ink)] sm:text-3xl">
                Skip the laminated menus
              </h2>
              {d.food?.tips && (
                <p className="mt-2 text-sm leading-relaxed text-[var(--c3-muted)]">{d.food.tips}</p>
              )}
              <div className="mt-5 divide-y divide-[var(--c3-border)]">
                {foods.map((p, idx) => (
                  <div key={p.id} className="py-3.5">
                    <div className="flex flex-wrap items-baseline justify-between gap-2">
                      <h3 className="text-base font-bold text-[var(--c3-ink)]">
                        <span className="mr-2 text-xs text-[var(--c3-accent)]">0{idx + 1}</span>
                        {p.name}
                      </h3>
                      <span className="text-xs text-[var(--c3-muted)]">
                        {p.neighborhood} · {priceBadge(p.priceLevel, sym)}
                      </span>
                    </div>
                    <p className="mt-1 text-sm text-[var(--c3-muted)]">{editorialPlaceWhy(p.why)}</p>
                  </div>
                ))}
              </div>
              <Link
                href={conceptGuidePath(3, d, "food")}
                className="mt-4 inline-block text-xs font-semibold uppercase tracking-[0.16em] text-[var(--c3-accent)] hover:underline underline-offset-4"
              >
                Open the food &amp; drink guide →
              </Link>
            </div>
          </section>
        )}

        {/* Practical facts + reader/expert pulse (non-ease categories only) */}
        <section className="grid gap-8 border-t border-[var(--c3-border)] pt-10 md:grid-cols-2">
          <div>
            <SectionTitle num="05" kicker="Good to Know" title="Practical details" />
            <dl className="divide-y divide-[var(--c3-border)] text-sm">
              {factualPracticals(d).map((row) => (
                <div key={row.key} className="grid grid-cols-1 gap-1 py-2.5 sm:grid-cols-3">
                  <dt className="text-xs font-semibold uppercase tracking-[0.12em] text-[var(--c3-muted)]">
                    {row.label}
                  </dt>
                  <dd className="text-[var(--c3-ink)] sm:col-span-2">{row.note}</dd>
                </div>
              ))}
            </dl>
          </div>

          <div>
            <SectionTitle num="06" kicker="Sample Impressions" title="How travelers rate it" />
            <p className="text-xs text-[var(--c3-muted)]">
              Combined sample score:{" "}
              <strong className="text-sm text-[var(--c3-ink)]">{ratings.overall?.toFixed(1) ?? "—"}/5</strong>{" "}
              across reader &amp; editorial notes.
            </p>
            <div className="mt-4 space-y-3">
              {displayCategories(ratings).map((cat) => (
                <div key={cat.key}>
                  <div className="flex justify-between text-xs">
                    <span className="text-[var(--c3-ink)]">{RATING_LABELS[cat.key]}</span>
                    <span className="font-semibold text-[var(--c3-ink)]">{cat.value.toFixed(1)}</span>
                  </div>
                  <div className="mt-1.5 h-1.5 w-full bg-[var(--c3-tint)]">
                    <div className="h-full bg-[var(--c3-ink)]" style={{ width: `${(cat.value / 5) * 100}%` }} />
                  </div>
                </div>
              ))}
            </div>
            <Link
              href={conceptGuidePath(3, d, "reviews")}
              className="mt-5 inline-block text-xs font-semibold uppercase tracking-[0.16em] text-[var(--c3-accent)] hover:underline underline-offset-4"
            >
              Read sample reviews &amp; critic views →
            </Link>
          </div>
        </section>
      </div>
    );
  }

  if (tab === "when-to-go") {
    const months = (d.months ?? []).map((m, idx) => ({ ...m, name: MONTH_LONG[idx] }));
    const groups = [
      { id: "sweet", label: "Sweet Spot", note: "Warm days, golden evenings, lively but breathable streets.", filter: (r: number) => r >= 4 },
      { id: "shoulder", label: "Quieter Months", note: "Lower hotel rates, crisp air, pack a light layer.", filter: (r: number) => r === 3 },
      { id: "busy", label: "Peak Heat or Chilly", note: "Book museums well ahead or dress for shorter days.", filter: (r: number) => r <= 2 },
    ] as const;

    return (
      <div className="space-y-12">
        <OurTake
          label={`Our take on timing ${d.name}`}
          text={`Aim for spring or early autumn if your calendar allows. You'll get comfortable walking weather, open terraces, and far shorter waits than midsummer.`}
        />

        {groups.map((g, gi) => {
          const items = months.filter((m) => g.filter(m.rating));
          if (!items.length) return null;
          return (
            <section key={g.id}>
              <SectionTitle num={`0${gi + 1}`} kicker={g.label} title={g.note} />
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {items.map((m) => (
                  <article key={m.name} className="border border-[var(--c3-border)] bg-[var(--c3-surface)] p-5">
                    <div className="flex items-baseline justify-between">
                      <h3 className="text-xl font-bold text-[var(--c3-ink)]">{m.name}</h3>
                      <span className="text-xs font-semibold text-[var(--c3-accent)]">
                        {cToF(m.highC)}°F / {cToF(m.lowC)}°F
                      </span>
                    </div>
                    <p className="mt-1 text-[11px] uppercase tracking-[0.14em] text-[var(--c3-muted)]">
                      {m.rainDays} rain days · Crowds {m.crowds}/5
                    </p>
                    {m.note && <p className="mt-3 text-sm leading-relaxed text-[var(--c3-ink)]">{m.note}</p>}
                  </article>
                ))}
              </div>
            </section>
          );
        })}
      </div>
    );
  }

  if (tab === "where-to-stay") {
    return (
      <div className="space-y-12">
        <OurTake
          label="Our take on neighborhoods"
          text={`Where you sleep changes ${d.name} completely. Pick one neighborhood whose evening energy matches yours — you'll spend half the trip walking home through it.`}
        />

        {d.neighborhoods && (
          <section className="space-y-8">
            <SectionTitle num="01" kicker="Neighborhoods" title={`Four ways to experience ${d.name}`} />
            <div className="grid gap-8 md:grid-cols-2">
              {d.neighborhoods.map((n, idx) => {
                const pKey = neighborhoodPhotoKey(d.slug, n.name);
                return (
                  <article key={n.name} className="flex flex-col border-b border-[var(--c3-border)] pb-6">
                    <div className="relative aspect-[16/10] w-full overflow-hidden">
                      <img
                        src={photoSrc(pKey, 840)}
                        alt={`${n.name} — ${PHOTOS[pKey].alt}`}
                        loading="lazy"
                        className="h-full w-full object-cover"
                      />
                      <span className="absolute top-3 left-3 bg-[var(--c3-dark)]/85 px-2.5 py-1 text-[11px] font-semibold text-white">
                        0{idx + 1} · {sym.repeat(n.priceLevel)}
                      </span>
                    </div>
                    <p className="mt-3 text-[11px] font-semibold uppercase tracking-[0.16em] text-[var(--c3-accent)]">
                      Best for {n.bestFor.map((t) => TRAVELER_TYPE_LABELS[t]).join(" · ")}
                    </p>
                    <h3 className="mt-0.5 text-2xl font-bold text-[var(--c3-ink)]">{n.name}</h3>
                    <p className="mt-2 text-sm leading-relaxed text-[var(--c3-ink)]">{n.vibe}</p>
                    <p className="mt-2 text-xs text-[var(--c3-ink)]">
                      <strong>Why stay here:</strong> {n.pros}
                    </p>
                    <p className="mt-1 text-xs text-[var(--c3-muted)]">
                      <strong className="text-[var(--c3-ink)]">Watch out:</strong> {n.cons}
                    </p>
                  </article>
                );
              })}
            </div>
          </section>
        )}

        {stays.length > 0 && (
          <section className="-mx-4 bg-[var(--c3-dark)] px-4 py-10 text-white sm:-mx-6 sm:px-6 lg:mx-0 lg:px-8">
            <span className="text-[11px] font-semibold uppercase tracking-[0.2em] text-white/55">
              02 · Sample Stays (Illustrative)
            </span>
            <h2 className="mt-1 text-2xl font-bold text-white">Where we&apos;d book a friend</h2>
            <div className="mt-6 grid gap-5 sm:grid-cols-2">
              {stays.map((s) => (
                <div key={s.id} className="border border-white/15 bg-white/5 p-5">
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <h3 className="text-lg font-bold text-white">{s.name}</h3>
                    <span className="text-xs font-semibold text-white/75">{priceBadge(s.priceLevel, sym)}</span>
                  </div>
                  <p className="mt-0.5 text-[11px] uppercase tracking-[0.14em] text-white/55">{s.neighborhood}</p>
                  <p className="mt-3 text-sm leading-relaxed text-white/80">{editorialPlaceWhy(s.why)}</p>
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
      <div className="space-y-10">
        <OurTake
          label="How to pace it"
          text={`Book two anchor sights per day — one in the morning, one late afternoon — and leave the stretch in between open for wandering, espresso, and detours.`}
        />
        <SectionTitle num="01" kicker="The Curated List" title={`What's genuinely worth your time in ${d.name}`} />
        <div className="space-y-8">
          {sights.map((p, idx) => {
            const pKey = placePhotoKey(p.id) ?? fallbackPhoto;
            return (
              <article
                key={p.id}
                className="grid gap-6 border-b border-[var(--c3-border)] pb-8 md:grid-cols-12 md:items-center"
              >
                <div className="relative aspect-[16/10] w-full overflow-hidden md:col-span-5">
                  <img
                    src={photoSrc(pKey, 820)}
                    alt={PHOTOS[pKey].alt}
                    loading="lazy"
                    className="h-full w-full object-cover"
                  />
                  <span className="absolute top-3 left-3 bg-[var(--c3-dark)]/85 px-2.5 py-0.5 text-xs font-semibold text-white">
                    0{idx + 1}
                  </span>
                </div>
                <div className="md:col-span-7">
                  <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[var(--c3-accent)]">
                    {p.neighborhood} · {p.timeNeeded} · {priceBadge(p.priceLevel, sym)}
                  </p>
                  <h3 className="mt-1 text-2xl font-bold text-[var(--c3-ink)]">{p.name}</h3>
                  <p className="mt-2.5 text-sm leading-relaxed text-[var(--c3-ink)] sm:text-base">
                    {editorialPlaceWhy(p.why)}
                  </p>
                  <div className="mt-3 flex flex-wrap gap-2 text-xs">
                    {p.bookAhead && (
                      <span className="bg-[var(--c3-accent-soft)] px-2.5 py-1 font-semibold text-[var(--c3-accent)]">
                        Reserve: {p.bookAhead}
                      </span>
                    )}
                    {p.kidFriendly && (
                      <span className="bg-[var(--c3-tint)] px-2.5 py-1 text-[var(--c3-muted)]">Great with kids</span>
                    )}
                    {p.rainyDay && (
                      <span className="bg-[var(--c3-tint)] px-2.5 py-1 text-[var(--c3-muted)]">Rainy-day pick</span>
                    )}
                  </div>
                </div>
              </article>
            );
          })}
        </div>

        {d.itineraries && d.itineraries.length > 0 && (
          <section className="space-y-4">
            <SectionTitle num="02" kicker="Sample Pacing" title={`How ${d.itineraries[0].days} days flow well`} />
            <div className="grid gap-4 md:grid-cols-3">
              {d.itineraries[0].plan.map((day, idx) => (
                <div key={day.title} className="border border-[var(--c3-border)] bg-[var(--c3-surface)] p-5">
                  <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[var(--c3-accent)]">
                    Day 0{idx + 1}
                  </p>
                  <h3 className="mt-1 text-lg font-bold text-[var(--c3-ink)]">{day.title}</h3>
                  {day.notes && <p className="mt-2 text-sm text-[var(--c3-muted)]">{day.notes}</p>}
                </div>
              ))}
            </div>
          </section>
        )}
      </div>
    );
  }

  if (tab === "events") {
    return (
      <div className="space-y-10">
        <SectionTitle num="01" kicker="Calendar" title={`Annual festivals & seasons in ${d.name}`} />
        <div className="divide-y divide-[var(--c3-border)] border-y border-[var(--c3-border)]">
          {(d.events ?? []).map((ev) => (
            <article key={ev.name} className="grid gap-2 py-5 sm:grid-cols-4">
              <div className="text-xs font-semibold uppercase tracking-[0.16em] text-[var(--c3-accent)]">
                {MONTH_LONG[ev.month - 1]}
              </div>
              <div className="sm:col-span-3">
                <h3 className="text-lg font-bold text-[var(--c3-ink)]">{ev.name}</h3>
                <p className="mt-1 text-sm leading-relaxed text-[var(--c3-muted)]">{ev.description}</p>
              </div>
            </article>
          ))}
        </div>
      </div>
    );
  }

  if (tab === "food") {
    return (
      <div className="space-y-12">
        {d.food?.tips && <OurTake label="Eating like a local" text={d.food.tips} />}

        {d.food?.dishes && d.food.dishes.length > 0 && (
          <section>
            <SectionTitle num="01" kicker="What to Order" title={`Dishes worth seeking out in ${d.name}`} />
            <div className="grid gap-5 sm:grid-cols-2">
              {d.food.dishes.map((dish, idx) => (
                <div key={dish.name} className="border border-[var(--c3-border)] bg-[var(--c3-surface)] p-5">
                  <span className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[var(--c3-accent)]">
                    0{idx + 1}
                  </span>
                  <h3 className="mt-1 text-xl font-bold text-[var(--c3-ink)]">{dish.name}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-[var(--c3-muted)]">{dish.note}</p>
                </div>
              ))}
            </div>
          </section>
        )}

        {foods.length > 0 && (
          <section>
            <SectionTitle num="02" kicker="Sample Tables & Bars" title={`Where we'd eat in ${d.name}`} />
            <div className="grid gap-6 md:grid-cols-2">
              {foods.map((p, idx) => (
                <article key={p.id} className="border border-[var(--c3-border)] bg-[var(--c3-surface)] p-6">
                  <div className="flex items-baseline justify-between gap-2">
                    <span className="text-xs font-semibold uppercase tracking-[0.18em] text-[var(--c3-accent)]">
                      0{idx + 1} · {p.neighborhood}
                    </span>
                    <span className="text-xs text-[var(--c3-muted)]">{priceBadge(p.priceLevel, sym)}</span>
                  </div>
                  <h3 className="mt-2 text-2xl font-bold text-[var(--c3-ink)]">{p.name}</h3>
                  <p className="mt-2.5 text-sm leading-relaxed text-[var(--c3-ink)]">{editorialPlaceWhy(p.why)}</p>
                  {p.bookAhead && (
                    <p className="mt-3 text-xs font-semibold text-[var(--c3-accent)]">Reserve: {p.bookAhead}</p>
                  )}
                </article>
              ))}
            </div>
          </section>
        )}
      </div>
    );
  }

  if (tab === "getting-around") {
    return (
      <div className="space-y-12">
        {d.gettingThere && (
          <section className="space-y-6">
            <SectionTitle num="01" kicker="Arriving from the US" title={`Flights & airport transfers into ${d.name}`} />
            <div className="grid gap-4 sm:grid-cols-3">
              {Object.entries(d.gettingThere.directFrom).map(([hub, hrs]) => (
                <div key={hub} className="border border-[var(--c3-border)] bg-[var(--c3-surface)] p-5">
                  <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[var(--c3-accent)]">
                    Direct from {hub}
                  </p>
                  <p className="mt-2 text-2xl font-bold text-[var(--c3-ink)]">~{hrs}h nonstop</p>
                </div>
              ))}
            </div>
            <div className="divide-y divide-[var(--c3-border)] border-y border-[var(--c3-border)]">
              {d.gettingThere.transfers.map((tr) => (
                <div key={tr.option} className="flex flex-wrap items-baseline justify-between gap-2 py-3.5 text-sm">
                  <div>
                    <p className="font-bold text-[var(--c3-ink)]">{tr.option}</p>
                    {tr.notes && <p className="text-xs text-[var(--c3-muted)]">{tr.notes}</p>}
                  </div>
                  <span className="text-xs font-semibold text-[var(--c3-accent)]">
                    {tr.minutes} min · {tr.cost}
                  </span>
                </div>
              ))}
            </div>
          </section>
        )}

        {d.gettingAround && (
          <section className="space-y-4">
            <SectionTitle num="02" kicker="In Town" title={`Moving around ${d.name}`} />
            <OurTake label="Our take" text={d.gettingAround.summary} />
            <div className="grid gap-4 sm:grid-cols-2 text-sm">
              <div className="border border-[var(--c3-border)] bg-[var(--c3-surface)] p-5">
                <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[var(--c3-muted)]">Driving</p>
                <p className="mt-2 text-[var(--c3-ink)]">{d.gettingAround.car}</p>
              </div>
              {d.gettingAround.passes && (
                <div className="border border-[var(--c3-border)] bg-[var(--c3-surface)] p-5">
                  <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[var(--c3-muted)]">Transit passes</p>
                  <p className="mt-2 text-[var(--c3-ink)]">{d.gettingAround.passes}</p>
                </div>
              )}
            </div>
          </section>
        )}

        {d.dayTrips && d.dayTrips.length > 0 && (
          <section>
            <SectionTitle num="03" kicker="Day Trips" title={`Worth a train ride out of ${d.name}`} />
            <div className="grid gap-4 sm:grid-cols-2">
              {d.dayTrips.map((t) => (
                <div key={t.destination} className="border border-[var(--c3-border)] bg-[var(--c3-surface)] p-5">
                  <div className="flex items-baseline justify-between gap-2">
                    <h3 className="text-lg font-bold text-[var(--c3-ink)]">{t.destination}</h3>
                    <span className="text-xs font-semibold text-[var(--c3-accent)]">{t.travelTime}</span>
                  </div>
                  <p className="mt-2 text-sm text-[var(--c3-muted)]">{t.how}</p>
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
      <div className="space-y-10">
        <SectionTitle num="01" kicker="Sample Daily Budgets" title={`What ${d.name} costs per person, per day`} />
        <p className="text-sm text-[var(--c3-muted)]">
          Illustrative sample budgets in {d.currency ?? "local currency"}, excluding international flights.
        </p>
        {d.budget && (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {d.budget.map((c) => {
              const total = c.stay + c.food + c.transport + c.activities;
              const isMid = c.tier === "Mid";
              return (
                <article
                  key={c.tier}
                  className={
                    isMid
                      ? "bg-[var(--c3-dark)] p-6 text-white"
                      : "border border-[var(--c3-border)] bg-[var(--c3-surface)] p-6"
                  }
                >
                  <p className={`text-[11px] font-semibold uppercase tracking-[0.2em] ${isMid ? "text-white/60" : "text-[var(--c3-accent)]"}`}>
                    {c.tier}
                  </p>
                  <p className="mt-2 text-3xl font-bold">
                    {sym}{total}
                    <span className={`text-xs font-normal ${isMid ? "text-white/65" : "text-[var(--c3-muted)]"}`}>/day</span>
                  </p>
                  <dl className={`mt-5 space-y-2 border-t pt-4 text-xs ${isMid ? "border-white/15" : "border-[var(--c3-border)]"}`}>
                    <div className="flex justify-between"><span>Stay</span><span>{sym}{c.stay}</span></div>
                    <div className="flex justify-between"><span>Food</span><span>{sym}{c.food}</span></div>
                    <div className="flex justify-between"><span>Transit</span><span>{sym}{c.transport}</span></div>
                    <div className="flex justify-between"><span>Sights</span><span>{sym}{c.activities}</span></div>
                  </dl>
                </article>
              );
            })}
          </div>
        )}
        {d.everydayPrices && d.everydayPrices.length > 0 && (
          <section>
            <SectionTitle num="02" kicker="Street Prices (Sample)" title="Everyday check-in" />
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {d.everydayPrices.map((e) => (
                <div key={e.item} className="flex items-baseline justify-between border-b border-[var(--c3-border)] py-2.5 text-sm">
                  <span className="text-[var(--c3-muted)]">{e.item}</span>
                  <span className="font-bold text-[var(--c3-ink)]">{sym}{e.price}</span>
                </div>
              ))}
            </div>
          </section>
        )}
      </div>
    );
  }

  if (tab === "safety") {
    return (
      <div className="space-y-10">
        <SectionTitle num="01" kicker="Safety & Practicalities" title={`Staying street-smart in ${d.name}`} />
        {d.advisory && (
          <OurTake
            label={`US Travel Advisory · Level ${d.advisory.level}`}
            text={`${d.advisory.summary} (Checked ${d.advisory.asOf})`}
          />
        )}
        {d.practical && (
          <dl className="divide-y divide-[var(--c3-border)] border-y border-[var(--c3-border)] text-sm">
            {[
              ["Safety notes", d.practical.safetyNotes],
              ["Common scams", d.practical.scams],
              ["Emergency number", d.practical.emergency],
              ["Tap water", d.practical.tapWater],
              ["Languages", d.practical.languages],
              ["Tipping", d.practical.tipping],
              ["Power & plugs", d.practical.plugs],
              ["Step-free access", d.practical.accessibility],
            ].map(([label, val]) => (
              <div key={label} className="grid gap-1 py-3.5 sm:grid-cols-3">
                <dt className="text-xs font-semibold uppercase tracking-[0.14em] text-[var(--c3-muted)]">{label}</dt>
                <dd className="text-[var(--c3-ink)] sm:col-span-2">{val}</dd>
              </div>
            ))}
          </dl>
        )}
      </div>
    );
  }

  return (
    <div className="space-y-10">
      <SectionTitle num="01" kicker="Sample Impressions" title={`What travelers & critics say about ${d.name}`} />
      <p className="text-xs text-[var(--c3-muted)]">
        Sample editorial &amp; reader notes — critic scores marked &ldquo;Estimated&rdquo; are our own read of each
        publication&apos;s published review with a link to their guide, never the publication&apos;s own rating.
      </p>

      {d.expertReviews && d.expertReviews.length > 0 && (
        <div className="grid gap-5 md:grid-cols-2">
          {d.expertReviews.map((ev) => (
            <article key={ev.expert} className="border border-[var(--c3-border)] bg-[var(--c3-surface)] p-5">
              <div className="flex items-baseline justify-between gap-2">
                <div>
                  <h3 className="text-base font-bold text-[var(--c3-ink)]">
                    {ev.sourceUrl ? (
                      <a href={ev.sourceUrl} target="_blank" rel="noreferrer" className="text-[var(--c3-accent)] underline underline-offset-4">
                        {ev.expert} ↗
                      </a>
                    ) : (
                      ev.expert
                    )}
                  </h3>
                  <p className="text-xs text-[var(--c3-muted)]">{ev.role}</p>
                </div>
                <span className="text-sm font-bold text-[var(--c3-ink)]">{ev.scores.overall.toFixed(1)}/5</span>
              </div>
              <p className="mt-2 text-[11px] uppercase tracking-[0.14em] text-[var(--c3-muted)]">
                {ev.kind === "claimed" ? "Claimed score" : "Estimated by Somewhere Easy"} · {ev.date}
              </p>
              <p className="mt-2.5 text-sm leading-relaxed text-[var(--c3-ink)]">{editorialExpertSummary(ev.summary)}</p>
              <p className="mt-3 text-[11px] text-[var(--c3-muted)]">
                {displayReviewScoreEntries(ev.scores)
                  .map(([k, v]) => `${RATING_LABELS[k]} ${v}`)
                  .join(" · ")}
              </p>
            </article>
          ))}
        </div>
      )}

      {d.travelerReviews && d.travelerReviews.length > 0 && (
        <div className="space-y-4">
          <SectionTitle num="02" kicker="Reader Notes" title="Recent trips (sample)" />
          {d.travelerReviews.map((rev, i) => (
            <blockquote key={i} className="border-b border-[var(--c3-border)] pb-5">
              <p className="c3-quote text-base leading-relaxed text-[var(--c3-ink)] sm:text-lg">&ldquo;{rev.text}&rdquo;</p>
              <footer className="mt-2.5 flex flex-wrap items-center gap-3 text-xs text-[var(--c3-muted)]">
                <strong className="text-[var(--c3-ink)]">{rev.scores.overall}/5</strong>
                <span>{rev.author}</span>
                <span>{TRAVELER_TYPE_LABELS[rev.travelerType]}</span>
                <span>{rev.tripDays} days · {MONTH_LONG[Number(rev.month.slice(5)) - 1]} {rev.month.slice(0, 4)}</span>
              </footer>
            </blockquote>
          ))}
        </div>
      )}
    </div>
  );
}
