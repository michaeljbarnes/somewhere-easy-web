import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { bestMonths } from "@/lib/content";
import { C3Layout } from "@/components/concepts/c3/C3Layout";
import { GuideChatInvite } from "@/components/concepts/GuideChatModal";
import {
  bookAheadPlaces,
  buildConceptCompareStaticParams,
  buildEditorialComparison,
  conceptGuidePath,
  currencySym,
  jfkFlightLabel,
  midDailyTotal,
  resolveComparePair,
} from "@/components/concepts/guideHelpers";
import { destinationPhotoKey, PHOTOS, photoSrc } from "@/components/concepts/photos";

export function generateStaticParams() {
  return buildConceptCompareStaticParams();
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ pair: string }>;
}): Promise<Metadata> {
  const { pair } = await params;
  const resolved = resolveComparePair(pair);
  if (!resolved) return { title: "Comparison not found" };
  const [a, b] = resolved;
  return {
    title: `${a.name} vs. ${b.name} — The Postcard & Friend`,
    description: `An honest, photo-led comparison of ${a.name} and ${b.name} with no scorecards.`,
  };
}

export default async function Concept3ComparePage({
  params,
}: {
  params: Promise<{ pair: string }>;
}) {
  const { pair } = await params;
  const resolved = resolveComparePair(pair);
  if (!resolved) notFound();

  const [a, b] = resolved;
  const comp = buildEditorialComparison(a, b);
  const aMid = midDailyTotal(a);
  const bMid = midDailyTotal(b);

  return (
    <C3Layout activeNav="compare" darkHeader="dark">
      {/* Split Cinematic Full-Bleed Postcard Banner */}
      <section className="bg-[var(--c3-dark)] text-white">
        <div className="grid sm:grid-cols-2">
          <div className="relative aspect-[16/10] w-full overflow-hidden sm:aspect-[16/11]">
            <img
              src={photoSrc(destinationPhotoKey(a.slug), 1000)}
              alt={PHOTOS[destinationPhotoKey(a.slug)].alt}
              loading="eager"
              className="h-full w-full object-cover opacity-80"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[var(--c3-dark)] via-transparent to-transparent" />
            <span className="absolute bottom-4 left-4 text-xs font-semibold uppercase tracking-[0.2em] text-white">
              {a.name} · Best {bestMonths(a)}
            </span>
          </div>
          <div className="relative aspect-[16/10] w-full overflow-hidden sm:aspect-[16/11]">
            <img
              src={photoSrc(destinationPhotoKey(b.slug), 1000)}
              alt={PHOTOS[destinationPhotoKey(b.slug)].alt}
              loading="eager"
              className="h-full w-full object-cover opacity-80"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[var(--c3-dark)] via-transparent to-transparent" />
            <span className="absolute bottom-4 left-4 text-xs font-semibold uppercase tracking-[0.2em] text-white">
              {b.name} · Best {bestMonths(b)}
            </span>
          </div>
        </div>

        <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6 sm:py-12">
          <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-white/60">
            Head-to-Head · Insider Comparison
          </p>
          <h1 className="mt-2 text-4xl font-bold leading-[1.05] tracking-tight text-white sm:text-6xl">
            {a.name} vs. {b.name}
          </h1>
          <p className="mt-3 max-w-2xl text-base leading-relaxed text-white/80 sm:text-lg">
            {comp.subtitle}
          </p>
        </div>
      </section>

      <article className="mx-auto max-w-5xl space-y-14 px-4 py-12 sm:px-6">
        {/* Celebrity Cruises / Fora personal Author's Note */}
        <section className="border-l-2 border-[var(--c3-accent)] bg-[var(--c3-tint)] p-6 sm:p-8">
          <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[var(--c3-accent)]">
            Author&apos;s Note
          </p>
          <p className="c3-quote mt-2 text-xl leading-relaxed text-[var(--c3-ink)] sm:text-2xl">
            “{comp.editorsNote}”
          </p>
        </section>

        {/* Choose your mood */}
        <section className="grid gap-6 md:grid-cols-2">
          <div className="border border-[var(--c3-border)] bg-[var(--c3-surface)] p-6">
            <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[var(--c3-accent)]">
              Choose {a.name} if…
            </p>
            <ul className="mt-4 space-y-3 text-sm leading-relaxed text-[var(--c3-ink)]">
              {comp.pickAWhen.map((line) => (
                <li key={line}>• {line}</li>
              ))}
            </ul>
            <Link
              href={conceptGuidePath(3, a)}
              className="mt-5 inline-block text-xs font-semibold uppercase tracking-[0.16em] text-[var(--c3-accent)] underline underline-offset-4"
            >
              Read the {a.name} guide →
            </Link>
          </div>
          <div className="border border-[var(--c3-border)] bg-[var(--c3-surface)] p-6">
            <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[var(--c3-ink)]">
              Choose {b.name} if…
            </p>
            <ul className="mt-4 space-y-3 text-sm leading-relaxed text-[var(--c3-ink)]">
              {comp.pickBWhen.map((line) => (
                <li key={line}>• {line}</li>
              ))}
            </ul>
            <Link
              href={conceptGuidePath(3, b)}
              className="mt-5 inline-block text-xs font-semibold uppercase tracking-[0.16em] text-[var(--c3-ink)] underline underline-offset-4"
            >
              Read the {b.name} guide →
            </Link>
          </div>
        </section>

        {/* Five numbered head-to-head essays */}
        <div className="space-y-12">
          {comp.chapters.map((ch) => (
            <section key={ch.id} className="border-t border-[var(--c3-border)] pt-8">
              <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[var(--c3-accent)]">
                {ch.kicker}
              </p>
              <h2 className="mt-1 text-2xl font-bold tracking-tight text-[var(--c3-ink)] sm:text-3xl">
                {ch.heading}
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-[var(--c3-muted)]">{ch.intro}</p>
              <div className="mt-6 grid gap-6 md:grid-cols-2">
                <div>
                  <h3 className="text-base font-bold text-[var(--c3-ink)]">{ch.aHeading}</h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-[var(--c3-ink)]/90">{ch.aCopy}</p>
                </div>
                <div>
                  <h3 className="text-base font-bold text-[var(--c3-ink)]">{ch.bHeading}</h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-[var(--c3-ink)]/90">{ch.bCopy}</p>
                </div>
              </div>
              <p className="mt-5 border-l-2 border-[var(--c3-accent)] pl-4 text-sm text-[var(--c3-ink)]">
                <strong className="mr-1.5 text-[11px] uppercase tracking-[0.16em] text-[var(--c3-accent)]">
                  Our take:
                </strong>
                {ch.takeaway}
              </p>
            </section>
          ))}
        </div>

        {/* Side-by-side practical comparison (clean typography, no score tally) */}
        <section className="bg-[var(--c3-dark)] p-6 text-white sm:p-8">
          <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-white/55">Side by Side</p>
          <h2 className="mt-1 text-2xl font-bold text-white">Practical facts</h2>
          <div className="mt-6 divide-y divide-white/10 text-sm">
            {[
              ["Best months", bestMonths(a), bestMonths(b)],
              ["Suggested stay", `${a.daysNeeded ?? "3 to 4"} days`, `${b.daysNeeded ?? "3 to 4"} days`],
              [
                "Mid daily budget",
                aMid ? `${currencySym(a)}${aMid}/day` : "—",
                bMid ? `${currencySym(b)}${bMid}/day` : "—",
              ],
              ["Flight (JFK)", jfkFlightLabel(a) ?? "Varies", jfkFlightLabel(b) ?? "Varies"],
              [
                "Book ahead",
                bookAheadPlaces(a).map((p) => p.name).slice(0, 2).join(", ") || "Peak hotels",
                bookAheadPlaces(b).map((p) => p.name).slice(0, 2).join(", ") || "UK ETA & hotels",
              ],
            ].map(([label, aVal, bVal]) => (
              <div key={label} className="grid gap-2 py-3.5 sm:grid-cols-3">
                <span className="text-[11px] font-semibold uppercase tracking-[0.16em] text-white/55">{label}</span>
                <span className="text-white/90"><strong className="sm:hidden">{a.name}: </strong>{aVal}</span>
                <span className="text-white/90"><strong className="sm:hidden">{b.name}: </strong>{bVal}</span>
              </div>
            ))}
          </div>
        </section>

        {/* FAQs */}
        <section className="space-y-4">
          <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[var(--c3-accent)]">
            Frequently Asked
          </p>
          <h2 className="text-3xl font-bold tracking-tight text-[var(--c3-ink)]">Quick questions</h2>
          <div className="divide-y divide-[var(--c3-border)] border-y border-[var(--c3-border)]">
            {comp.faqs.map((faq) => (
              <details key={faq.question} className="group py-4">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-base font-bold text-[var(--c3-ink)]">
                  <span>{faq.question}</span>
                  <span className="text-sm text-[var(--c3-accent)] transition group-open:rotate-45">+</span>
                </summary>
                <p className="mt-2.5 text-sm leading-relaxed text-[var(--c3-muted)]">{faq.answer}</p>
              </details>
            ))}
          </div>
        </section>

        <GuideChatInvite
          concept={3}
          slug={`${a.slug}-vs-${b.slug}`}
          name={`${a.name} vs. ${b.name}`}
          variant="postcard"
          eyebrow="Quiet trip planning · Optional"
          heading={`Still deciding between ${a.name} and ${b.name}?`}
          description="Tell us when you want to travel and what kind of days you love — we'll help you choose and can handle the hotel and ticket bookings."
          ctaLabel={`Chat about ${a.name} vs. ${b.name}`}
          starters={[
            `We have 6 nights in spring — ${a.name} or ${b.name}?`,
            `How would you combine ${a.name} and ${b.name} into one trip?`,
          ]}
        />
      </article>
    </C3Layout>
  );
}
