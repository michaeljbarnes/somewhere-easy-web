import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { bestMonths } from "@/lib/content";
import { C1Layout } from "@/components/concepts/c1/C1Layout";
import { C1Photo } from "@/components/concepts/c1/C1Photo";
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
import { destinationPhotoKey } from "@/components/concepts/photos";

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
    title: `${a.name} vs. ${b.name} — The Sunday Supplement`,
    description: `A friendly, honest comparison of ${a.name} and ${b.name}.`,
  };
}

export default async function Concept1ComparePage({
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
    <C1Layout activeNav="compare">
      <article className="mx-auto max-w-5xl px-5 pt-8 pb-16 sm:px-8">
        <nav aria-label="Breadcrumb" className="c1-ui mb-6 flex items-center gap-2 text-sm text-[var(--c1-muted)]">
          <Link href="/concepts/1" className="inline-flex min-h-[44px] items-center hover:text-[var(--c1-ink)]">
            Home
          </Link>
          <span aria-hidden>/</span>
          <span className="font-medium text-[var(--c1-ink)]">{a.name} vs. {b.name}</span>
        </nav>

        <header className="max-w-3xl space-y-4">
          <h1 className="c1-serif text-4xl font-semibold leading-[1.1] text-[var(--c1-ink)] sm:text-5xl">
            {a.name} vs. {b.name}
          </h1>
          <p className="text-lg leading-relaxed text-[var(--c1-muted)]">{comp.editorsNote}</p>
        </header>

        <div className="mt-10 grid gap-6 sm:grid-cols-2">
          <C1Photo
            photoKey={destinationPhotoKey(a.slug)}
            aspect="aspect-[4/3]"
            width={900}
            loadingMode="eager"
            caption={`${a.name} — best in ${bestMonths(a)}.`}
          />
          <C1Photo
            photoKey={destinationPhotoKey(b.slug)}
            aspect="aspect-[4/3]"
            width={900}
            loadingMode="eager"
            caption={`${b.name} — best in ${bestMonths(b)}.`}
          />
        </div>

        {/* Pick A / Pick B */}
        <section className="mt-14 grid gap-10 border-y border-[var(--c1-rule)] py-10 md:grid-cols-2">
          <div className="space-y-4">
            <h2 className="c1-serif text-2xl font-semibold text-[var(--c1-ink)]">Choose {a.name} if…</h2>
            <ul className="space-y-3 text-base leading-relaxed text-[var(--c1-body)]">
              {comp.pickAWhen.map((line) => (
                <li key={line}>— {line}</li>
              ))}
            </ul>
            <Link
              href={conceptGuidePath(1, a)}
              className="c1-ui inline-flex min-h-[44px] items-center text-sm font-medium text-[var(--c1-accent)] underline underline-offset-4"
            >
              Read the {a.name} guide →
            </Link>
          </div>
          <div className="space-y-4">
            <h2 className="c1-serif text-2xl font-semibold text-[var(--c1-ink)]">Choose {b.name} if…</h2>
            <ul className="space-y-3 text-base leading-relaxed text-[var(--c1-body)]">
              {comp.pickBWhen.map((line) => (
                <li key={line}>— {line}</li>
              ))}
            </ul>
            <Link
              href={conceptGuidePath(1, b)}
              className="c1-ui inline-flex min-h-[44px] items-center text-sm font-medium text-[var(--c1-accent)] underline underline-offset-4"
            >
              Read the {b.name} guide →
            </Link>
          </div>
        </section>

        {/* Conversational chapters — clean, readable single-column flow */}
        <div className="mt-14 max-w-3xl space-y-14">
          {comp.chapters.map((ch) => (
            <section key={ch.id} className="space-y-4 border-b border-[var(--c1-rule)] pb-12">
              <h2 className="c1-serif text-2xl font-semibold text-[var(--c1-ink)] sm:text-3xl">{ch.heading}</h2>
              <p className="text-base leading-relaxed text-[var(--c1-muted)]">{ch.intro}</p>
              <p className="text-base leading-relaxed text-[var(--c1-body)]">
                <strong className="font-semibold text-[var(--c1-ink)]">{ch.aHeading}:</strong> {ch.aCopy}
              </p>
              <p className="text-base leading-relaxed text-[var(--c1-body)]">
                <strong className="font-semibold text-[var(--c1-ink)]">{ch.bHeading}:</strong> {ch.bCopy}
              </p>
              <p className="pt-1 text-base leading-relaxed text-[var(--c1-ink)]">
                <strong className="c1-ui text-sm font-semibold text-[var(--c1-accent)]">Bottom line: </strong>
                {ch.takeaway}
              </p>
            </section>
          ))}

          {/* Simple side-by-side practical list (mobile friendly, zero table overflow) */}
          <section className="space-y-6">
            <h2 className="c1-serif text-2xl font-semibold text-[var(--c1-ink)] sm:text-3xl">
              Practical facts side by side
            </h2>
            <dl className="divide-y divide-[var(--c1-rule)] border-y border-[var(--c1-rule)]">
              {[
                ["Best months", bestMonths(a), bestMonths(b)],
                ["Typical stay", `${a.daysNeeded ?? "3 to 4"} days`, `${b.daysNeeded ?? "3 to 4"} days`],
                ["Mid daily budget", aMid ? `${currencySym(a)}${aMid}/day` : "—", bMid ? `${currencySym(b)}${bMid}/day` : "—"],
                ["Flight (JFK)", jfkFlightLabel(a) ?? "Varies", jfkFlightLabel(b) ?? "Varies"],
                [
                  "Reserve ahead",
                  bookAheadPlaces(a).map((p) => p.name).slice(0, 2).join(", ") || "Peak hotels",
                  bookAheadPlaces(b).map((p) => p.name).slice(0, 2).join(", ") || "UK ETA & hotels",
                ],
              ].map(([label, aVal, bVal]) => (
                <div key={label} className="grid gap-2 py-4 sm:grid-cols-3 sm:gap-6">
                  <dt className="c1-ui text-sm font-semibold text-[var(--c1-ink)]">{label}</dt>
                  <dd className="text-base text-[var(--c1-body)]">
                    <span className="c1-ui font-medium text-[var(--c1-muted)]">{a.name}: </span>{aVal}
                  </dd>
                  <dd className="text-base text-[var(--c1-body)]">
                    <span className="c1-ui font-medium text-[var(--c1-muted)]">{b.name}: </span>{bVal}
                  </dd>
                </div>
              ))}
            </dl>
          </section>

          {/* FAQs */}
          <section className="space-y-6">
            <h2 className="c1-serif text-2xl font-semibold text-[var(--c1-ink)] sm:text-3xl">Common questions</h2>
            <div className="divide-y divide-[var(--c1-rule)] border-y border-[var(--c1-rule)]">
              {comp.faqs.map((faq) => (
                <details key={faq.question} className="group py-4">
                  <summary className="c1-serif flex min-h-[44px] cursor-pointer list-none items-center justify-between gap-4 text-lg font-semibold text-[var(--c1-ink)]">
                    <span>{faq.question}</span>
                    <span className="c1-ui text-lg text-[var(--c1-accent)] transition group-open:rotate-45">+</span>
                  </summary>
                  <p className="mt-2 pb-2 text-base leading-relaxed text-[var(--c1-body)]">{faq.answer}</p>
                </details>
              ))}
            </div>
          </section>
        </div>

        <div className="mt-16">
          <GuideChatInvite
            concept={1}
            slug={`${a.slug}-vs-${b.slug}`}
            name={`${a.name} or ${b.name}`}
            variant="editorial"
            heading={`Still deciding between ${a.name} and ${b.name}?`}
            description="Tell us your travel month and who's coming — we'll help you choose and take care of the bookings."
            ctaLabel={`Chat about ${a.name} vs. ${b.name}`}
            starters={[
              `Help us choose between ${a.name} and ${b.name} for an October trip`,
              `Can we combine ${a.name} and ${b.name} into a 9-day itinerary?`,
            ]}
          />
        </div>
      </article>
    </C1Layout>
  );
}
