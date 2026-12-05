import type { Metadata } from "next";
import Link from "next/link";
import { bestMonths, destinations, getDestination, isFullGuide } from "@/lib/content";
import { C2Layout } from "@/components/concepts/c2/C2Layout";
import { C2PhotoFrame } from "@/components/concepts/c2/C2Illustration";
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
  title: "The Field Guide (Concept 2) — Somewhere Easy",
  description: "Warm, friendly, easy-to-scan destination guides with sunlit photography and clear advice.",
};

export default function Concept2Home() {
  const rome = getDestination("rome")!;
  const italy = getDestination("italy")!;
  const countries = destinations.filter((d) => d.level === "country");
  const fullCities = destinations.filter((d) => isFullGuide(d));

  return (
    <C2Layout activeNav="home">
      {/* Warm split hero — clean photo, one obvious next step */}
      <section className="mx-auto max-w-5xl px-5 pt-10 pb-16 sm:px-8 sm:pt-14 sm:pb-20">
        <div className="grid gap-10 lg:grid-cols-12 lg:items-center">
          <div className="space-y-5 lg:col-span-6">
            <h1 className="c2-display text-4xl font-bold leading-[1.08] text-[var(--c2-ink)] sm:text-5xl">
              Travel guides that read like a friend&apos;s notebook.
            </h1>
            <p className="text-lg leading-relaxed text-[var(--c2-body)]">
              Where to stay, when to go, and what&apos;s worth booking early — plus friendly planning help whenever
              you&apos;d rather skip the logistics.
            </p>
            <div className="flex flex-wrap items-center gap-3 pt-2">
              <Link
                href={conceptGuidePath(2, rome)}
                className="inline-flex min-h-[48px] items-center rounded-full bg-[var(--c2-forest)] px-6 py-3 text-base font-semibold text-white transition hover:opacity-90"
              >
                Open the Rome guide →
              </Link>
              <Link
                href={conceptGuidePath(2, italy)}
                className="inline-flex min-h-[48px] items-center rounded-full bg-[var(--c2-surface)] px-5 py-3 text-base font-semibold text-[var(--c2-ink)] transition hover:bg-[var(--c2-tint)]"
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
              caption="Golden hour across Rome's historic rooftops."
            />
          </div>
        </div>
      </section>

      {/* Complete city guides */}
      <section className="mx-auto max-w-5xl px-5 py-12 sm:px-8">
        <div className="mb-8 max-w-xl space-y-2">
          <h2 className="c2-display text-3xl font-bold text-[var(--c2-ink)]">Complete city guides</h2>
          <p className="text-base leading-relaxed text-[var(--c2-muted)]">
            Full neighborhood, season, food, and budget advice in plain language.
          </p>
        </div>

        <div className="grid gap-8 md:grid-cols-2">
          {fullCities.map((city) => {
            const pKey = destinationPhotoKey(city.slug);
            const mid = midDailyTotal(city);
            return (
              <article key={city.slug} className="overflow-hidden rounded-3xl bg-[var(--c2-surface)]">
                <Link href={conceptGuidePath(2, city)} className="group block">
                  <div className="aspect-[16/10] w-full overflow-hidden">
                    <img
                      src={photoSrc(pKey, 900)}
                      alt={PHOTOS[pKey].alt}
                      loading="lazy"
                      className="h-full w-full object-cover transition duration-500 group-hover:scale-[1.02]"
                    />
                  </div>
                </Link>
                <div className="space-y-3 p-6 sm:p-7">
                  <p className="text-sm font-semibold text-[var(--c2-forest)]">
                    Best in {bestMonths(city)}{mid ? ` · ~${currencySym(city)}${mid}/day` : ""}
                  </p>
                  <h3 className="c2-display text-2xl font-bold text-[var(--c2-ink)]">
                    <Link href={conceptGuidePath(2, city)} className="hover:text-[var(--c2-forest)]">
                      {city.name}
                    </Link>
                  </h3>
                  <p className="text-base leading-relaxed text-[var(--c2-body)]">{editorialSummary(city)}</p>
                  <Link
                    href={conceptGuidePath(2, city)}
                    className="inline-flex min-h-[44px] items-center text-base font-semibold text-[var(--c2-forest)] underline underline-offset-4"
                  >
                    Read {city.name} guide →
                  </Link>
                </div>
              </article>
            );
          })}
        </div>
      </section>

      {/* Pick a country — calm 2-column grid */}
      <section className="mx-auto max-w-5xl px-5 py-12 sm:px-8">
        <div className="mb-8 max-w-xl space-y-2">
          <h2 className="c2-display text-3xl font-bold text-[var(--c2-ink)]">Pick a country</h2>
          <p className="text-base leading-relaxed text-[var(--c2-muted)]">
            Start at the country level to see which cities pair well on one trip.
          </p>
        </div>

        <div className="grid gap-8 sm:grid-cols-2">
          {countries.map((c) => {
            const pKey = destinationPhotoKey(c.slug);
            return (
              <Link
                key={c.slug}
                href={conceptGuidePath(2, c)}
                className="group overflow-hidden rounded-3xl bg-[var(--c2-surface)] transition hover:shadow-sm"
              >
                <div className="aspect-[16/10] w-full overflow-hidden">
                  <img
                    src={photoSrc(pKey, 760)}
                    alt={PHOTOS[pKey].alt}
                    loading="lazy"
                    className="h-full w-full object-cover transition duration-500 group-hover:scale-[1.02]"
                  />
                </div>
                <div className="space-y-2 p-6">
                  <h3 className="c2-display text-2xl font-bold text-[var(--c2-ink)] group-hover:text-[var(--c2-forest)]">
                    {c.name}
                  </h3>
                  <p className="text-base leading-relaxed text-[var(--c2-body)]">{editorialSummary(c)}</p>
                </div>
              </Link>
            );
          })}
        </div>
      </section>

      {/* Rome vs London feature */}
      <section className="mx-auto max-w-5xl px-5 py-12 sm:px-8">
        <div className="grid gap-8 rounded-3xl bg-[var(--c2-surface)] p-6 md:grid-cols-12 md:items-center sm:p-10">
          <div className="space-y-4 md:col-span-7">
            <h2 className="c2-display text-3xl font-bold text-[var(--c2-ink)]">
              Rome vs. London: which trip fits right now?
            </h2>
            <p className="text-base leading-relaxed text-[var(--c2-body)]">
              Torn between pasta in Trastevere and free museums plus West End theatre? We compare weather, food,
              daily rhythm, and budgets honestly.
            </p>
            <Link
              href={conceptComparePath(2, "rome", "london")}
              className="inline-flex min-h-[48px] items-center rounded-full bg-[var(--c2-forest)] px-6 py-3 text-base font-semibold text-white transition hover:opacity-90"
            >
              Read Rome vs. London →
            </Link>
          </div>
          <div className="grid grid-cols-2 gap-3 md:col-span-5">
            <div className="aspect-[4/3] overflow-hidden rounded-2xl">
              <img src={photoSrc("rome-piazza", 600)} alt={PHOTOS["rome-piazza"].alt} loading="lazy" className="h-full w-full object-cover" />
            </div>
            <div className="aspect-[4/3] overflow-hidden rounded-2xl">
              <img src={photoSrc("london-street", 600)} alt={PHOTOS["london-street"].alt} loading="lazy" className="h-full w-full object-cover" />
            </div>
          </div>
        </div>
      </section>

      {/* One quiet chat invite */}
      <section className="mx-auto max-w-5xl px-5 pt-6 sm:px-8">
        <GuideChatInvite
          concept={2}
          slug="rome"
          name="your trip"
          variant="field"
          heading="Want us to plan this for you?"
          description="Ask a quick question about Rome, Italy, or London — or tell us your dates and let our advisors book hotels and timed tickets."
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
