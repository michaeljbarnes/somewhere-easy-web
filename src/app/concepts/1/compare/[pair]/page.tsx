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
    description: `A friendly, honest guide comparing ${a.name} and ${b.name}: weather, food, neighborhoods, costs, and logistics.`,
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
      <article className="mx-auto max-w-5xl px-4 pt-8 pb-12 sm:px-6">
        <header className="text-center">
          <p className="c1-ui text-[11px] font-semibold uppercase tracking-[0.18em] text-[var(--c1-accent)]">
            Editorial Comparison · Friend-to-Friend
          </p>
          <h1 className="c1-display mt-3 text-5xl font-semibold leading-[1.03] text-[var(--c1-ink)] sm:text-6xl">
            {a.name} vs. {b.name}
          </h1>
          <p className="c1-serif mx-auto mt-4 max-w-2xl text-lg leading-relaxed text-[var(--c1-muted)]">
            {comp.editorsNote}
          </p>
        </header>

        <div className="mt-10 grid gap-5 sm:grid-cols-2">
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

        <section className="mt-12 grid gap-6 border-y border-[var(--c1-rule-strong)] py-8 md:grid-cols-2">
          <div className="md:border-r md:border-[var(--c1-rule)] md:pr-8">
            <p className="c1-ui text-[11px] font-semibold uppercase tracking-[0.16em] text-[var(--c1-accent)]">
              Choose {a.name} if…
            </p>
            <ul className="c1-serif mt-3 space-y-2.5 text-sm leading-relaxed text-[var(--c1-body)]">
              {comp.pickAWhen.map((line) => (
                <li key={line} className="flex gap-2.5">
                  <span className="text-[var(--c1-accent)]" aria-hidden>—</span>
                  <span>{line}</span>
                </li>
              ))}
            </ul>
            <Link
              href={conceptGuidePath(1, a)}
              className="c1-ui mt-5 inline-block text-xs font-medium uppercase tracking-[0.1em] text-[var(--c1-accent)] underline underline-offset-4"
            >
              Read the {a.name} guide →
            </Link>
          </div>

          <div className="border-t border-[var(--c1-rule)] pt-6 md:border-t-0 md:pl-2 md:pt-0">
            <p className="c1-ui text-[11px] font-semibold uppercase tracking-[0.16em] text-[var(--c1-accent)]">
              Choose {b.name} if…
            </p>
            <ul className="c1-serif mt-3 space-y-2.5 text-sm leading-relaxed text-[var(--c1-body)]">
              {comp.pickBWhen.map((line) => (
                <li key={line} className="flex gap-2.5">
                  <span className="text-[var(--c1-accent)]" aria-hidden>—</span>
                  <span>{line}</span>
                </li>
              ))}
            </ul>
            <Link
              href={conceptGuidePath(1, b)}
              className="c1-ui mt-5 inline-block text-xs font-medium uppercase tracking-[0.1em] text-[var(--c1-accent)] underline underline-offset-4"
            >
              Read the {b.name} guide →
            </Link>
          </div>
        </section>

        <div className="mt-14 space-y-14">
          {comp.chapters.map((ch) => (
            <section key={ch.id} className="border-b border-[var(--c1-rule)] pb-12">
              <p className="c1-ui text-[11px] font-semibold uppercase tracking-[0.16em] text-[var(--c1-accent)]">
                {ch.kicker}
              </p>
              <h2 className="c1-display mt-1.5 text-3xl font-semibold text-[var(--c1-ink)] sm:text-4xl">
                {ch.heading}
              </h2>
              <p className="c1-serif mt-3 max-w-3xl text-base leading-relaxed text-[var(--c1-muted)]">
                {ch.intro}
              </p>
              <div className="mt-6 grid gap-6 md:grid-cols-2">
                <div className="border-t border-[var(--c1-rule)] pt-4">
                  <h3 className="c1-ui text-xs font-semibold uppercase tracking-[0.14em] text-[var(--c1-ink)]">
                    {ch.aHeading}
                  </h3>
                  <p className="c1-serif mt-2 text-sm leading-relaxed text-[var(--c1-body)]">{ch.aCopy}</p>
                </div>
                <div className="border-t border-[var(--c1-rule)] pt-4">
                  <h3 className="c1-ui text-xs font-semibold uppercase tracking-[0.14em] text-[var(--c1-ink)]">
                    {ch.bHeading}
                  </h3>
                  <p className="c1-serif mt-2 text-sm leading-relaxed text-[var(--c1-body)]">{ch.bCopy}</p>
                </div>
              </div>
              <p className="c1-serif mt-6 border-l-2 border-[var(--c1-accent)] bg-[var(--c1-surface)] px-4 py-3 text-sm text-[var(--c1-ink)]">
                <strong className="c1-ui mr-1.5 text-[11px] uppercase tracking-[0.12em] text-[var(--c1-accent)]">
                  The short of it:
                </strong>
                {ch.takeaway}
              </p>
            </section>
          ))}
        </div>

        <section className="mt-14">
          <h2 className="c1-display text-3xl font-semibold text-[var(--c1-ink)]">Practical facts side by side</h2>
          <div className="mt-5 overflow-x-auto border-y border-[var(--c1-rule-strong)]">
            <table className="c1-ui w-full border-collapse text-left text-xs">
              <thead>
                <tr className="border-b border-[var(--c1-rule)] text-[10px] uppercase tracking-[0.14em] text-[var(--c1-muted)]">
                  <th className="py-3 pr-4 font-semibold">Detail</th>
                  <th className="py-3 pr-4 font-semibold text-[var(--c1-ink)]">{a.name}</th>
                  <th className="py-3 font-semibold text-[var(--c1-ink)]">{b.name}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--c1-rule)]">
                <tr>
                  <td className="py-3 pr-4 font-medium text-[var(--c1-muted)]">Best months</td>
                  <td className="py-3 pr-4 text-[var(--c1-ink)]">{bestMonths(a)}</td>
                  <td className="py-3 text-[var(--c1-ink)]">{bestMonths(b)}</td>
                </tr>
                <tr>
                  <td className="py-3 pr-4 font-medium text-[var(--c1-muted)]">Typical trip length</td>
                  <td className="py-3 pr-4 text-[var(--c1-ink)]">{a.daysNeeded ?? "3 to 4"} days</td>
                  <td className="py-3 text-[var(--c1-ink)]">{b.daysNeeded ?? "3 to 4"} days</td>
                </tr>
                <tr>
                  <td className="py-3 pr-4 font-medium text-[var(--c1-muted)]">Mid-range daily budget</td>
                  <td className="py-3 pr-4 text-[var(--c1-ink)]">{aMid ? `${currencySym(a)}${aMid} / person` : "—"}</td>
                  <td className="py-3 text-[var(--c1-ink)]">{bMid ? `${currencySym(b)}${bMid} / person` : "—"}</td>
                </tr>
                <tr>
                  <td className="py-3 pr-4 font-medium text-[var(--c1-muted)]">Nonstop flight (JFK)</td>
                  <td className="py-3 pr-4 text-[var(--c1-ink)]">{jfkFlightLabel(a) ?? "Varies"}</td>
                  <td className="py-3 text-[var(--c1-ink)]">{jfkFlightLabel(b) ?? "Varies"}</td>
                </tr>
                <tr>
                  <td className="py-3 pr-4 font-medium text-[var(--c1-muted)]">Reserve ahead</td>
                  <td className="py-3 pr-4 text-[var(--c1-ink)]">
                    {bookAheadPlaces(a).map((p) => p.name).slice(0, 3).join(", ") || "Hotels in peak months"}
                  </td>
                  <td className="py-3 text-[var(--c1-ink)]">
                    {bookAheadPlaces(b).map((p) => p.name).slice(0, 3).join(", ") || "Hotels & UK ETA"}
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </section>

        <section className="mt-14">
          <p className="c1-ui text-[11px] font-semibold uppercase tracking-[0.16em] text-[var(--c1-accent)]">
            Common questions
          </p>
          <h2 className="c1-display mt-1 text-3xl font-semibold text-[var(--c1-ink)]">
            Quick answers before you book
          </h2>
          <dl className="mt-6 divide-y divide-[var(--c1-rule)] border-y border-[var(--c1-rule)]">
            {comp.faqs.map((faq) => (
              <div key={faq.question} className="py-5">
                <dt className="c1-display text-2xl font-semibold text-[var(--c1-ink)]">{faq.question}</dt>
                <dd className="c1-serif mt-2 text-sm leading-relaxed text-[var(--c1-body)]">{faq.answer}</dd>
              </div>
            ))}
          </dl>
        </section>

        <div className="mt-14">
          <GuideChatInvite
            concept={1}
            slug={`${a.slug}-vs-${b.slug}`}
            name={`${a.name} or ${b.name}`}
            variant="editorial"
            eyebrow="Still deciding?"
            heading={`Let us help pick between ${a.name} and ${b.name}`}
            description="Tell us when you can travel and who's coming — we'll help you settle on the right fit and take care of the hotel and ticket bookings."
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
