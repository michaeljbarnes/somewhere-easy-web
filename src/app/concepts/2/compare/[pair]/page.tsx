import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { bestMonths } from "@/lib/content";
import { C2Layout } from "@/components/concepts/c2/C2Layout";
import { C2PhotoFrame } from "@/components/concepts/c2/C2Illustration";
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
    title: `${a.name} vs. ${b.name} — The Field Guide`,
    description: `A warm, friendly comparison of ${a.name} and ${b.name}.`,
  };
}

export default async function Concept2ComparePage({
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
    <C2Layout activeNav="compare">
      <article className="mx-auto max-w-5xl space-y-12 px-5 pt-8 pb-16 sm:px-8">
        <nav aria-label="Breadcrumb" className="flex items-center gap-2 text-sm text-[var(--c2-muted)]">
          <Link href="/concepts/2" className="inline-flex min-h-[44px] items-center hover:text-[var(--c2-forest)]">
            Home
          </Link>
          <span aria-hidden>/</span>
          <span className="font-semibold text-[var(--c2-ink)]">{a.name} vs. {b.name}</span>
        </nav>

        <header className="max-w-3xl space-y-4">
          <h1 className="c2-display text-4xl font-bold leading-[1.08] text-[var(--c2-ink)] sm:text-5xl">
            {a.name} vs. {b.name}
          </h1>
          <p className="text-lg leading-relaxed text-[var(--c2-body)]">{comp.editorsNote}</p>
        </header>

        <div className="grid gap-6 sm:grid-cols-2">
          <C2PhotoFrame
            photoKey={destinationPhotoKey(a.slug)}
            aspect="aspect-[4/3]"
            width={880}
            loadingMode="eager"
            caption={`${a.name} — best in ${bestMonths(a)}.`}
          />
          <C2PhotoFrame
            photoKey={destinationPhotoKey(b.slug)}
            aspect="aspect-[4/3]"
            width={880}
            loadingMode="eager"
            caption={`${b.name} — best in ${bestMonths(b)}.`}
          />
        </div>

        <section className="grid gap-6 md:grid-cols-2">
          <div className="space-y-4 rounded-3xl bg-[var(--c2-surface)] p-6 sm:p-8">
            <h2 className="c2-display text-2xl font-bold text-[var(--c2-ink)]">Go with {a.name} if…</h2>
            <ul className="space-y-3 text-base leading-relaxed text-[var(--c2-body)]">
              {comp.pickAWhen.map((line) => (
                <li key={line} className="flex gap-3">
                  <span className="mt-2 inline-block h-2 w-2 shrink-0 rounded-full bg-[var(--c2-forest)]" />
                  <span>{line}</span>
                </li>
              ))}
            </ul>
            <Link
              href={conceptGuidePath(2, a)}
              className="inline-flex min-h-[44px] items-center text-base font-semibold text-[var(--c2-forest)] underline underline-offset-4"
            >
              Read the {a.name} guide →
            </Link>
          </div>

          <div className="space-y-4 rounded-3xl bg-[var(--c2-surface)] p-6 sm:p-8">
            <h2 className="c2-display text-2xl font-bold text-[var(--c2-ink)]">Go with {b.name} if…</h2>
            <ul className="space-y-3 text-base leading-relaxed text-[var(--c2-body)]">
              {comp.pickBWhen.map((line) => (
                <li key={line} className="flex gap-3">
                  <span className="mt-2 inline-block h-2 w-2 shrink-0 rounded-full bg-[var(--c2-forest)]" />
                  <span>{line}</span>
                </li>
              ))}
            </ul>
            <Link
              href={conceptGuidePath(2, b)}
              className="inline-flex min-h-[44px] items-center text-base font-semibold text-[var(--c2-forest)] underline underline-offset-4"
            >
              Read the {b.name} guide →
            </Link>
          </div>
        </section>

        <div className="max-w-3xl space-y-8">
          {comp.chapters.map((ch) => (
            <section key={ch.id} className="space-y-4 rounded-3xl bg-[var(--c2-surface)] p-6 sm:p-8">
              <h2 className="c2-display text-2xl font-bold text-[var(--c2-ink)]">{ch.heading}</h2>
              <p className="text-base leading-relaxed text-[var(--c2-muted)]">{ch.intro}</p>
              <p className="text-base leading-relaxed text-[var(--c2-body)]">
                <strong className="text-[var(--c2-ink)]">{ch.aHeading}:</strong> {ch.aCopy}
              </p>
              <p className="text-base leading-relaxed text-[var(--c2-body)]">
                <strong className="text-[var(--c2-ink)]">{ch.bHeading}:</strong> {ch.bCopy}
              </p>
              <p className="border-t border-[var(--c2-border)] pt-3 text-base leading-relaxed text-[var(--c2-ink)]">
                <strong className="text-[var(--c2-forest)]">Takeaway: </strong>
                {ch.takeaway}
              </p>
            </section>
          ))}

          <section className="space-y-4 rounded-3xl bg-[var(--c2-surface)] p-6 sm:p-8">
            <h2 className="c2-display text-2xl font-bold text-[var(--c2-ink)]">Quick facts side by side</h2>
            <dl className="divide-y divide-[var(--c2-border)]">
              {[
                ["Best months", bestMonths(a), bestMonths(b)],
                ["Suggested stay", `${a.daysNeeded ?? "3 to 4"} days`, `${b.daysNeeded ?? "3 to 4"} days`],
                ["Mid daily budget", aMid ? `${currencySym(a)}${aMid}/day` : "—", bMid ? `${currencySym(b)}${bMid}/day` : "—"],
                ["Flight (JFK)", jfkFlightLabel(a) ?? "Varies", jfkFlightLabel(b) ?? "Varies"],
                [
                  "Reserve ahead",
                  bookAheadPlaces(a).map((p) => p.name).slice(0, 2).join(", ") || "Peak hotels",
                  bookAheadPlaces(b).map((p) => p.name).slice(0, 2).join(", ") || "UK ETA & hotels",
                ],
              ].map(([label, aVal, bVal]) => (
                <div key={label} className="grid gap-2 py-4 sm:grid-cols-3 sm:gap-4">
                  <dt className="text-sm font-semibold text-[var(--c2-forest)]">{label}</dt>
                  <dd className="text-base text-[var(--c2-body)]">
                    <span className="font-medium text-[var(--c2-muted)]">{a.name}: </span>{aVal}
                  </dd>
                  <dd className="text-base text-[var(--c2-body)]">
                    <span className="font-medium text-[var(--c2-muted)]">{b.name}: </span>{bVal}
                  </dd>
                </div>
              ))}
            </dl>
          </section>

          <section className="space-y-4">
            <h2 className="c2-display text-3xl font-bold text-[var(--c2-ink)]">Quick answers</h2>
            <div className="space-y-3">
              {comp.faqs.map((faq) => (
                <details key={faq.question} className="group rounded-3xl bg-[var(--c2-surface)] p-6">
                  <summary className="c2-display flex min-h-[44px] cursor-pointer list-none items-center justify-between gap-4 text-lg font-bold text-[var(--c2-ink)]">
                    <span>{faq.question}</span>
                    <span className="shrink-0 text-lg text-[var(--c2-forest)] transition group-open:rotate-45">+</span>
                  </summary>
                  <p className="mt-3 text-base leading-relaxed text-[var(--c2-body)]">{faq.answer}</p>
                </details>
              ))}
            </div>
          </section>
        </div>

        <GuideChatInvite
          concept={2}
          slug={`${a.slug}-vs-${b.slug}`}
          name={`${a.name} vs. ${b.name}`}
          variant="field"
          heading={`Still torn between ${a.name} and ${b.name}?`}
          description="Tell us your travel month and who's coming — we'll help you choose and handle hotel and ticket bookings whenever you're ready."
          ctaLabel={`Chat about ${a.name} vs. ${b.name}`}
          starters={[
            `Which works better with kids in summer: ${a.name} or ${b.name}?`,
            `Sketch a 10-day trip combining ${a.name} and ${b.name}`,
          ]}
        />
      </article>
    </C2Layout>
  );
}
