import type { Metadata } from "next";
import Link from "next/link";
import { bestMonths, destinations, getDestination, isFullGuide } from "@/lib/content";
import { summarize } from "@/lib/ratings";
import { C1Layout } from "@/components/concepts/c1/C1Layout";
import { C1Photo } from "@/components/concepts/c1/C1Photo";
import { GuideChatInvite } from "@/components/concepts/GuideChatModal";
import {
  bookAheadPlaces,
  conceptComparePath,
  conceptGuidePath,
  currencySym,
  editorialSummary,
  jfkFlightLabel,
  midDailyTotal,
} from "@/components/concepts/guideHelpers";
import { destinationPhotoKey, PHOTOS, photoSrc } from "@/components/concepts/photos";

export const metadata: Metadata = {
  title: "The Sunday Supplement (Concept 1) — Somewhere Easy",
  description: "Editorial print-magazine destination guides with crisp typography, wide photography, and plain-language answers.",
};

export default function Concept1Home() {
  const rome = getDestination("rome")!;
  const london = getDestination("london")!;
  const italy = getDestination("italy")!;
  const countries = destinations.filter((d) => d.level === "country");
  const fullCities = destinations.filter((d) => isFullGuide(d));

  return (
    <C1Layout activeNav="home">
      {/* Editorial Image Hero (21st.dev hero-07 + CN Traveler: full-width landscape photo, serif headline BELOW) */}
      <section className="mx-auto max-w-6xl px-4 pt-8 pb-12 sm:px-6 sm:pt-10 sm:pb-16">
        <C1Photo
          photoKey="rome-hero"
          aspect="aspect-[16/9] sm:aspect-[21/9]"
          width={1600}
          loadingMode="eager"
          caption="Golden hour over Rome's historic rooftops — our flagship city guide."
        />

        <div className="mt-8 grid gap-6 border-t border-[var(--c1-rule-strong)] pt-6 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-8">
            <p className="c1-ui text-[11px] font-semibold uppercase tracking-[0.18em] text-[var(--c1-accent)]">
              Cover Feature · Destination Guides
            </p>
            <h1 className="c1-display mt-2 text-4xl font-semibold leading-[1.04] text-[var(--c1-ink)] sm:text-6xl">
              Honest city guides for getting somewhere, easily.
            </h1>
          </div>
          <div className="lg:col-span-4">
            <p className="c1-serif text-base leading-relaxed text-[var(--c1-muted)]">
              Clear answers from friends who&apos;ve been — when to go, where to stay, what to book early, and how much
              it actually costs. When you&apos;re ready, we&apos;ll handle the bookings.
            </p>
            <div className="c1-ui mt-5 flex flex-wrap gap-3 text-xs font-medium">
              <Link
                href={conceptGuidePath(1, rome)}
                className="bg-[var(--c1-ink)] px-5 py-2.5 text-white transition hover:bg-[var(--c1-accent)]"
              >
                Read the Rome guide →
              </Link>
              <Link
                href={conceptGuidePath(1, italy)}
                className="border border-[var(--c1-rule-strong)] px-5 py-2.5 text-[var(--c1-ink)] transition hover:border-[var(--c1-accent)] hover:text-[var(--c1-accent)]"
              >
                Explore Italy
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* SUITCASE rhythm: Explore by Destination */}
      <section className="border-t border-[var(--c1-rule)] bg-[var(--c1-surface)] py-14">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="mb-7 flex flex-wrap items-baseline justify-between gap-3">
            <div>
              <p className="c1-ui text-[11px] font-semibold uppercase tracking-[0.16em] text-[var(--c1-accent)]">
                01 · By Country
              </p>
              <h2 className="c1-display mt-1 text-3xl font-semibold text-[var(--c1-ink)] sm:text-4xl">
                Explore by destination
              </h2>
            </div>
            <Link
              href={conceptGuidePath(1, italy)}
              className="c1-ui text-xs font-medium uppercase tracking-[0.12em] text-[var(--c1-accent)] hover:underline underline-offset-4"
            >
              Start in Italy →
            </Link>
          </div>

          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {countries.map((c) => {
              const pKey = destinationPhotoKey(c.slug);
              return (
                <Link key={c.slug} href={conceptGuidePath(1, c)} className="group block">
                  <div className="aspect-[4/3] w-full overflow-hidden bg-white">
                    <img
                      src={photoSrc(pKey, 680)}
                      alt={PHOTOS[pKey].alt}
                      loading="lazy"
                      className="h-full w-full object-cover transition duration-500 group-hover:scale-[1.03]"
                    />
                  </div>
                  <p className="c1-ui mt-3 text-[10px] font-medium uppercase tracking-[0.14em] text-[var(--c1-muted)]">
                    Europe · {c.topDestinations?.length ?? 1} featured{" "}
                    {(c.topDestinations?.length ?? 1) === 1 ? "place" : "places"}
                  </p>
                  <h3 className="c1-display mt-1 text-2xl font-semibold text-[var(--c1-ink)] transition group-hover:text-[var(--c1-accent)]">
                    {c.name}
                  </h3>
                  <p className="c1-serif mt-1 text-sm leading-relaxed text-[var(--c1-muted)]">
                    {editorialSummary(c)}
                  </p>
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      {/* Complete City Guides — generous two-column magazine spreads */}
      <section className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
        <div className="mb-8 border-t border-[var(--c1-rule-strong)] pt-4">
          <p className="c1-ui text-[11px] font-semibold uppercase tracking-[0.16em] text-[var(--c1-accent)]">
            02 · Complete City Guides
          </p>
          <h2 className="c1-display mt-1 text-3xl font-semibold text-[var(--c1-ink)] sm:text-4xl">
            In-depth city editions
          </h2>
        </div>

        <div className="grid gap-10 md:grid-cols-2">
          {fullCities.map((city) => {
            const pKey = destinationPhotoKey(city.slug);
            const r = summarize(city);
            const mid = midDailyTotal(city);
            const bookCount = bookAheadPlaces(city).length;
            return (
              <article key={city.slug} className="flex flex-col border-b border-[var(--c1-rule)] pb-8">
                <Link href={conceptGuidePath(1, city)} className="group block">
                  <div className="aspect-[16/10] w-full overflow-hidden bg-[var(--c1-surface)]">
                    <img
                      src={photoSrc(pKey, 920)}
                      alt={PHOTOS[pKey].alt}
                      loading="lazy"
                      className="h-full w-full object-cover transition duration-500 group-hover:scale-[1.03]"
                    />
                  </div>
                </Link>
                <div className="c1-ui mt-2 flex items-baseline justify-between gap-2 text-[10px] uppercase tracking-[0.08em] text-[var(--c1-muted)]">
                  <span>{PHOTOS[pKey].location}</span>
                  <a
                    href={PHOTOS[pKey].sourceUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="underline decoration-[var(--c1-rule)] underline-offset-2 hover:text-[var(--c1-ink)]"
                  >
                    Photo: {PHOTOS[pKey].author} / Unsplash
                  </a>
                </div>
                <div className="mt-3 flex items-baseline justify-between gap-3">
                  <h3 className="c1-display text-3xl font-semibold text-[var(--c1-ink)] sm:text-4xl">
                    <Link href={conceptGuidePath(1, city)} className="transition hover:text-[var(--c1-accent)]">
                      {city.name}
                    </Link>
                  </h3>
                  <span className="c1-ui text-xs font-medium text-[var(--c1-muted)]">
                    {r.overall?.toFixed(1) ?? "—"}/5 sample rating
                  </span>
                </div>
                <p className="c1-serif mt-2 text-base leading-relaxed text-[var(--c1-body)]">
                  {editorialSummary(city)}
                </p>
                <dl className="c1-ui mt-5 grid grid-cols-2 gap-4 border-t border-[var(--c1-rule)] pt-4 text-xs sm:grid-cols-3">
                  <div>
                    <dt className="text-[10px] uppercase tracking-[0.12em] text-[var(--c1-muted)]">Best months</dt>
                    <dd className="mt-0.5 font-medium text-[var(--c1-ink)]">{bestMonths(city)}</dd>
                  </div>
                  <div>
                    <dt className="text-[10px] uppercase tracking-[0.12em] text-[var(--c1-muted)]">Mid budget</dt>
                    <dd className="mt-0.5 font-medium text-[var(--c1-ink)]">
                      {mid ? `${currencySym(city)}${mid}/day` : "—"}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-[10px] uppercase tracking-[0.12em] text-[var(--c1-muted)]">Book ahead</dt>
                    <dd className="mt-0.5 font-medium text-[var(--c1-ink)]">
                      {bookCount} timed {bookCount === 1 ? "sight" : "sights"}
                    </dd>
                  </div>
                </dl>
                <div className="c1-ui mt-5 flex flex-wrap gap-x-4 gap-y-1.5 text-xs font-medium text-[var(--c1-accent)]">
                  <Link href={conceptGuidePath(1, city)} className="underline underline-offset-4">Overview</Link>
                  <Link href={conceptGuidePath(1, city, "when-to-go")} className="hover:underline underline-offset-4">When to go</Link>
                  <Link href={conceptGuidePath(1, city, "where-to-stay")} className="hover:underline underline-offset-4">Where to stay</Link>
                  <Link href={conceptGuidePath(1, city, "things-to-do")} className="hover:underline underline-offset-4">Things to do</Link>
                  <Link href={conceptGuidePath(1, city, "food")} className="hover:underline underline-offset-4">Food</Link>
                  <Link href={conceptGuidePath(1, city, "costs")} className="hover:underline underline-offset-4">Costs</Link>
                </div>
              </article>
            );
          })}
        </div>
      </section>

      {/* Head-to-head editorial feature + Photo Journals strip */}
      <section className="mx-auto max-w-6xl px-4 pb-16 sm:px-6">
        <div className="mb-8 border-t border-[var(--c1-rule-strong)] pt-4">
          <p className="c1-ui text-[11px] font-semibold uppercase tracking-[0.16em] text-[var(--c1-accent)]">
            03 · Dispatches &amp; Comparisons
          </p>
          <h2 className="c1-display mt-1 text-3xl font-semibold text-[var(--c1-ink)] sm:text-4xl">
            Choosing between two favorites
          </h2>
        </div>

        <div className="grid gap-8 border border-[var(--c1-rule)] bg-[var(--c1-surface)] p-6 md:grid-cols-12 md:items-center sm:p-8">
          <div className="grid grid-cols-2 gap-3 md:col-span-6">
            <div className="aspect-[4/3] overflow-hidden bg-white">
              <img src={photoSrc("rome-colosseum", 640)} alt={PHOTOS["rome-colosseum"].alt} loading="lazy" className="h-full w-full object-cover" />
            </div>
            <div className="aspect-[4/3] overflow-hidden bg-white">
              <img src={photoSrc("london-bridge", 640)} alt={PHOTOS["london-bridge"].alt} loading="lazy" className="h-full w-full object-cover" />
            </div>
          </div>
          <div className="md:col-span-6">
            <p className="c1-ui text-[11px] font-semibold uppercase tracking-[0.14em] text-[var(--c1-accent)]">
              Side-by-side Essay
            </p>
            <h3 className="c1-display mt-1.5 text-3xl font-semibold text-[var(--c1-ink)] sm:text-4xl">
              Rome vs. London: which belongs on your next trip?
            </h3>
            <p className="c1-serif mt-3 text-sm leading-relaxed text-[var(--c1-body)]">
              Sunlit trattorias and 3,000-year-old ruins against free world-class museums, theatre nights, and a shorter
              East Coast flight ({jfkFlightLabel(london)} vs. {jfkFlightLabel(rome)}). Read our honest friend-to-friend
              breakdown.
            </p>
            <Link
              href={conceptComparePath(1, "rome", "london")}
              className="c1-ui mt-5 inline-block border border-[var(--c1-ink)] px-5 py-2.5 text-xs font-medium uppercase tracking-[0.12em] text-[var(--c1-ink)] transition hover:bg-[var(--c1-ink)] hover:text-white"
            >
              Read Rome vs. London →
            </Link>
          </div>
        </div>
      </section>

      {/* Light, tasteful invitation to chat — NOT the centerpiece */}
      <section className="mx-auto max-w-4xl px-4 pb-6 sm:px-6">
        <GuideChatInvite
          concept={1}
          slug="rome"
          name="your trip"
          variant="editorial"
          eyebrow="Prefer to hand off the logistics?"
          heading="Want us to plan your trip and handle the bookings?"
          description="Read as much as you like for free. Whenever you're ready to narrow down dates, pick a neighborhood, or line up hotels and timed tickets with Riva, ask us here."
          ctaLabel="Chat with us"
          starters={[
            "Help me choose between Rome and London for October",
            "Plan 4 unhurried days in Rome and list what to reserve first",
          ]}
        />
      </section>
    </C1Layout>
  );
}
