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
  description: "Photo-led destination guides paired with honest, friend-who's-been recommendations and quiet trip booking.",
};

export default function Concept3Home() {
  const rome = getDestination("rome")!;
  const london = getDestination("london")!;
  const italy = getDestination("italy")!;
  const countries = destinations.filter((d) => d.level === "country");
  const fullCities = destinations.filter((d) => isFullGuide(d));

  const lovingNow = [
    {
      photoKey: "rome-trastevere" as const,
      eyebrow: "Rome · Neighborhood",
      title: "Golden hour in Trastevere before the dinner rush",
      caption: "Stay west of the river for ivy-draped lanes and late-night gelato walks.",
      href: conceptGuidePath(3, rome, "where-to-stay"),
    },
    {
      photoKey: "rome-pasta" as const,
      eyebrow: "Rome · Food & Drink",
      title: "Four pastas worth crossing town for",
      caption: "Skip the picture menus by the Pantheon; reserve two blocks off the square.",
      href: conceptGuidePath(3, rome, "food"),
    },
    {
      photoKey: "london-museum" as const,
      eyebrow: "London · Culture",
      title: "World-class museums that cost nothing to walk into",
      caption: "From the British Museum to Tate Modern, rainy afternoons sort themselves out.",
      href: conceptGuidePath(3, london, "things-to-do"),
    },
  ];

  return (
    <C3Layout activeNav="home" darkHeader="dark">
      {/* Black Tomato full-bleed cinematic hero */}
      <section className="relative overflow-hidden bg-[var(--c3-dark)] text-white">
        <div className="relative min-h-[460px] w-full sm:min-h-[540px]">
          <img
            src={photoSrc("rome-hero", 1600)}
            alt={PHOTOS["rome-hero"].alt}
            loading="eager"
            className="absolute inset-0 h-full w-full object-cover opacity-75"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[var(--c3-dark)] via-[var(--c3-dark)]/45 to-[var(--c3-dark)]/20" />

          <div className="relative mx-auto flex min-h-[460px] max-w-6xl flex-col justify-end px-4 py-12 sm:min-h-[540px] sm:px-6 sm:py-16">
            <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-white/75">
              Curated Destination Guides · Rome, Italy &amp; Beyond
            </p>
            <h1 className="mt-3 max-w-3xl text-4xl font-bold leading-[1.04] tracking-tight text-white sm:text-6xl">
              Your insider guide to getting somewhere wonderful — minus the noise.
            </h1>
            <p className="mt-4 max-w-xl text-base leading-relaxed text-white/85 sm:text-lg">
              Honest, photo-rich city guides written by friends who&apos;ve been — with quiet, human trip booking
              whenever you&apos;d rather hand off the logistics.
            </p>
            <div className="mt-7 flex flex-wrap gap-3">
              <Link
                href={conceptGuidePath(3, rome)}
                className="bg-white px-6 py-3 text-xs font-semibold uppercase tracking-[0.16em] text-[var(--c3-dark)] transition hover:bg-white/90"
              >
                Read the Rome guide →
              </Link>
              <Link
                href={conceptGuidePath(3, italy)}
                className="border border-white/40 px-6 py-3 text-xs font-semibold uppercase tracking-[0.16em] text-white transition hover:border-white"
              >
                Explore Italy
              </Link>
            </div>
            <p className="mt-6 text-[11px] text-white/55">
              Rome, Italy · Photo by {PHOTOS["rome-hero"].author} on Unsplash
            </p>
          </div>
        </div>
      </section>

      {/* Indagare-style separation: Curated Guides first */}
      <section className="mx-auto max-w-6xl px-4 py-14 sm:px-6">
        <div className="mb-8 flex flex-wrap items-end justify-between gap-4 border-b border-[var(--c3-border)] pb-4">
          <div>
            <span className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[var(--c3-accent)]">
              01 · Curated Guides
            </span>
            <h2 className="mt-1 text-3xl font-bold tracking-tight text-[var(--c3-ink)]">
              City guides with a point of view
            </h2>
          </div>
          <Link
            href={conceptGuidePath(3, italy)}
            className="text-xs font-semibold uppercase tracking-[0.16em] text-[var(--c3-accent)] hover:underline underline-offset-4"
          >
            Browse Italy →
          </Link>
        </div>

        <div className="grid gap-8 md:grid-cols-2">
          {fullCities.map((city, idx) => {
            const pKey = destinationPhotoKey(city.slug);
            const mid = midDailyTotal(city);
            return (
              <article key={city.slug} className="group flex flex-col">
                <Link href={conceptGuidePath(3, city)} className="block">
                  <div className="relative aspect-[16/10] w-full overflow-hidden bg-[var(--c3-dark)]">
                    <img
                      src={photoSrc(pKey, 1000)}
                      alt={PHOTOS[pKey].alt}
                      loading="lazy"
                      className="h-full w-full object-cover transition duration-700 group-hover:scale-[1.03]"
                    />
                    <span className="absolute top-3 left-3 bg-[var(--c3-dark)]/85 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.18em] text-white">
                      0{idx + 1} · Full Guide
                    </span>
                  </div>
                </Link>
                <div className="mt-4 flex flex-wrap items-baseline justify-between gap-2">
                  <h3 className="text-3xl font-bold tracking-tight text-[var(--c3-ink)]">
                    <Link href={conceptGuidePath(3, city)} className="hover:text-[var(--c3-accent)]">
                      {city.name}
                    </Link>
                  </h3>
                  <span className="text-xs uppercase tracking-[0.14em] text-[var(--c3-muted)]">
                    Best: {bestMonths(city)} · {mid ? `~${currencySym(city)}${mid}/day` : ""}
                  </span>
                </div>
                <p className="mt-2 text-sm leading-relaxed text-[var(--c3-muted)]">{editorialSummary(city)}</p>
                <div className="mt-4 flex flex-wrap gap-3 text-xs font-semibold uppercase tracking-[0.14em]">
                  <Link href={conceptGuidePath(3, city)} className="text-[var(--c3-accent)] hover:underline underline-offset-4">
                    Overview
                  </Link>
                  <Link href={conceptGuidePath(3, city, "where-to-stay")} className="text-[var(--c3-ink)] hover:text-[var(--c3-accent)]">
                    Stay
                  </Link>
                  <Link href={conceptGuidePath(3, city, "things-to-do")} className="text-[var(--c3-ink)] hover:text-[var(--c3-accent)]">
                    Do
                  </Link>
                  <Link href={conceptGuidePath(3, city, "food")} className="text-[var(--c3-ink)] hover:text-[var(--c3-accent)]">
                    Eat
                  </Link>
                  <Link href={conceptGuidePath(3, city, "when-to-go")} className="text-[var(--c3-ink)] hover:text-[var(--c3-accent)]">
                    When to go
                  </Link>
                </div>
              </article>
            );
          })}
        </div>
      </section>

      {/* Kinfolk + Indagare "What We're Loving Right Now" warm photo strip on obsidian band */}
      <section className="bg-[var(--c3-dark)] py-14 text-white">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="mb-8 flex flex-wrap items-end justify-between gap-3 border-b border-white/15 pb-4">
            <div>
              <span className="text-[11px] font-semibold uppercase tracking-[0.22em] text-white/55">
                02 · What We&apos;re Loving Right Now
              </span>
              <h2 className="mt-1 text-3xl font-bold tracking-tight text-white">Postcards from the notebook</h2>
            </div>
          </div>

          <div className="grid gap-8 md:grid-cols-3">
            {lovingNow.map((card) => (
              <Link key={card.title} href={card.href} className="group block">
                <div className="aspect-[4/5] w-full overflow-hidden">
                  <img
                    src={photoSrc(card.photoKey, 760)}
                    alt={PHOTOS[card.photoKey].alt}
                    loading="lazy"
                    className="h-full w-full object-cover transition duration-700 group-hover:scale-[1.03]"
                  />
                </div>
                <p className="mt-3 text-[11px] font-semibold uppercase tracking-[0.18em] text-white/55">
                  {card.eyebrow}
                </p>
                <h3 className="mt-1 text-xl font-bold leading-snug text-white group-hover:underline underline-offset-4">
                  {card.title}
                </h3>
                <p className="mt-1.5 text-sm leading-relaxed text-white/70">{card.caption}</p>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Countries strip + Head-to-head Comparison */}
      <section className="mx-auto max-w-6xl px-4 py-14 sm:px-6">
        <div className="mb-6 border-b border-[var(--c3-border)] pb-3">
          <span className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[var(--c3-accent)]">
            03 · By Country
          </span>
          <h2 className="mt-1 text-2xl font-bold tracking-tight text-[var(--c3-ink)]">Start with a destination hub</h2>
        </div>

        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {countries.map((c) => {
            const pKey = destinationPhotoKey(c.slug);
            return (
              <Link key={c.slug} href={conceptGuidePath(3, c)} className="group block">
                <div className="relative aspect-[4/3] w-full overflow-hidden bg-[var(--c3-dark)]">
                  <img
                    src={photoSrc(pKey, 680)}
                    alt={PHOTOS[pKey].alt}
                    loading="lazy"
                    className="h-full w-full object-cover transition duration-500 group-hover:scale-[1.04]"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/65 via-transparent to-transparent" />
                  <span className="absolute bottom-3 left-3 text-xl font-bold text-white">{c.name}</span>
                </div>
                <p className="mt-2 text-xs leading-relaxed text-[var(--c3-muted)]">{editorialSummary(c)}</p>
              </Link>
            );
          })}
        </div>

        {/* Comparison editorial band */}
        <div className="mt-14 grid gap-8 border-t border-[var(--c3-border)] pt-12 md:grid-cols-12 md:items-center">
          <div className="md:col-span-6">
            <span className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[var(--c3-accent)]">
              04 · Head-to-Head
            </span>
            <h2 className="mt-2 text-3xl font-bold tracking-tight text-[var(--c3-ink)] sm:text-4xl">
              Rome vs. London: an honest friend&apos;s take
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-[var(--c3-muted)] sm:text-base">
              Two iconic European capitals that couldn&apos;t feel more different once you step off the plane. We walk
              through weather, food, rhythm, budgets, and family travel without turning your trip into a math problem.
            </p>
            <Link
              href={conceptComparePath(3, "rome", "london")}
              className="mt-5 inline-block border-b-2 border-[var(--c3-accent)] pb-1 text-xs font-semibold uppercase tracking-[0.16em] text-[var(--c3-ink)] hover:text-[var(--c3-accent)]"
            >
              Read the comparison →
            </Link>
          </div>
          <div className="grid grid-cols-2 gap-3 md:col-span-6">
            <div className="relative aspect-[4/3] overflow-hidden">
              <img src={photoSrc("rome-piazza", 640)} alt={PHOTOS["rome-piazza"].alt} loading="lazy" className="h-full w-full object-cover" />
              <span className="absolute bottom-2 left-2 bg-[var(--c3-dark)]/80 px-2 py-0.5 text-[11px] font-semibold text-white">
                Rome
              </span>
            </div>
            <div className="relative aspect-[4/3] overflow-hidden">
              <img src={photoSrc("london-bridge", 640)} alt={PHOTOS["london-bridge"].alt} loading="lazy" className="h-full w-full object-cover" />
              <span className="absolute bottom-2 left-2 bg-[var(--c3-dark)]/80 px-2 py-0.5 text-[11px] font-semibold text-white">
                London
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* Quiet Trip Planning Offer (Indagare / Black Tomato second layer) */}
      <section className="mx-auto max-w-6xl px-4 sm:px-6">
        <GuideChatInvite
          concept={3}
          slug="rome"
          name="your next trip"
          variant="postcard"
          eyebrow="Quiet trip planning · Optional"
          heading="Love the guides, hate juggling hotel tabs and ticket queues?"
          description="Read freely for as long as you want. Whenever you'd rather hand off the bookings, chat with us and our advisors will line up rooms, transfers, and timed entry."
          ctaLabel="Talk to an advisor"
          starters={[
            "We have 4 days in Rome in October — which neighborhood should we pick?",
            "Should we choose Rome or London for a first Europe trip?",
          ]}
        />
      </section>
    </C3Layout>
  );
}
