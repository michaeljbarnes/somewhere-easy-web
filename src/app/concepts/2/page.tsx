import type { Metadata } from "next";
import Link from "next/link";
import { bestMonths, destinations, getDestination, isFullGuide } from "@/lib/content";
import { C2Layout } from "@/components/concepts/c2/C2Layout";
import { C2PhotoFrame, C2Stamp } from "@/components/concepts/c2/C2Illustration";
import { GuideChatInvite } from "@/components/concepts/GuideChatModal";
import {
  bookAheadPlaces,
  conceptComparePath,
  conceptGuidePath,
  currencySym,
  editorialSummary,
  midDailyTotal,
} from "@/components/concepts/guideHelpers";
import { destinationPhotoKey, PHOTOS, photoSrc } from "@/components/concepts/photos";

export const metadata: Metadata = {
  title: "The Field Guide (Concept 2) — Somewhere Easy",
  description: "Warm, curious, lightly illustrated destination guides with real photography, field notes, and friendly advice.",
};

export default function Concept2Home() {
  const rome = getDestination("rome")!;
  const italy = getDestination("italy")!;
  const countries = destinations.filter((d) => d.level === "country");
  const fullCities = destinations.filter((d) => isFullGuide(d));

  return (
    <C2Layout activeNav="home">
      {/* Warm Wildsam + Hipcamp Split Hero */}
      <section className="mx-auto max-w-6xl px-4 pt-8 pb-12 sm:px-6 sm:pt-12">
        <div className="grid gap-8 lg:grid-cols-12 lg:items-center">
          <div className="lg:col-span-6">
            <C2Stamp label="Pocket Field Guides" sub="Friendly advice · Zero hype" />
            <h1 className="c2-display mt-5 text-4xl font-extrabold leading-[1.05] text-[var(--c2-ink)] sm:text-6xl">
              Travel guides that read like a friend&apos;s favorite notebook.
            </h1>
            <p className="mt-4 max-w-xl text-base leading-relaxed text-[var(--c2-muted)] sm:text-lg">
              Where to wander at dusk, which neighborhood fits your pace, what to eat standing at the bar — and
              whenever you&apos;d rather skip the booking tabs, we&apos;ll handle the trip for you.
            </p>
            <div className="mt-7 flex flex-wrap gap-3">
              <Link
                href={conceptGuidePath(2, rome)}
                className="rounded-full bg-[var(--c2-forest)] px-6 py-3 text-sm font-semibold text-white transition hover:opacity-90"
              >
                Open the Rome guide →
              </Link>
              <Link
                href={conceptGuidePath(2, italy)}
                className="rounded-full border border-[var(--c2-border)] bg-[var(--c2-surface)] px-6 py-3 text-sm font-semibold text-[var(--c2-ink)] transition hover:border-[var(--c2-forest)] hover:text-[var(--c2-forest)]"
              >
                Explore Italy
              </Link>
            </div>
          </div>

          <div className="lg:col-span-6">
            <C2PhotoFrame
              photoKey="rome-hero"
              aspect="aspect-[4/3]"
              width={1100}
              loadingMode="eager"
              stampLabel="Featured · Rome, Italy"
              caption="Golden hour over Rome — 3,000 years of history in one great walk."
            />
          </div>
        </div>
      </section>

      {/* Pick a country to wander — postcard strip */}
      <section className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
        <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
          <div>
            <span className="c2-mono inline-block rounded-md bg-[var(--c2-sun-soft)] px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-wider text-[var(--c2-sun-deep)]">
              Europe Field Series
            </span>
            <h2 className="c2-display mt-2 text-3xl font-bold text-[var(--c2-ink)]">Pick a country to wander</h2>
          </div>
          <Link href={conceptGuidePath(2, italy)} className="text-sm font-semibold text-[var(--c2-forest)] hover:underline underline-offset-4">
            Start with Italy →
          </Link>
        </div>

        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {countries.map((c) => {
            const pKey = destinationPhotoKey(c.slug);
            return (
              <Link
                key={c.slug}
                href={conceptGuidePath(2, c)}
                className="group overflow-hidden rounded-2xl border border-[var(--c2-border)] bg-[var(--c2-surface)] transition hover:-translate-y-0.5 hover:border-[var(--c2-forest)]"
              >
                <div className="relative aspect-[4/3] w-full overflow-hidden">
                  <img
                    src={photoSrc(pKey, 680)}
                    alt={PHOTOS[pKey].alt}
                    loading="lazy"
                    className="h-full w-full object-cover transition duration-500 group-hover:scale-[1.04]"
                  />
                  <span className="c2-mono absolute top-2.5 left-2.5 rounded-full bg-[var(--c2-bg)]/95 px-2.5 py-0.5 text-[10px] font-medium uppercase tracking-wider text-[var(--c2-ink)]">
                    {c.topDestinations?.length ?? 1}{" "}
                    {(c.topDestinations?.length ?? 1) === 1 ? "stop" : "stops"}
                  </span>
                </div>
                <div className="p-4">
                  <h3 className="c2-display text-xl font-bold text-[var(--c2-ink)] group-hover:text-[var(--c2-forest)]">
                    {c.name}
                  </h3>
                  <p className="mt-1 text-xs leading-relaxed text-[var(--c2-muted)]">{editorialSummary(c)}</p>
                </div>
              </Link>
            );
          })}
        </div>
      </section>

      {/* Complete City Field Books */}
      <section className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
        <div className="mb-6">
          <span className="c2-mono inline-block rounded-md bg-[var(--c2-forest-soft)] px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-wider text-[var(--c2-forest)]">
            Complete City Guides
          </span>
          <h2 className="c2-display mt-2 text-3xl font-bold text-[var(--c2-ink)]">
            Every tab you need, zero fluff
          </h2>
        </div>

        <div className="grid gap-6 md:grid-cols-2">
          {fullCities.map((city) => {
            const pKey = destinationPhotoKey(city.slug);
            const mid = midDailyTotal(city);
            const bookCount = bookAheadPlaces(city).length;
            return (
              <article
                key={city.slug}
                className="overflow-hidden rounded-3xl border border-[var(--c2-border)] bg-[var(--c2-surface)]"
              >
                <Link href={conceptGuidePath(2, city)} className="group block">
                  <div className="relative aspect-[16/10] w-full overflow-hidden">
                    <img
                      src={photoSrc(pKey, 900)}
                      alt={PHOTOS[pKey].alt}
                      loading="lazy"
                      className="h-full w-full object-cover transition duration-500 group-hover:scale-[1.03]"
                    />
                    <span className="c2-mono absolute top-3 left-3 rounded-full bg-[var(--c2-sun)] px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-[var(--c2-ink)]">
                      Best: {bestMonths(city)}
                    </span>
                  </div>
                </Link>
                <div className="p-6">
                  <div className="flex items-baseline justify-between gap-2">
                    <h3 className="c2-display text-3xl font-bold text-[var(--c2-ink)]">
                      <Link href={conceptGuidePath(2, city)} className="hover:text-[var(--c2-forest)]">
                        {city.name}
                      </Link>
                    </h3>
                    <span className="c2-mono text-xs text-[var(--c2-muted)]">{city.daysNeeded} days</span>
                  </div>
                  <p className="mt-2 text-sm leading-relaxed text-[var(--c2-muted)]">{editorialSummary(city)}</p>
                  <div className="mt-4 flex flex-wrap gap-2 text-xs">
                    {mid && (
                      <span className="rounded-full bg-[var(--c2-bg)] px-3 py-1 font-medium text-[var(--c2-ink)]">
                        Mid budget ~{currencySym(city)}{mid}/day
                      </span>
                    )}
                    <span className="rounded-full bg-[var(--c2-bg)] px-3 py-1 font-medium text-[var(--c2-ink)]">
                      {bookCount} sights to book ahead
                    </span>
                  </div>
                  <div className="mt-5 flex flex-wrap items-center gap-2 border-t border-[var(--c2-border)] pt-4 text-xs font-semibold">
                    <Link
                      href={conceptGuidePath(2, city)}
                      className="rounded-full bg-[var(--c2-forest)] px-4 py-2 text-white hover:opacity-90"
                    >
                      Read {city.name} guide →
                    </Link>
                    <Link
                      href={conceptGuidePath(2, city, "where-to-stay")}
                      className="rounded-full bg-[var(--c2-tint)] px-3.5 py-2 text-[var(--c2-ink)] hover:bg-[var(--c2-forest-soft)]"
                    >
                      Where to stay
                    </Link>
                    <Link
                      href={conceptGuidePath(2, city, "when-to-go")}
                      className="rounded-full bg-[var(--c2-tint)] px-3.5 py-2 text-[var(--c2-ink)] hover:bg-[var(--c2-forest-soft)]"
                    >
                      When to go
                    </Link>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </section>

      {/* Friendly Head-to-Head Card (Rome vs London) */}
      <section className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
        <div className="grid gap-6 overflow-hidden rounded-3xl border border-[var(--c2-border)] bg-[var(--c2-sky)] p-6 md:grid-cols-12 md:items-center sm:p-8">
          <div className="md:col-span-7">
            <span className="c2-mono inline-block rounded-full bg-[var(--c2-surface)] px-3 py-1 text-[11px] font-semibold uppercase tracking-wider text-[var(--c2-sky-ink)]">
              Friendly Matchup
            </span>
            <h2 className="c2-display mt-3 text-3xl font-bold text-[var(--c2-ink)] sm:text-4xl">
              Rome vs. London: two great trips, two totally different moods
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-[var(--c2-ink)]/85 sm:text-base">
              Torn between pasta in Trastevere and free museums plus West End theatre? We laid out weather, daily
              rhythm, food, costs, and family travel honestly — no spreadsheets required.
            </p>
            <Link
              href={conceptComparePath(2, "rome", "london")}
              className="mt-5 inline-block rounded-full bg-[var(--c2-forest)] px-5 py-2.5 text-sm font-semibold text-white transition hover:opacity-90"
            >
              Read Rome vs. London →
            </Link>
          </div>
          <div className="grid grid-cols-2 gap-3 md:col-span-5">
            <div className="aspect-[4/3] overflow-hidden rounded-2xl border-2 border-white shadow-xs">
              <img src={photoSrc("rome-piazza", 600)} alt={PHOTOS["rome-piazza"].alt} loading="lazy" className="h-full w-full object-cover" />
            </div>
            <div className="aspect-[4/3] overflow-hidden rounded-2xl border-2 border-white shadow-xs">
              <img src={photoSrc("london-street", 600)} alt={PHOTOS["london-street"].alt} loading="lazy" className="h-full w-full object-cover" />
            </div>
          </div>
        </div>
      </section>

      {/* Sunny, low-pressure chat invitation */}
      <section className="mx-auto max-w-6xl px-4 pt-6 sm:px-6">
        <GuideChatInvite
          concept={2}
          slug="rome"
          name="your next trip"
          variant="field"
          eyebrow="We handle the booking legwork"
          heading="Rather have a friend map out the days and bookings?"
          description="Ask us a quick question about Rome, Italy, or London — or tell us your dates and let our advisors line up hotels and timed museum tickets."
          ctaLabel="Chat with us"
          starters={[
            "Help me pick between Rome and London for October",
            "Plan 3 unhurried days in Rome and tell me what to reserve first",
          ]}
        />
      </section>
    </C2Layout>
  );
}
