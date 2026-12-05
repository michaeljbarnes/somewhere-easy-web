import type { Metadata } from "next";
import Link from "next/link";
import { bestMonths, destinations, getDestination, isFullGuide } from "@/lib/content";
import { C1Layout } from "@/components/concepts/c1/C1Layout";
import { C1Photo } from "@/components/concepts/c1/C1Photo";
import { GuideChatInvite } from "@/components/concepts/GuideChatModal";
import {
  conceptComparePath,
  conceptGuidePath,
  currencySym,
  editorialSummary,
  midDailyTotal,
} from "@/components/concepts/guideHelpers";
import { destinationPhotoKey, PHOTOS, photoSrc } from "@/components/concepts/photos";

export const metadata: Metadata = {
  title: "The Sunday Supplement (Concept 1) — Somewhere Easy",
  description: "Calm, readable editorial destination guides on crisp white paper.",
};

export default function Concept1Home() {
  const rome = getDestination("rome")!;
  const italy = getDestination("italy")!;
  const countries = destinations.filter((d) => d.level === "country");
  const fullCities = destinations.filter((d) => isFullGuide(d));

  return (
    <C1Layout activeNav="home">
      {/* Opening photograph + one clear next step */}
      <section className="mx-auto max-w-5xl px-5 pt-10 pb-16 sm:px-8 sm:pt-14 sm:pb-20">
        <C1Photo
          photoKey="rome-hero"
          aspect="aspect-[16/9]"
          width={1500}
          loadingMode="eager"
          caption="Late afternoon light over Rome's historic rooftops."
        />

        <div className="mt-10 max-w-2xl space-y-5">
          <h1 className="c1-serif text-4xl font-semibold leading-[1.12] text-[var(--c1-ink)] sm:text-5xl">
            Honest city guides for getting somewhere, easily.
          </h1>
          <p className="c1-serif text-lg leading-relaxed text-[var(--c1-muted)]">
            Clear advice from friends who&apos;ve been — when to go, where to stay, and what to book ahead. Whenever
            you&apos;d rather skip the planning, we&apos;ll handle the bookings.
          </p>
          <div className="c1-ui flex flex-wrap items-center gap-4 pt-2">
            <Link
              href={conceptGuidePath(1, rome)}
              className="inline-flex min-h-[48px] items-center bg-[var(--c1-accent)] px-6 py-3 text-sm font-medium text-white transition hover:opacity-90"
            >
              Read the Rome guide →
            </Link>
            <Link
              href={conceptGuidePath(1, italy)}
              className="inline-flex min-h-[48px] items-center px-2 text-sm font-medium text-[var(--c1-ink)] underline underline-offset-4 hover:text-[var(--c1-accent)]"
            >
              Browse Italy
            </Link>
          </div>
        </div>
      </section>

      {/* Complete city guides — generous 2-up editorial spread */}
      <section className="mx-auto max-w-5xl border-t border-[var(--c1-rule)] px-5 py-16 sm:px-8">
        <div className="mb-10 max-w-xl space-y-2">
          <h2 className="c1-serif text-3xl font-semibold text-[var(--c1-ink)]">Complete city guides</h2>
          <p className="text-base leading-relaxed text-[var(--c1-muted)]">
            Start with our two full guides — each with neighborhoods, timing, food, and daily costs.
          </p>
        </div>

        <div className="grid gap-12 md:grid-cols-2">
          {fullCities.map((city) => {
            const pKey = destinationPhotoKey(city.slug);
            const mid = midDailyTotal(city);
            return (
              <article key={city.slug} className="space-y-4">
                <Link href={conceptGuidePath(1, city)} className="group block">
                  <div className="aspect-[16/10] w-full overflow-hidden bg-[var(--c1-surface)]">
                    <img
                      src={photoSrc(pKey, 900)}
                      alt={PHOTOS[pKey].alt}
                      loading="lazy"
                      className="h-full w-full object-cover transition duration-500 group-hover:scale-[1.02]"
                    />
                  </div>
                </Link>
                <p className="c1-ui text-sm text-[var(--c1-muted)]">
                  Best in {bestMonths(city)}{mid ? ` · ~${currencySym(city)}${mid}/day` : ""}
                </p>
                <h3 className="c1-serif text-2xl font-semibold text-[var(--c1-ink)]">
                  <Link href={conceptGuidePath(1, city)} className="hover:text-[var(--c1-accent)]">
                    {city.name}
                  </Link>
                </h3>
                <p className="text-base leading-relaxed text-[var(--c1-body)]">{editorialSummary(city)}</p>
                <Link
                  href={conceptGuidePath(1, city)}
                  className="c1-ui inline-flex min-h-[44px] items-center text-sm font-medium text-[var(--c1-accent)] underline underline-offset-4"
                >
                  Open {city.name} guide →
                </Link>
              </article>
            );
          })}
        </div>
      </section>

      {/* Browse by country — calm 2-column list */}
      <section className="mx-auto max-w-5xl border-t border-[var(--c1-rule)] px-5 py-16 sm:px-8">
        <div className="mb-10 max-w-xl space-y-2">
          <h2 className="c1-serif text-3xl font-semibold text-[var(--c1-ink)]">Browse by country</h2>
          <p className="text-base leading-relaxed text-[var(--c1-muted)]">
            Explore country hubs to see how cities connect by train.
          </p>
        </div>

        <div className="grid gap-10 sm:grid-cols-2">
          {countries.map((c) => {
            const pKey = destinationPhotoKey(c.slug);
            return (
              <Link key={c.slug} href={conceptGuidePath(1, c)} className="group block space-y-3">
                <div className="aspect-[16/10] w-full overflow-hidden bg-[var(--c1-surface)]">
                  <img
                    src={photoSrc(pKey, 760)}
                    alt={PHOTOS[pKey].alt}
                    loading="lazy"
                    className="h-full w-full object-cover transition duration-500 group-hover:scale-[1.02]"
                  />
                </div>
                <h3 className="c1-serif text-2xl font-semibold text-[var(--c1-ink)] group-hover:text-[var(--c1-accent)]">
                  {c.name}
                </h3>
                <p className="text-base leading-relaxed text-[var(--c1-muted)]">{editorialSummary(c)}</p>
              </Link>
            );
          })}
        </div>
      </section>

      {/* Editorial comparison feature */}
      <section className="mx-auto max-w-5xl border-t border-[var(--c1-rule)] px-5 py-16 sm:px-8">
        <div className="grid gap-8 md:grid-cols-12 md:items-center">
          <div className="grid grid-cols-2 gap-3 md:col-span-6">
            <div className="aspect-[4/3] overflow-hidden bg-[var(--c1-surface)]">
              <img src={photoSrc("rome-colosseum", 640)} alt={PHOTOS["rome-colosseum"].alt} loading="lazy" className="h-full w-full object-cover" />
            </div>
            <div className="aspect-[4/3] overflow-hidden bg-[var(--c1-surface)]">
              <img src={photoSrc("london-bridge", 640)} alt={PHOTOS["london-bridge"].alt} loading="lazy" className="h-full w-full object-cover" />
            </div>
          </div>
          <div className="space-y-4 md:col-span-6">
            <h2 className="c1-serif text-3xl font-semibold text-[var(--c1-ink)]">Rome vs. London</h2>
            <p className="text-base leading-relaxed text-[var(--c1-body)]">
              Choosing between sunlit piazzas and West End theatre? Read our honest, friend-to-friend breakdown of
              weather, food, budgets, and traveling with kids.
            </p>
            <Link
              href={conceptComparePath(1, "rome", "london")}
              className="c1-ui inline-flex min-h-[44px] items-center text-sm font-medium text-[var(--c1-accent)] underline underline-offset-4"
            >
              Read the comparison →
            </Link>
          </div>
        </div>
      </section>

      {/* One quiet chat invitation */}
      <section className="mx-auto max-w-5xl px-5 sm:px-8">
        <GuideChatInvite
          concept={1}
          slug="rome"
          name="your trip"
          variant="editorial"
          heading="Want us to plan your trip?"
          description="Ask a quick question about timing or neighborhoods, or let our advisors handle hotels and timed tickets."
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
