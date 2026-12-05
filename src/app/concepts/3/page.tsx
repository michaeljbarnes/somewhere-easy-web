import type { Metadata } from "next";
import Link from "next/link";
import { bestMonths, destinations, getDestination, isFullGuide } from "@/lib/content";
import { C3Layout } from "@/components/concepts/c3/C3Layout";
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
  title: "The Postcard & Friend (Concept 3) — Somewhere Easy",
  description: "Full-bleed destination photography paired with clean, modern editorial travel guides.",
};

export default function Concept3Home() {
  const rome = getDestination("rome")!;
  const italy = getDestination("italy")!;
  const countries = destinations.filter((d) => d.level === "country");
  const fullCities = destinations.filter((d) => isFullGuide(d));

  return (
    <C3Layout activeNav="home">
      {/* Calm full-bleed postcard hero — one obvious next step */}
      <section className="relative min-h-[420px] w-full overflow-hidden bg-[var(--c3-dark)] sm:min-h-[500px]">
        <img
          src={photoSrc("rome-hero", 1600)}
          alt={PHOTOS["rome-hero"].alt}
          loading="eager"
          className="absolute inset-0 h-full w-full object-cover"
        />
        <div
          className="absolute inset-0"
          style={{
            background:
              "linear-gradient(180deg, rgba(20,20,19,0.22) 0%, rgba(20,20,19,0.52) 55%, rgba(20,20,19,0.82) 100%)",
          }}
        />
        <div className="relative z-10 mx-auto flex min-h-[420px] max-w-5xl flex-col justify-end px-5 py-12 text-white sm:min-h-[500px] sm:px-8 sm:py-16">
          <div className="max-w-2xl space-y-4">
            <h1 className="text-4xl font-semibold leading-[1.08] tracking-tight sm:text-5xl">
              Good trips start with honest advice.
            </h1>
            <p className="text-lg leading-relaxed text-white/90">
              Visual destination guides for where to stay, when to go, and what to book first — plus a quiet chat
              whenever you&apos;d rather hand off the planning.
            </p>
            <div className="flex flex-wrap items-center gap-4 pt-2">
              <Link
                href={conceptGuidePath(3, rome)}
                className="inline-flex min-h-[48px] items-center rounded-md bg-[var(--c3-accent)] px-6 py-3 text-base font-medium text-white transition hover:opacity-90"
              >
                Read the Rome guide →
              </Link>
              <Link
                href={conceptGuidePath(3, italy)}
                className="inline-flex min-h-[48px] items-center rounded-md border border-white/50 bg-black/25 px-5 py-3 text-base font-medium text-white backdrop-blur-sm transition hover:bg-black/40"
              >
                Explore Italy
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Complete city guides — unobstructed postcard frames */}
      <section className="mx-auto max-w-5xl px-5 pt-16 sm:px-8">
        <div className="mb-8 max-w-xl space-y-2">
          <h2 className="text-3xl font-semibold tracking-tight text-[var(--c3-ink)]">Complete city guides</h2>
          <p className="text-base leading-relaxed text-[var(--c3-muted)]">
            Full neighborhood, season, food, and budget guides you can read in ten minutes.
          </p>
        </div>

        <div className="grid gap-10 md:grid-cols-2">
          {fullCities.map((city) => {
            const pKey = destinationPhotoKey(city.slug);
            const mid = midDailyTotal(city);
            return (
              <article key={city.slug} className="space-y-4">
                <Link href={conceptGuidePath(3, city)} className="group block">
                  <div className="aspect-[16/10] w-full overflow-hidden rounded-lg bg-[var(--c3-tint)]">
                    <img
                      src={photoSrc(pKey, 960)}
                      alt={PHOTOS[pKey].alt}
                      loading="lazy"
                      className="h-full w-full object-cover transition duration-500 group-hover:scale-[1.02]"
                    />
                  </div>
                </Link>
                <p className="text-sm font-medium text-[var(--c3-accent)]">
                  Best in {bestMonths(city)}{mid ? ` · ~${currencySym(city)}${mid}/day` : ""}
                </p>
                <h3 className="text-2xl font-semibold text-[var(--c3-ink)]">
                  <Link href={conceptGuidePath(3, city)} className="hover:text-[var(--c3-accent)]">
                    {city.name}
                  </Link>
                </h3>
                <p className="text-base leading-relaxed text-[var(--c3-body)]">{editorialSummary(city)}</p>
                <Link
                  href={conceptGuidePath(3, city)}
                  className="inline-flex min-h-[44px] items-center text-base font-medium text-[var(--c3-accent)] underline underline-offset-4"
                >
                  Open {city.name} guide →
                </Link>
              </article>
            );
          })}
        </div>
      </section>

      {/* Countries — calm 2-column gallery */}
      <section className="mx-auto max-w-5xl px-5 pt-16 sm:px-8">
        <div className="mb-8 max-w-xl space-y-2">
          <h2 className="text-3xl font-semibold tracking-tight text-[var(--c3-ink)]">Browse by country</h2>
          <p className="text-base leading-relaxed text-[var(--c3-muted)]">
            Start with a country to see how its cities connect.
          </p>
        </div>

        <div className="grid gap-8 sm:grid-cols-2">
          {countries.map((c) => {
            const pKey = destinationPhotoKey(c.slug);
            return (
              <Link key={c.slug} href={conceptGuidePath(3, c)} className="group block space-y-3">
                <div className="aspect-[16/10] w-full overflow-hidden rounded-lg bg-[var(--c3-tint)]">
                  <img
                    src={photoSrc(pKey, 800)}
                    alt={PHOTOS[pKey].alt}
                    loading="lazy"
                    className="h-full w-full object-cover transition duration-500 group-hover:scale-[1.02]"
                  />
                </div>
                <h3 className="text-2xl font-semibold text-[var(--c3-ink)] group-hover:text-[var(--c3-accent)]">
                  {c.name}
                </h3>
                <p className="text-base leading-relaxed text-[var(--c3-body)]">{editorialSummary(c)}</p>
              </Link>
            );
          })}
        </div>
      </section>

      {/* Rome vs London feature */}
      <section className="mx-auto max-w-5xl px-5 pt-16 sm:px-8">
        <div className="grid gap-8 rounded-lg border border-[var(--c3-border)] bg-[var(--c3-surface)] p-6 md:grid-cols-12 md:items-center sm:p-10">
          <div className="space-y-4 md:col-span-6">
            <h2 className="text-3xl font-semibold tracking-tight text-[var(--c3-ink)]">
              Rome vs. London
            </h2>
            <p className="text-base leading-relaxed text-[var(--c3-body)]">
              Deciding between outdoor piazzas and ancient ruins or world-class free museums and theatre? Read our
              straight comparison on food, pace, weather, and budget.
            </p>
            <Link
              href={conceptComparePath(3, "rome", "london")}
              className="inline-flex min-h-[48px] items-center rounded-md bg-[var(--c3-accent)] px-5 py-3 text-base font-medium text-white transition hover:opacity-90"
            >
              Read the comparison →
            </Link>
          </div>
          <div className="grid grid-cols-2 gap-3 md:col-span-6">
            <div className="aspect-[4/3] overflow-hidden rounded-lg bg-[var(--c3-tint)]">
              <img src={photoSrc("rome-piazza", 620)} alt={PHOTOS["rome-piazza"].alt} loading="lazy" className="h-full w-full object-cover" />
            </div>
            <div className="aspect-[4/3] overflow-hidden rounded-lg bg-[var(--c3-tint)]">
              <img src={photoSrc("london-street", 620)} alt={PHOTOS["london-street"].alt} loading="lazy" className="h-full w-full object-cover" />
            </div>
          </div>
        </div>
      </section>

      {/* One quiet chat invite */}
      <section className="mx-auto max-w-5xl px-5 pt-14 sm:px-8">
        <GuideChatInvite
          concept={3}
          slug="rome"
          name="your trip"
          variant="postcard"
          heading="Want us to plan this?"
          description="Ask a quick question about Rome, Italy, or London — or tell us your dates and let our advisors take care of hotels and timed tickets."
          ctaLabel="Start a chat"
          starters={[
            "Help me choose between Rome and London for a long weekend",
            "Plan 3 relaxed days in Rome and tell me what to book first",
          ]}
        />
      </section>
    </C3Layout>
  );
}
