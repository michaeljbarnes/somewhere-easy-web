import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { bestMonths } from "@/lib/content";
import { C2Layout } from "@/components/concepts/c2/C2Layout";
import { C2PhotoFrame, C2Stamp } from "@/components/concepts/c2/C2Illustration";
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
    description: `A friendly, story-led comparison of ${a.name} and ${b.name} for US travelers.`,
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
      <article className="mx-auto max-w-5xl space-y-10 px-4 pt-8 pb-12 sm:px-6">
        <header className="space-y-4">
          <C2Stamp label="Friendly Matchup" sub="Two great trips, compared honestly" />
          <h1 className="c2-display text-4xl font-extrabold leading-[1.05] text-[var(--c2-ink)] sm:text-6xl">
            {a.name} vs. {b.name}: which trip fits you right now?
          </h1>
          <p className="max-w-3xl text-base leading-relaxed text-[var(--c2-muted)] sm:text-lg">
            {comp.editorsNote}
          </p>
        </header>

        {/* Side-by-side postcard photography */}
        <div className="grid gap-5 sm:grid-cols-2">
          <C2PhotoFrame
            photoKey={destinationPhotoKey(a.slug)}
            aspect="aspect-[4/3]"
            width={880}
            loadingMode="eager"
            stampLabel={`${a.name} · Best ${bestMonths(a)}`}
          />
          <C2PhotoFrame
            photoKey={destinationPhotoKey(b.slug)}
            aspect="aspect-[4/3]"
            width={880}
            loadingMode="eager"
            stampLabel={`${b.name} · Best ${bestMonths(b)}`}
          />
        </div>

        {/* Pick A / Pick B cards */}
        <section className="grid gap-5 md:grid-cols-2">
          <div className="rounded-3xl border border-[var(--c2-border)] bg-[var(--c2-sun-soft)] p-6">
            <span className="c2-mono text-[11px] font-semibold uppercase tracking-wider text-[var(--c2-sun-deep)]">
              Go with {a.name} if…
            </span>
            <ul className="mt-3 space-y-2.5 text-sm leading-relaxed text-[var(--c2-ink)]">
              {comp.pickAWhen.map((line) => (
                <li key={line} className="flex items-start gap-2.5">
                  <span className="mt-1.5 inline-block h-2 w-2 shrink-0 rounded-full bg-[var(--c2-forest)]" />
                  <span>{line}</span>
                </li>
              ))}
            </ul>
            <Link
              href={conceptGuidePath(2, a)}
              className="mt-5 inline-block rounded-full bg-[var(--c2-forest)] px-4 py-2 text-xs font-semibold text-white"
            >
              Read the {a.name} field guide →
            </Link>
          </div>

          <div className="rounded-3xl border border-[var(--c2-border)] bg-[var(--c2-sky)] p-6">
            <span className="c2-mono text-[11px] font-semibold uppercase tracking-wider text-[var(--c2-sky-ink)]">
              Go with {b.name} if…
            </span>
            <ul className="mt-3 space-y-2.5 text-sm leading-relaxed text-[var(--c2-ink)]">
              {comp.pickBWhen.map((line) => (
                <li key={line} className="flex items-start gap-2.5">
                  <span className="mt-1.5 inline-block h-2 w-2 shrink-0 rounded-full bg-[var(--c2-sky-ink)]" />
                  <span>{line}</span>
                </li>
              ))}
            </ul>
            <Link
              href={conceptGuidePath(2, b)}
              className="mt-5 inline-block rounded-full bg-[var(--c2-ink)] px-4 py-2 text-xs font-semibold text-white"
            >
              Read the {b.name} field guide →
            </Link>
          </div>
        </section>

        {/* Conversational head-to-head chapters */}
        <div className="space-y-6">
          {comp.chapters.map((ch) => (
            <section key={ch.id} className="rounded-3xl border border-[var(--c2-border)] bg-[var(--c2-surface)] p-6 sm:p-8">
              <span className="c2-mono text-[11px] font-semibold uppercase tracking-wider text-[var(--c2-forest)]">
                {ch.kicker}
              </span>
              <h2 className="c2-display mt-1.5 text-2xl font-bold text-[var(--c2-ink)] sm:text-3xl">
                {ch.heading}
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-[var(--c2-muted)]">{ch.intro}</p>

              <div className="mt-5 grid gap-4 md:grid-cols-2">
                <div className="rounded-2xl bg-[var(--c2-bg)] p-4">
                  <h3 className="c2-display text-base font-bold text-[var(--c2-ink)]">{ch.aHeading}</h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-[var(--c2-muted)]">{ch.aCopy}</p>
                </div>
                <div className="rounded-2xl bg-[var(--c2-bg)] p-4">
                  <h3 className="c2-display text-base font-bold text-[var(--c2-ink)]">{ch.bHeading}</h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-[var(--c2-muted)]">{ch.bCopy}</p>
                </div>
              </div>

              <p className="mt-5 rounded-xl bg-[var(--c2-forest-soft)] px-4 py-3 text-sm font-medium text-[var(--c2-forest)]">
                <strong className="c2-mono mr-1.5 text-[11px] uppercase tracking-wider">Field takeaway:</strong>
                {ch.takeaway}
              </p>
            </section>
          ))}
        </div>

        {/* Clean practical summary (no scoring tallies) */}
        <section className="rounded-3xl border border-[var(--c2-border)] bg-[var(--c2-surface)] p-6">
          <h2 className="c2-display text-2xl font-bold text-[var(--c2-ink)]">Quick facts at a glance</h2>
          <div className="mt-4 space-y-3">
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
                "Reserve ahead",
                bookAheadPlaces(a).map((p) => p.name).slice(0, 2).join(", ") || "Peak hotels",
                bookAheadPlaces(b).map((p) => p.name).slice(0, 2).join(", ") || "UK ETA & hotels",
              ],
            ].map(([label, aVal, bVal]) => (
              <div key={label} className="grid gap-2 rounded-2xl bg-[var(--c2-bg)] p-4 sm:grid-cols-3 sm:items-baseline">
                <span className="c2-mono text-[11px] font-semibold uppercase tracking-wider text-[var(--c2-forest)]">
                  {label}
                </span>
                <span className="text-sm text-[var(--c2-ink)]">
                  <strong className="sm:hidden">{a.name}: </strong>{aVal}
                </span>
                <span className="text-sm text-[var(--c2-ink)]">
                  <strong className="sm:hidden">{b.name}: </strong>{bVal}
                </span>
              </div>
            ))}
          </div>
        </section>

        {/* Friendly FAQ accordion */}
        <section className="space-y-3">
          <span className="c2-mono inline-block rounded-md bg-[var(--c2-forest-soft)] px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-wider text-[var(--c2-forest)]">
            Questions friends ask
          </span>
          <h2 className="c2-display text-3xl font-bold text-[var(--c2-ink)]">Quick answers</h2>
          <div className="space-y-2.5">
            {comp.faqs.map((faq) => (
              <details
                key={faq.question}
                className="group rounded-2xl border border-[var(--c2-border)] bg-[var(--c2-surface)] p-5"
              >
                <summary className="c2-display flex cursor-pointer list-none items-center justify-between gap-4 text-lg font-bold text-[var(--c2-ink)]">
                  <span>{faq.question}</span>
                  <span className="c2-mono shrink-0 text-sm text-[var(--c2-forest)] transition group-open:rotate-45">+</span>
                </summary>
                <p className="mt-3 text-sm leading-relaxed text-[var(--c2-muted)]">{faq.answer}</p>
              </details>
            ))}
          </div>
        </section>

        <GuideChatInvite
          concept={2}
          slug={`${a.slug}-vs-${b.slug}`}
          name={`${a.name} vs. ${b.name}`}
          variant="field"
          eyebrow="Still torn?"
          heading={`Chat with us about ${a.name} or ${b.name}`}
          description="Tell us your travel month and who's coming — we'll help you choose in two minutes and handle hotel and ticket bookings whenever you're ready."
          ctaLabel={`Ask about ${a.name} vs. ${b.name}`}
          starters={[
            `Which works better with kids in summer: ${a.name} or ${b.name}?`,
            `Sketch a 10-day trip combining ${a.name} and ${b.name}`,
          ]}
        />
      </article>
    </C2Layout>
  );
}
